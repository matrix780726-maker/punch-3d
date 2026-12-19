'use strict';
const {launch,load,hybrid,save,outDir}=require('./browser.cjs'),{sha,here,root,file}=require('./build.cjs');
const fs=require('node:fs'),p=require('node:path'),{pathToFileURL}=require('node:url');
async function absolute(b){
 const {page,errors}=await load(b,hybrid('09'),'09');
 await page.evaluate(async()=>{__p.study(0);await __p.wait();await __p.wait()});
 const data={errors,records:[]};
 for(let ph of [0,2,0]){
   let rec=await page.evaluate(k=>__p.sameSource(k,65,180),ph);data.records.push(rec);save('same-source-65-long.json',data);
   console.log('identical code repeat',ph,rec.different,rec.peak)
 }
 await page.close();
}
async function disk(b,web){
 const state={browser:b.version(),versions:[]};
 for(const v of (web?['09']:['06','09'])){
   const steps=web?['index.html','standalone.html']:[0,1,2];
   for(const phase of steps){
     const f=web?p.join(here,'web-stage',phase):file(v,phase);
     const item={v,phase,sha:sha(fs.readFileSync(f)),errors:[],captures:[]};
     const page=await b.newPage({viewport:{width:1024,height:768},deviceScaleFactor:1,offline:true});
     page.setDefaultTimeout(90000);
     page.on('pageerror',e=>item.errors.push(e.message.slice(0,170)));
     await page.goto(pathToFileURL(f).href+'#study',{waitUntil:'domcontentloaded'});
     if(v==='06')await page.locator('#study').click();
     await page.locator('#run').waitFor({state:'visible'});
     await page.evaluate(async()=>{await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))))});
     for(const n of [1,33]){
       await page.locator(n===1?'#guard':'#reach').click();
       await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
       const fileN=(web?'web-':'')+'unmodified-'+v+'-'+phase+'-'+n+'.png';
       const img=await page.locator('#cv').screenshot({path:p.join(outDir,fileN),timeout:90000});
       item.captures.push({file:fileN,count:await page.locator('#count').innerText(),sha:sha(img),bytes:img.length});
     }
     await page.locator('#run').click();
     await page.waitForFunction(()=>Number(document.getElementById('seek').value)!==33);
     await page.locator('#run').click();
     const a=await page.locator('#count').innerText();
     await page.evaluate(()=>new Promise(ok=>setTimeout(ok,250)));
     const z=await page.locator('#count').innerText();
     item.pause={a,z,stopped:a===z};
     console.log('raw build',v,phase,item.captures.map(r=>r.sha.slice(0,9)),item.errors,item.pause.stopped);
     state.versions.push(item);save(web?'web-check.json':'release-check.json',state);
     await page.close();
   }
 }
}
(async()=>{
 const b=await launch();
 try{
  const web=process.argv.includes('--web');
  if(!web&&!process.argv.includes('--only-builds'))await absolute(b);
  if(!process.argv.includes('--only-stability'))await disk(b,web)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(-1150));process.exitCode=1});
