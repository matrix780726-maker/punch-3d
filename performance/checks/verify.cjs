const {hybrid,launch}=require('./browser.cjs');
(async()=>{
for(const v of ['06','09'])console.log(hybrid(v));
const b=await launch();
try{process.env.SUFFIX='-same-start';await require('./compare-pass.cjs')(b,['09']).catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1});await require('./mode-pass.cjs')(b,['06','09'])}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(-1050));process.exitCode=1});