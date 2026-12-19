'use strict';
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict');
const {hybrid,launch,load,outDir,save}=require('./browser.cjs');
const {sha,out}=require('./build.cjs');
function collect(group,result){
 let diffs=0,flags=0,pixels=0;
 for(const a of result.versions){
   if(!a.labels)flags++;
   if(a.pixels)pixels+=a.pixels.different;
   for(const k in a.delta)diffs+=a.delta[k].diff;
 }
 result.diff={diffs,flags,pixels};
 if(result.images.length){
   let id=group.v+'_'+group.view+'_'+result.frame+'_'+String(result.view).replace('-','m');
   result.captures=result.images.map((im,k)=>{
     const buf=Buffer.from(im.split(',')[1],'base64'),name='pose'+id+'_'+k+'.png';
     assert.ok(buf.length>1000);
     fs.writeFileSync(p.join(outDir,name),buf);
     return {file:name,sha256:sha(buf)}
   })
 }
 delete result.images;
 group.rows.push(result);
}
async function main(){
 const browser=await launch();
 const failures=[];
 try{
 for(const v of process.argv.slice(2).length?process.argv.slice(2):['06','09']){
   const {page,errors}=await load(browser,hybrid(v),v);
   const collection={started:new Date().toISOString(),v,version:browser.version(),errors,groups:[]},name='compare-'+v+(process.env.SUFFIX||'')+'.json';
   const pb=process.env.PROBE==='1';
   await page.evaluate(()=>__p.study(0));
   await page.evaluate(async()=>{await __p.wait();await __p.wait()});
   collection.start=await page.evaluate(()=>__p.state());console.log('visual',v,collection.start.info.width,collection.start.info.height);
   for(let j=0;j<2;j++){
     const g={v,view:j?'phone':'desktop',rows:[]};collection.groups.push(g);
     if(j){
       const prev=await page.evaluate(()=>{__p.clear();return __p.state()});
       await page.setViewportSize({width:390,height:844});
       await page.evaluate(async()=>{await __p.wait();await __p.wait();await __p.wait()});
       collection.resized={prev,next:await page.evaluate(()=>__p.state())};
     }
     const targets=[1,14,22,23,33,41,59,73],angles=[0,-45,45,-90,90,180,45,-45];
     const numbers=j?targets:pb?[1,23,33]:Array.from({length:73},(_,i)=>i+1);
     for(const n of numbers){
       const key=targets.indexOf(n);
       const args=[n,key<0?45:angles[key],[14,33].includes(n),[23,33].includes(n),[22,33].includes(n),true,key>=0];
       const result=await page.evaluate(a=>__p.assess(...a),args);
       collect(g,result);
       const {diffs,pixels,flags}=result.diff;
       if(diffs||pixels||flags)failures.push([v,g.view,n,diffs,pixels,flags]);
       if(n%12===0||n===1||n===73){console.log('checked',v,g.view,n,'issues',failures.length);save(name,collection)}
     }
   }
   collection.controls=[];
   if(!pb)for(const phase of [0,1,2]){
     console.log('controlled',v,phase);
     const r=await page.evaluate(i=>__p.fixedFrames(i),phase);collection.controls.push(r);save(name,collection);
   }
   collection.end=await page.evaluate(()=>__p.state());collection.finished=new Date().toISOString();save(name,collection);
   console.log('done',v,JSON.stringify({errors,failures:failures.slice(0,4),after:collection.end.info}));
   await page.close();
 }
 }finally{await browser.close()}
 if(failures.length)throw Error('Differing cases '+JSON.stringify(failures.slice(0,6)));
}
main().catch(e=>{console.error(e.stack.slice(-1350));process.exitCode=1});
