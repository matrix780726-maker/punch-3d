'use strict';
const {originalV,step1,step2,autoOld,autoNew,sha,read,change,file,root,here,out}=require('./build.cjs');
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {pw,options}=require('./chrome.cjs');
const outDir=p.join(here,'runs');fs.mkdirSync(outDir,{recursive:true});
const save=(f,d)=>fs.writeFileSync(p.join(outDir,f),JSON.stringify(d,null,2)+'\n');
function hybrid(v){
 const baseline=read(file(v,0)), step=read(file(v,1)), last=read(file(v,2));
 assert.equal(sha(step1(baseline)),sha(step));assert.equal(sha(step2(step,v)),sha(last));
 // QA-only. Include the exact original algorithm and final algorithm within the original lexical scope.
 // The original and step 1 have the same stagePose. Steps 1 and 2 have the same tick.
 const between=(s,a,b)=>{const m=s.indexOf(a),n=s.indexOf(b,m+1);assert.ok(m>=0&&n>m,a);return s.slice(m,n)};
 const baseStage=v==='06'?between(baseline,'function stagePose(frame){','function showFrame()'):between(baseline,' stagePose=function(n){','\n };').trim().slice(10)+'\n }';
 const baseRun=between(baseline,"by('run').onclick=()=>{",'\n};').slice("by('run').onclick=".length)+'\n}';
 assert.ok(baseStage.trim().startsWith('function')&&baseStage.includes('apply(pl,')&&baseRun.includes(autoOld),'baseline fixture '+v+' '+baseStage.slice(0,32));
 const comp=between(baseline,'function apply(F,p,hands){','const H0=');
 let src=last;
 if(v==='06'){
    // Use the unchanged v06 apply, not a lifted version, during the two control phases.
    const orig=comp.slice(0,comp.lastIndexOf('\n}')+2);assert.ok(orig.endsWith('}'));
    src=change(src,'function positionTrunk06(F,p,fwd){','const poseOrigApply='+orig+';\nfunction positionTrunk06(F,p,fwd){');
 }
 const patch=v==='06'?'function showFrame(){':' const headAtFrame09=new V();';
 src=change(src,patch,'window.__origStage='+baseStage+';\n'+patch);
 src=change(src,'let drag=null;', 'window.__origPlay='+baseRun+';\n'+
   (v==='06'?'window.__origApply=poseOrigApply;\n':'')+
   read(p.join(here,'inside.js'))+['inspect.js','modes.js'].map(f=>fs.existsSync(p.join(here,f))?read(p.join(here,f)):'').join('\n')+'\nlet drag=null;');
 if(v==='09')src=change(src,'if(debug){\n const manual=state=>','if(true){\n const manual=state=>');
 const fixture=p.join(outDir,'live'+v+'.html');
 fs.writeFileSync(fixture,src);
 return fixture;
}
async function launch(){
 const opts={...options,timeout:120000,args:[...options.args,'--no-first-run','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-component-update']};
 if(process.env.POSE_SW==='1')opts.args.push('--use-angle=swiftshader','--enable-unsafe-swiftshader');
 return await pw.chromium.launch(opts);
}
async function load(browser,fixture,v,viewport={width:1024,height:768},scale=1){
 const page=await browser.newPage({viewport,deviceScaleFactor:scale,acceptDownloads:false,offline:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message.slice(0,260)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,210))});
 page.setDefaultTimeout(105000);
 await page.goto(pathToFileURL(fixture).href+'#study',{waitUntil:'domcontentloaded',timeout:140000});
 if(!await page.evaluate(()=>!!window.__p))throw Error('No test interface '+JSON.stringify(errors));
 await page.evaluate(async v=>{if(v==='09')await window.__p.ready();await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))},v);
 return {page,errors};
}
async function run(){
 const browser=await launch();
 try{
 for(const v of process.argv.slice(2).length?process.argv.slice(2):['06','09']){
   const fixture=hybrid(v),res={v,browser:browser.version(),phases:[],started:new Date().toISOString()};
   const {page,errors}=await load(browser,fixture,v);res.errors=errors;
   res.before=await page.evaluate(()=>__p.info());console.log('init',v,JSON.stringify(res.before));
   const outName='timing-'+v+(process.env.SUFFIX||'')+'.json';
   const phases=process.env.REVERSE?[2,1,0]:[0,1,2];
   for(const phase of phases){
     let s=await page.evaluate(n=>__p.sample(n),phase);
     res.phases.push(s);
     console.log('timing',v,phase,s.summary.map(a=>[a.callbacks,a.calls,a.rendered,a.fps,a.stageMs,a.skippedSlots]));
     save(outName,res);
   }
   res.after=await page.evaluate(()=>__p.info());
   res.completed=new Date().toISOString();save(outName,res);
   assert.deepEqual(errors,[]);assert.equal(res.after.losses,0);assert.equal(res.after.same,true);
   await page.close();
 }
 }finally{await browser.close()}
}
module.exports={hybrid,launch,load,outDir,save};
if(require.main===module) run().catch(e=>{console.error(e.stack.slice(-1350));process.exitCode=1});
