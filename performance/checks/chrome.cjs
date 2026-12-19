const fs = require('node:fs'), path = require('node:path');
const studio=process.env.PERSISTENT3D_HOME||path.join(require('node:os').homedir(),'Documents','Persistent3D');
const runtime=path.join(studio,'node_modules','playwright');
const pw=require(fs.existsSync(runtime)?runtime:'playwright');
const executablePath = process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const options={headless:true,executablePath,timeout:105000,args:['--enable-precise-memory-info','--disable-background-timer-throttling']};
module.exports={pw,options,studio};
