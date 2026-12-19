'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {file,read,sha,here}=require('./build.cjs');
fs.mkdirSync(path.join(here,'runs'),{recursive:true});
function loadVersion(phase){
 const bytes=read(file('06',phase)),lines=bytes.split('\n');
 const lib={exports:{}};new Function('module','exports',lines[158])(lib,lib.exports);
 const start=bytes.indexOf('const V=THREE.Vector3;'),end=bytes.indexOf('function seek(n){');
 assert.ok(start>0&&end>start,'source anchors');
 const setup=bytes.slice(start,end).replace('const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});','const R=document;');
 return new Function('THREE',String.raw`
const document=new Proxy(function(){},{get:(a,b)=>b===Symbol.iterator?function*(){}:document,apply:()=>document}),window=document,devicePixelRatio=1,requestAnimationFrame=()=>{},cancelAnimationFrame=()=>{},by=document;
`+setup+String.raw`
studying=true;visiblePlayer(false);
return {
 at(n){
    stagePose(n);
    const take=o=>o.matrixWorld.elements;
    return [...H0.toArray(),rt,clock,...take(op.head),...take(op.torso),...take(op.pelvic),
       ...op.arms.flatMap(a=>[...take(a.g),...take(a.u),...take(a.f)]),
       ...op.legs.flatMap(g=>[...take(g.u),...take(g.f),...take(g.ft),...g.skin06.attributes.position.array,...g.skin06.attributes.normal.array]),
       ...op.surface.geometry.attributes.position.array,...op.surface.geometry.attributes.normal.array,...op.surface.geometry.attributes.color.array]
 },
 time(reps){
  const t=performance.now();
  for(let n=1;n<=73;n++)for(let j=0;j<reps;j++)stagePose(n);
  return +(performance.now()-t).toFixed(3)
 }
}
`)(lib.exports)
}
const versions=[0,1,2].map(loadVersion);
let nValues=0,max=0;
for(let n=1;n<=73;n++){
 const a=versions[0].at(n);
 for(const r of [1,2]){
  const b=versions[r].at(n);assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]));nValues+=a.length;
 }
}
assert.equal(max,0);console.log('values compared',nValues,max);
const stats={node:process.version,when:new Date().toISOString(),hashes:[0,1,2].map(k=>sha(read(file('06',k)))),nValues,max,samples:[]};
const orders=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0]];
stats.warmup=versions.map((v,i)=>v.time(i===0?5:1));
for(const order of orders){
 const ms=[];for(const i of order)ms[i]=versions[i].time(i===0?5:1);
 stats.samples.push({order,ms});console.log(ms)
}
stats.median=[0,1,2].map(i=>{let a=stats.samples.map(row=>row.ms[i]).sort((a,b)=>a-b);return (a[2]+a[3])/2});
stats.ratio=stats.median[0]/stats.median[2];console.log('actual',stats.median,stats.ratio);
fs.writeFileSync(path.join(here,'runs','actual-node.json'),JSON.stringify(stats,null,2)+'\n');
