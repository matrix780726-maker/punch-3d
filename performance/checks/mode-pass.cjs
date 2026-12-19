'use strict';
const {hybrid,launch,load,save}=require('./browser.cjs'),assert=require('node:assert/strict');
async function test(browser,versions){let fail=false;
 try{
 for(const v of versions){
  const {page,errors}=await load(browser,hybrid(v),v);
  await page.evaluate(async()=>{__p.study(0);await __p.wait();await __p.wait()});
  const out={v,errors,records:[],version:browser.version()},name='modes-'+v+'.json';
  for(const n of [0,2]){
   console.log('inputs',v,n);
   const stats=await page.evaluate(([n,v])=>__p.playModes(n,v),[n,v]);
   out.records.push(stats);save(name,out);
   console.log(v,n,'free',stats.training.map(t=>t.decision),'score',stats.outcome.score,'beats',stats.beats.length,'pauses',stats.pauses.map(t=>t.steady),'touch',stats.touch.length);
  }
  function core({phase,state0,state1,...d}){return d}
  out.equal=JSON.stringify(core(out.records[0]))===JSON.stringify(core(out.records[1]));
  out.complete=out.records.every(o=>o.outcome.elapsed===15&&o.outcome.finished&&o.outcome.paused&&o.beats.length===20&&o.beats.every(([n,t],i)=>i===n&&t===n*750)&&o.pauses.every(s=>s.steady&&s.continued&&s.held)&&o.state1.same&&!o.state1.losses&&o.training.every(t=>t.reported));
  console.log('mode check',v,out.equal,out.complete,errors.length);save(name,out);
  if(!out.equal||!out.complete||errors.length)fail=true;
  await page.close();
 }
 }finally{}
 if(fail)throw Error('Review condition details in modes JSON');
}
module.exports=test;