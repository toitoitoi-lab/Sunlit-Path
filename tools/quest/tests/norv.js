// 前からの試験では「ふりかえり」を出さない（ふりかえりは rv.js で試す）。使い方：node -r ./norv.js xxx.js
const pw=require('playwright');const L=pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch=async o=>{const b=await L(o),nc=b.newContext.bind(b);b.newContext=async x=>{const c=await nc(x);await c.addInitScript(()=>{window.__NORV=1;});return c;};b.newPage=async x=>(await b.newContext(x)).newPage();return b;};
