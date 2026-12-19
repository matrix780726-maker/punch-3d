'use strict';
// Source transformations for the two independent analysis optimizations.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const here=__dirname,root=path.resolve(here,'..'),out=root;
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const read=f=>fs.readFileSync(f,'utf8');
function change(src,old,next) {
 assert.equal(src.split(old).length,2,'unexpected occurrence count: '+old.slice(0,78));
 return src.replace(old,()=>next);
}
const autoOld="function tick(now){if(!studying)return;by('seek').value=1+(i+Math.floor((now-t)*.012))%73;showFrame();spin=requestAnimationFrame(tick)}";
const autoNew="function tick(now){\n   if(!studying)return;\n   // Only coalesce automatic playback. Manual controls always call showFrame().\n   const seekBar=by('seek'), next=1+(i+Math.floor(Math.max(0,now-t)*.012))%73;\n   if(+seekBar.value!==next){seekBar.value=next;showFrame()}\n   spin=requestAnimationFrame(tick)\n }";
const aimOld=" apply(pl,plP(),plHands);\n if(rt<.8)pl.head.getWorldPosition(H0);\n else {let old=rt;rt=clock=.7875;apply(pl,plP(),plHands);pl.head.getWorldPosition(H0);clock=rt=old}";
const aimNew=" // The hidden player only supplies a target. Use the live pose, never a stale cache.\n const frameTime=rt;\n try{\n   if(frameTime>=.8)rt=clock=.7875;\n   positionTrunk06(pl,plP(),1);\n   pl.head.getWorldPosition(H0)\n }finally{rt=clock=frameTime}";
const advOld="   if(rt>=.8){rt=clock=.7875;apply(pl,plP(),plHands);pl.head.getWorldPosition(H0);rt=clock=t}\n   apply(pl,plP(),plHands);if(t<.8)pl.head.getWorldPosition(H0);";
const advNew="   // The existing head sampler bypasses limb IK, clothing and skin deformation.\n   try{\n     if(t>=.8)rt=clock=.7875;\n     skeleton(pl,plP(),plHands,H0)\n   }finally{rt=clock=t}\n   // v09 keeps the hidden head at the live time after acquiring the frozen target.\n   if(t>=.8)skeleton(pl,plP(),plHands,headAtFrame09);";
const fwd='  const fwd=F.flip?-1:1;\n';
function separate(s){
 const start='function apply(F,p,hands){\n'+fwd;
 const pos=s.indexOf(start);assert.ok(pos>0,'v06 torso');
 const end=s.indexOf('  for(let j=0;j<2;j++){',pos);
 const torso=s.slice(pos+start.length,end);
 assert.ok(torso.length<710&&torso.includes('F.torso.position.add('));
 return change(s,start+torso,'function positionTrunk06(F,p,fwd){\n'+torso+'}\n'+start+'  positionTrunk06(F,p,fwd);\n');
}
function step1(s){return change(s,autoOld,autoNew)}
function step2(s,v){
 let upgraded=change(separate(s),aimOld,aimNew);
 if(v==='09'){
  upgraded=change(upgraded,' stagePose=function(n){',' const headAtFrame09=new V();\n stagePose=function(n){');
  upgraded=change(upgraded,advOld,advNew);
 }
 return upgraded
}
const originals={'06':'Punch3D_v06.html','09':'Punch3D_v09.html'};
const originalV=v=>read(path.join(root,originals[v]));
const file=(v,phase)=>phase===0?path.join(root,originals[v]):path.join(out,'Punch3D_v'+v+(phase===1?'_step1':'_optimized')+'.html');
module.exports={originalV,step1,step2,autoOld,autoNew,aimOld,aimNew,advOld,advNew,sha,read,change,file,root,here,out,separate};
if(require.main===module){for(const v of ['06','09']){let s=read(file(v,0)),one=step1(s),two=step2(one,v);assert.equal(sha(one),sha(read(file(v,1))));assert.equal(sha(two),sha(read(file(v,2))));console.log('MATCH',v,sha(two))}}
