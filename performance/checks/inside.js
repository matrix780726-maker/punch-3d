(function(){
const ctx=R.getContext(),originalCanvas=cv,serial=performance.timeOrigin;
let losses=0;
cv.addEventListener('webglcontextlost',()=>{losses++});
const info=()=>({ctx:ctx.getParameter(ctx.VERSION),gpu:ctx.getParameter(ctx.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),same:ctx===R.getContext()&&cv===originalCanvas&&serial===performance.timeOrigin&&!ctx.isContextLost(),serial,losses,width:cv.width,height:cv.height,dpr:devicePixelRatio,rendererRatio:R.getPixelRatio(),aa:ctx.getContextAttributes().antialias,shadows:R.shadowMap.enabled,shadowType:R.shadowMap.type});
const finalStage=stagePose,finalRun=by('run').onclick,finalApply=apply,baseApply=window.__origApply||apply,draw=R.render;
const count={}; let phase=2;
const clear=()=>Object.assign(count,{calls:0,ms:0,rendered:0,hidden:0,visible:0,fullMs:0});
clear();
function choose(i){
 stopStudy();phase=i;clear();
 const fn=i===2?finalStage:window.__origStage;
 const deform=i===2?finalApply:baseApply;
 apply=function(F,...a){if(F===pl)count.hidden++;if(F===op)count.visible++;return deform.call(this,F,...a)};
 stagePose=function(n){
   const t=performance.now();const ret=fn(n);count.ms+=performance.now()-t;count.calls++;return ret
 };
 by('run').onclick=i===0?window.__origPlay:finalRun;
 R.render=function(...a){count.rendered++;return draw.apply(this,a)};
}
const wait=()=>new Promise(ok=>requestAnimationFrame(ok)),round3=x=>Math.round(x*1000)/1000;
const quant=(a,n)=>a.slice().sort((a,b)=>a-b)[Math.max(0,Math.ceil(a.length*n)-1)]||0;
const sample=async i=>{
 choose(i);by('seek').value=1;
 const entry=performance.now();selectPage('study');
 const first={entry:round3(performance.now()-entry),...count};
 await wait();await wait();await wait();clear();
 const span=73000/12, observations=[],t0=performance.now();
 by('run').click();
 let prev=t0;
 for(;;){
   const t=await wait();
   observations.push({t:round3(t-t0),dt:round3(t-prev),frame:+by('seek').value,rendered:count.rendered,ms:round3(count.ms),calls:count.calls,hidden:count.hidden,visible:count.visible});
   prev=t;
   if(t-t0>=span*2)break
 }
 stopStudy();
 const stats=[0,1].map(n=>{
  const batch=observations.filter(o=>o.t>=span*n&&o.t<span*(n+1));
  const boundary=n===0?null:observations.filter(o=>o.t<span*n).at(-1);
  const last=batch.at(-1);const interval=batch.map(d=>d.dt).filter(x=>x>0);
  const diff=k=>last[k]-(boundary?.[k]||0);
  const duration=interval.reduce((a,b)=>a+b,0);
  const unique=new Set(batch.map(o=>o.frame)).size;
  const changed=batch.filter((e,j)=>e.frame!==(j?batch[j-1].frame:boundary?.frame)).length;
  return {loop:n+1,callbacks:batch.length,frameChanges:changed,duration,unique,skippedSlots:73-unique,posesPerSecond:round3(changed*1000/duration),fps:round3(interval.length*1000/duration),calls:diff('calls'),rendered:diff('rendered'),stageMs:round3(diff('ms')),drawHz:round3(diff('rendered')*1000/duration),hidden:diff('hidden'),visible:diff('visible'),p50:quant(interval,.5),p95:quant(interval,.95)}
 });
 return {phase:i,first,quality:info(),summary:stats,observations};
};
const ready=async()=>{if(S.userData.boxing?.athletes9)await S.userData.boxing.athletes9.ready};
window.__p={sample,ready,info,choose,clear,count,wait,getPhase:()=>phase};
})();