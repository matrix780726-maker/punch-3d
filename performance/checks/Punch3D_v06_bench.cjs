// Node.js 24. Run with the original v0.6 HTML as the first argument.
const bytes=require('node:fs').readFileSync(process.argv[2]);
const hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex');
if(hash!=='c9b90190f8bdb73754b0f3dd5f31e24cc8718a9da3bd90c5dfaecd5d8111c582')throw Error('Wrong source SHA256: '+hash);
const lines=bytes.toString('utf8').split('\n');
const lib={exports:{}};
new Function('module','exports',lines[158])(lib,lib.exports);
const setup=lines.slice(181,539).join('\n').replace('const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});','const R=document;');
console.log(process.version, hash);
new Function('THREE',String.raw`
const document=new Proxy(function(){},{get:(a,b)=>b===Symbol.iterator?function*(){}:document,apply:()=>document}),window=document,devicePixelRatio=1,requestAnimationFrame=()=>{},cancelAnimationFrame=()=>{},by=document;
`+setup+String.raw`
studying=true;visiblePlayer(false);
console.log(verts05.length/14,idx05.length/3)
function fast(n){
 rt=clock=(n-1)*.9/24;
 // saved target per pose
 H0.copy(target[n]);let p=oppP();apply(op,p,oppHands(p));op.arms.forEach(a=>a.m.emissiveIntensity=0);S.updateMatrixWorld(true)
}
let target=[],arr=()=>[...op.surface.geometry.attributes.position.array,...op.arms[0].g.position.toArray(),...op.head.matrixWorld.elements],data=[];
for(let n=1;n<=73;n++){stagePose(n);target[n]=H0.clone();data[n]=arr()}
let diff=0;for(let n=1;n<=73;n++){fast(n);arr().forEach((x,i)=>diff=Math.max(diff,Math.abs(x-data[n][i])))}
console.log('diff',diff)
function bench(fn,reps){let t=performance.now();for(let n=1;n<=73;n++)for(let i=0;i<reps;i++)fn(n);return (performance.now()-t).toFixed(2)}
if(diff!==0)throw Error("coordinate mismatch");
let rows=[];
for(let i=0;i<6;i++){
 const row=[+bench(stagePose,5),+bench(stagePose,1),+bench(fast,1)];
 console.log(i?'test':'warmup',row);
 if(i)rows.push(row)
}
const med=[0,1,2].map(j=>rows.map(row=>row[j]).sort((a,b)=>a-b)[2]);
console.log('median ms (A B C)',med,'A/C',med[0]/med[2]);
`)(lib.exports);
