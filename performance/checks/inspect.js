(function(){
const q=window.__p,gl=R.getContext();
function assert(ok,message){if(!ok)throw Error(message)}
function transact(){const data={};const accumulate=(name,row)=>{(data[name]??=[]).push(row)};
 accumulate('aimAndClocks',[...H0.toArray(),rt,clock,D,base.rx,base.drop]);
 accumulate('head',op.head.matrixWorld.elements.slice());
 accumulate('rootTorso',[...op.root.matrixWorld.elements,...op.torso.matrixWorld.elements,...op.pelvic.matrixWorld.elements]);
 for(let a=0;a<2;a++){
   const arm=op.arms[a],leg=op.legs[a],band=op.girdle[a];
   for(const o of [arm.u,arm.f,arm.g,band.clav,band.blade,op.sh[a]])accumulate('arm'+a,o.matrixWorld.elements.slice());
   for(const o of [leg.u,leg.f,leg.ft])accumulate('leg'+a,o.matrixWorld.elements.slice());
 }
 const visible=[],geoms=new Set();
 S.traverse(o=>visible.push(o.visible?1:0));
 accumulate('visibility',visible);
 // Analyze every changing attribute in the visible fighter, plus the base body & both legs.
 function geom(g,force=false){
  if(!g||geoms.has(g))return;
  geoms.add(g);
  for(let k of ['position','normal','color']){
   const attr=g.attributes[k];if(!attr||(!force&&!attr.version&&attr.usage!==THREE.DynamicDrawUsage))continue;
   accumulate(k,attr.array.slice());
  }
 }
 geom(op.surface.geometry,true);
 for(const g of op.legs)geom(g.skin06,true);
 S.traverseVisible(o=>{
   if(o.isMesh||o.isSkinnedMesh){
    accumulate('visibleMatrices',o.matrixWorld.elements.slice());geom(o.geometry);
    if(o.skeleton)accumulate('skinBones',o.skeleton.boneMatrices.slice());
   }
 });
 accumulate('camera',[...cam.matrixWorld.elements,...cam.projectionMatrix.elements]);
 accumulate('controls',[angle,Number(zoomed),Number(overlay),Number(colored),+by('seek').value,Number(studying),Number(pl.root.visible),Number(pl.surface.visible)]);
 assert(!pl.root.visible&&!pl.surface.visible,'hidden player visible during analysis');
 return data;
}
function compare(a,b){
 const detail={};assert(Object.keys(a).join()===Object.keys(b).join(),'different category');
 for(const k in a){
  let diff=0,peak=0,total=0;
  assert(a[k].length===b[k].length,k+' number');
  for(let r=0;r<a[k].length;r++){
   const x=a[k][r],y=b[k][r];assert(x.length===y.length,k+' dimension'); total+=x.length;
   for(let j=0;j<x.length;j++){
     const d=Math.abs(x[j]-y[j]);
     if(d!==0){diff++;peak=Math.max(peak,d)}
   }
  }
  assert(Number.isFinite(peak),k+' is not finite');
  detail[k]={total,diff,peak}
 }
 return detail;
}
function take(n,view,zoom,heat,rig,phase,pixel,save){
 q.choose(phase);angle=view;zoomed=zoom;colored=heat;overlay=rig;by('seek').value=n;
 showFrame();
 const snapshot=transact(),control=[lab.textContent,by('numbers').textContent,by('count').textContent].join('|');
 const img=pixel?new Uint8Array(cv.width*cv.height*4):null;
 if(pixel)gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,img);
 const png=save?cv.toDataURL('image/png'):null;
 return {snapshot,img,control,png,timing:{...q.count},time:rt,target:H0.toArray()}
}
function assess(n,view,zoom,heat,rig,pixel,save){
 const args=[n,view,zoom,heat,rig],row={frame:n,view,zoom,heat,rig,quality:q.info(),versions:[],images:[]};
 // The hidden corner pads use the incoming camera position, before showFrame recomputes the view.
 // Keep camera history identical across the three executions, including on a view change.
 const previousCamera=cam.position.clone();
 const ref=take(...args,0,pixel,save);
 if(S.userData.boxing?.hall){
   const hall=S.userData.boxing.hall;
   row.cameraHistory={from:previousCamera.toArray(),to:cam.position.toArray(),hallVisible:hall.visible,pads:hall.children.slice(0,4).map(o=>[o.position.x,o.position.z,Number(o.visible)])};
 }
 if(save)row.images.push(ref.png);
 row.control=ref.control;row.target=ref.target;row.time=ref.time;row.original=ref.timing;
 for(const phase of [1,2]){
  cam.position.copy(previousCamera);
  const cur=take(...args,phase,pixel,save);
  if(save)row.images.push(cur.png);
  const delta=compare(ref.snapshot,cur.snapshot);
  let different=0,peak=0;
  if(pixel){
    for(let i=0;i<ref.img.length;i+=4){
      const d=Math.max(Math.abs(ref.img[i]-cur.img[i]),Math.abs(ref.img[i+1]-cur.img[i+1]),Math.abs(ref.img[i+2]-cur.img[i+2]),Math.abs(ref.img[i+3]-cur.img[i+3]));
      if(d){different++;peak=Math.max(peak,d)}
    }
  }
  row.versions.push({phase,delta,timing:cur.timing,labels:ref.control===cur.control,pixels:pixel?{count:cv.width*cv.height,different,peak}:null});
 }
 return row
}
function fixedFrames(phase){
 q.choose(phase);selectPage('study');seek(1);
 const oldNow=performance.now,raf0=window.requestAnimationFrame,stop0=window.cancelAnimationFrame,prior=Object.getOwnPropertyDescriptor(performance,'now');
 let now=5000,id=0;const jobs=new Map();
 function advance(t){
   now=t;
   const pending=[...jobs.entries()];jobs.clear();
   for(const [,callback]of pending)callback(now)
 }
 try{
   window.requestAnimationFrame=fn=>{jobs.set(++id,fn);return id};
   window.cancelAnimationFrame=tid=>jobs.delete(tid);
   Object.defineProperty(performance,'now',{value:()=>now,configurable:true});
   q.clear();const seq=[],start=now;
   by('run').click();
   // Sample 365 callbacks at the centre of each 1/60-second slot.
   for(let j=0;j<365;j++){advance(start+(j+.5)*1000/60);seq.push(+by('seek').value)}
   const playback={...q.count};advance(start+365.5*1000/60);
   const wrap=+by('seek').value;
   by('run').click();let before=q.count.calls;advance(now+800);
   const stopped=q.count.calls===before&&!spin&&+by('seek').value===wrap;
   by('run').click();advance(now+85);const resumed=+by('seek').value;by('run').click();
   const ui=[];
   const instant=(label,action)=>{
    let n0=q.count.calls,r0=q.count.rendered;action();ui.push({label,frame:+by('seek').value,calls:q.count.calls-n0,renders:q.count.rendered-r0})
   };
   instant('seek same frame',()=>by('seek').dispatchEvent(new Event('input',{bubbles:true})));
   for(let name of ['zoom','muscle','showRig']){instant(name,()=>by(name).click());by(name).click()}
   for(let b of by('angle').children)instant('view '+b.textContent,()=>b.click());
   by('run').click();instant('showRig during playback',()=>by('showRig').click());advance(now+12);by('showRig').click();by('run').click();
   for(const name of ['prev','inc','guard','reach','return'])instant(name,()=>by(name).click());
   selectPage('ring');const visible=pl.root.visible&&pl.surface.visible;
   instant('reentry',()=>selectPage('study'));
   const edited=[];seek(36);
   for(const [drop,rx] of [[.061,.076],[.103,.134],[0,0]]){
     base.drop=drop;base.rx=rx;showFrame();
     edited.push({target:H0.toArray(),source:[rt,clock]});
   }
   return {phase,seq,playback,wrap,stopped,resumed,ui,visible,edited,context:q.info()}
 }finally{
   stopStudy();window.requestAnimationFrame=raf0;window.cancelAnimationFrame=stop0;
   if(prior)Object.defineProperty(performance,'now',prior);else delete performance.now;
   angle=45;zoomed=overlay=colored=false;by('seek').value=1;
   selectPage('study')
 }
}
q.assess=assess;q.fixedFrames=fixedFrames;
q.sameSource=function(ph,n,reps){
 const again=()=>{let r=take(n,45,false,false,false,ph,true,false);return r.img};
 again();const a=again();let different=0,peak=0,first=[];
 for(let j=0;j<reps;j++){
   const b=again();let count=0;
   for(let i=0;i<a.length;i+=4){
      const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));
      if(d){count++;peak=Math.max(d,peak);if(first.length<4)first.push({callback:j,x:(i/4)%cv.width,y:cv.height-1-Math.floor((i/4)/cv.width),from:[...a.slice(i,i+4)],to:[...b.slice(i,i+4)]})}
   }
   if(count)different++;
 }
 return {phase:ph,frame:n,reps,different,peak,first,context:q.info()}
};
q.study=(i)=>{q.choose(i);by('seek').value=1;selectPage('study')};
q.state=()=>({phase:q.getPhase(),angle,studying,n:+by('seek').value,zoomed,overlay,colored,count:{...q.count},info:q.info()});
})();