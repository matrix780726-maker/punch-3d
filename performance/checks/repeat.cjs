'use strict';
const {load,hybrid,launch,save,outDir}=require('./browser.cjs'),{file,sha}=require('./build.cjs');
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await launch();
 try{
 const v='09',state=await load(b,hybrid(v),v),pg=state.page;
 await pg.evaluate(async()=>{__p.study(0);await __p.wait();await __p.wait()});
 const fx={checks:[],errors:state.errors,device:await pg.evaluate(()=>__p.info())};
 for(let i=0;i<15;i++){
  const r=await pg.evaluate(()=>__p.assess(65,45,false,false,false,true,false));
  fx.checks.push({frame:r.frame,delta:r.versions.map(o=>o.pixels),coords:r.versions.map(o=>Object.values(o.delta).reduce((s,x)=>s+x.diff,0))});
 }
 fx.pass=fx.checks.every(o=>o.coords.every(n=>n===0)&&o.delta.every(z=>z.different===0));
 console.log('Frame 65 rechecks',fx.pass,fx.checks.flatMap(r=>r.delta).reduce((a,x)=>a+x.different,0));save('repeat65.json',fx);await pg.close();
 process.env.SUFFIX='-same-repeat';
 await require('./compare-pass.cjs')(b,['09']).catch(e=>{console.error('Visual',e.message);process.exitCode=1});
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(-1200));process.exitCode=1});