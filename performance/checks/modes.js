(function(){
const q=window.__p;
q.playModes=function(phase,version){
  const originalNow=Object.getOwnPropertyDescriptor(performance,'now'),origRaf=window.requestAnimationFrame,origCancel=window.cancelAnimationFrame;
  const beatFn=clickBeat;let simulated=20000,idx=0;
  const result={phase,training:[],beats:[],challenge:[],pauses:[],touch:[],state0:q.info()};
  let jobs=new Map();
  const stepReal=(diff=50)=>{simulated+=diff;let callbacks=[...jobs.values()];jobs.clear();for(let fn of callbacks)fn(simulated)};
  const tapBtn=id=>by(id).click();
  const checkpoint=()=>({mode,play,speed,view,hit,minD,rt,clock,score,round,elapsed,reported,decision:msg.textContent,beat,source:dodge&&[dodge.k,dodge.dir,dodge.s],visibility:[pl.root.visible,pl.surface.visible]});
  const suspend=()=>{const before=checkpoint();tapBtn('pause');const held=paused&&!by('mask').hidden;stepReal(850);const after=checkpoint();resume();result.pauses.push({held,steady:JSON.stringify(before)===JSON.stringify(after),continued:!paused&&by('mask').hidden,offset:elapsed})};
  q.choose(phase);selectPage('study');seek(33);
  try{
    Object.defineProperty(performance,'now',{value:()=>simulated,configurable:true});
    window.requestAnimationFrame=fn=>{jobs.set(++idx,fn);return idx};
    window.cancelAnimationFrame=id=>jobs.delete(id);
    clickBeat=n=>{result.beats.push([n,Math.round(elapsed*1000)]);beatFn(n)};
    selectPage('ring');
    document.querySelector('[data-g="speed"][data-v="1"]').click();
    document.querySelector('[data-g="play"][data-v="try"]').click();
    q.clear();
    for(const [attack,button]of [[0,'slipR'],[0,'slipL'],[4,'weave'],[0,null]]){
      document.querySelector('[data-m="'+attack+'"]').click();
      for(let k=1;k<=36;k++){stepReal();if(k===9&&result.training.length===0)suspend();if(k===16&&button)tapBtn(button)}
      result.training.push({attack,button,...checkpoint()});
    }
    result.freeDraws=q.count.rendered;selectPage('challenge');result.beforeStart={paused,button:by('start').textContent,instruction:by('desc').textContent};resume();q.clear();
    const keys=['slipR','slipL',null,'slipR','slipR'];
    for(let k=0;k<=300;k++){
      stepReal(k===0?0:50);
      if(k===151)suspend();
      if(k%60===8&&keys[Math.floor(k/60)])tapBtn(keys[Math.floor(k/60)]);
      if(k%60===40)result.challenge.push(checkpoint());
    }
    result.challengeDraws=q.count.rendered;
    result.outcome={score,elapsed,beat,finished,paused,text:by('big').textContent,round};
    if(version==='09'){
      selectPage('touch8');
      const api=S.userData.boxing.touch8;
      if(!api)throw Error('touch8 test hooks');
      const slim=()=>{const d=api.info();return {round:d.round,active:d.phase,action:d.action,n:d.n,rate:d.speed,shot:d.shot,score:d.stats.left,against:d.stats.right,totals:d.stats,heads:[d.me.head,d.op.head],state:d.status,range:d.range,hits:d.hits,caught:d.caught}};
      for(let key of ['B','L1','L2','L3','L4','R1','R2','R3','R4']){
        api.reset({practice:false,free:key!=='B'});
        const n=Number(key.slice(1))||1;
        for(let j=0;j<n;j++){api.to(.831+j*.075);api.single(key[0],'test')}
        api.to(1.26);api.draw();const start=slim();
        api.to(1.58);api.draw();const impact=slim();
        api.to(2.19);api.draw();result.touch.push({key,start,impact,end:slim()});
      }
      result.rounds=[];
      for(let round of [1,2,3]){
        api.reset({round,practice:false,att:0});api.to(.831);api.single('B','test');api.to(1.20);api.draw();
        const slow=slim();api.to(1.62);api.draw();
        result.rounds.push({round,slow,hit:slim()})
      }
    }
    result.state1=q.info();
    return result;
  }finally{
    selectPage('study');stopStudy();clickBeat=beatFn;
    window.requestAnimationFrame=origRaf;window.cancelAnimationFrame=origCancel;
    if(originalNow)Object.defineProperty(performance,'now',originalNow);else delete performance.now;
  }
};
})();