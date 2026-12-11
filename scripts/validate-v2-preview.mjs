import {createHash} from "node:crypto";
import {setTimeout as sleep} from "node:timers/promises";
import assert from "node:assert/strict";

const [pageUrl,previewSha,hostSha]=process.argv.slice(2);
assert.match(previewSha??"",/^[0-9a-f]{40}$/);
assert.match(hostSha??"",/^[0-9a-f]{40}$/);
const root=new URL(pageUrl);
if(!root.pathname.endsWith("/"))root.pathname+="/";
root.search="";root.hash="";
const base=new URL("v2/",root);
const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
async function read(url){
 const r=await fetch(url,{cache:"no-store",headers:{"Cache-Control":"no-cache"},signal:AbortSignal.timeout(15000)});
 assert.ok(r.ok,url+" HTTP "+r.status);
 return Buffer.from(await r.arrayBuffer());
}
async function verify(){
 const tag=Date.now();
 const manifest=JSON.parse(await read(new URL("deployment.json?verify="+tag,base)));
 assert.equal(manifest.previewSha,previewSha);
 assert.equal(manifest.hostSha,hostSha);
 const html=await read(new URL("?verify="+tag,base));
 assert.equal(digest(html),manifest.htmlSha256);
 const htmlAssets=[...new Set([...html.toString().matchAll(/(?:src|href)=["'](\.\/assets\/[^"']+\.(?:js|css))["']/g)].map(m=>m[1]))].sort();
 assert.ok(htmlAssets.some(a=>a.endsWith(".js"))&&htmlAssets.some(a=>a.endsWith(".css")));
 assert.deepEqual(manifest.assets.map(a=>a.path).sort(),htmlAssets);
 await Promise.all(manifest.assets.map(async a=>{
  assert.match(a.path,/^\.\/assets\/[\w.-]+\.(js|css)$/);
  assert.equal(digest(await read(new URL(a.path,base))),a.sha256);
 }));
}
let stable=0,lastError;
for(let i=0;i<20;i++){
 try{await verify();if(++stable===2){console.log("Verified pinned v2 preview at "+base.href);break;}}
 catch(e){lastError=e;stable=0;console.warn(String(e));}
 if(i<19)await sleep(5000);
}
if(stable!==2)throw lastError??new Error("Preview did not become stable");
