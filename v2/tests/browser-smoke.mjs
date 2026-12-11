import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
const url="http://127.0.0.1:4173";
const server=spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4173","--strictPort"],{stdio:"inherit"});
let browser;
try{
 for(let i=0;i<100;i++){
  if(server.exitCode!==null)throw new Error("Preview exited");
  try{if((await fetch(url)).ok)break;}catch{}
  if(i===99)throw new Error("Preview not ready");
  await new Promise(r=>setTimeout(r,200));
 }
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.assistCounts={requests:0,releases:0,tones:0};
  Object.defineProperty(navigator,"wakeLock",{configurable:true,value:{request:async()=>{
   window.assistCounts.requests++;
   const lock=new EventTarget();lock.released=false;
   lock.release=async()=>{if(lock.released)return;lock.released=true;window.assistCounts.releases++;lock.dispatchEvent(new Event("release"));};
   return lock;
  }}});
  window.AudioContext=class{
   state="suspended";currentTime=0;destination={};
   async resume(){this.state="running";}async close(){this.state="closed";}
   createOscillator(){return {frequency:{value:0},connect(){},disconnect(){},start(){window.assistCounts.tones++;},stop(){}};}
   createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
  };
 });
 await page.goto(url);
 await page.locator("[data-recipe-id]").first().waitFor();
 assert.equal(await page.locator("[data-recipe-id]").count(),18);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.getByRole("searchbox",{name:"레시피 검색"}).fill("10푸어");
 assert.equal(await page.locator("[data-recipe-id]").count(),1);
 await page.locator('[data-recipe-id="tetsu-neo-2026"]').click();
 await page.getByRole("heading",{name:"분쇄도",exact:true}).waitFor();
 assert.equal(await page.locator(".grind-main strong").innerText(),"10.0");
 await page.getByRole("button",{name:"원두 1g 감소"}).click();
 assert.match(await page.locator(".metrics").innerText(),/285g/);
 await page.getByRole("button",{name:"원본",exact:true}).click();
 assert.match(await page.locator(".metrics").innerText(),/300g/);
 await page.getByRole("button",{name:"← 레시피"}).click();
 await page.locator('[data-recipe-id="jis-ver2-hot"]').click();
 await page.getByRole("button",{name:"ICE",exact:true}).click();
 assert.match(await page.locator(".metrics").innerText(),/최소 60g/);
 assert.equal(await page.getByRole("button",{name:"추출 시작",exact:true}).isDisabled(),true);
 await page.locator(".preparation input[type=checkbox]").check();
 assert.equal(await page.getByRole("button",{name:"추출 시작",exact:true}).isEnabled(),true);
 await page.getByRole("button",{name:"← 레시피"}).click();
 await page.locator('[data-recipe-id="yong-reverse-2-serving-hot"]').click();
 assert.equal(await page.getByRole("button",{name:"원두 1g 증가"}).count(),0);
 await page.clock.install();
 await page.locator(".preparation input[type=checkbox]").check();
 await page.getByRole("button",{name:"추출 시작",exact:true}).click();
 await page.waitForFunction(()=>window.assistCounts.requests>0);
 await page.getByRole("button",{name:"소리 확인",exact:true}).click();
 await page.waitForFunction(()=>window.assistCounts.tones>=2);
 assert.match(await page.locator(".active-step").innerText(),/40g/);
 assert.match(await page.locator(".active-step").innerText(),/저울 0g/);
 await page.clock.fastForward(12000);
 assert.match(await page.locator(".active-step").innerText(),/원두 투입/);
 await page.getByRole("button",{name:"일시정지",exact:true}).click();
 const paused=await page.getByRole("timer").innerText();
 await page.waitForFunction(()=>window.assistCounts.releases>0);
 await page.reload();
 await page.getByRole("button",{name:"계속",exact:true}).waitFor();
 assert.equal(await page.getByRole("timer").innerText(),paused);
 await page.clock.fastForward(30000);
 assert.equal(await page.getByRole("timer").innerText(),paused);
 await page.getByRole("button",{name:"계속",exact:true}).click();
 await page.clock.fastForward(60000);
 await page.reload();
 await page.getByRole("button",{name:"일시정지",exact:true}).waitFor();
 assert.match(await page.getByRole("timer").innerText(),/^1:1[2-9]$/);
 await page.getByRole("button",{name:"소리 확인",exact:true}).click();
 await page.waitForFunction(()=>window.assistCounts.tones>=2);
 await page.clock.fastForward(170000);
 assert.match(await page.locator(".active-step").innerText(),/320g/);
 assert.match(await page.locator(".timer-status").innerText(),/추출 중/);
 await page.getByRole("button",{name:"실제 배수 완료 확인",exact:true}).click();
 assert.match(await page.locator(".active-step").innerText(),/25~50g/);
 const finalTime=await page.getByRole("timer").innerText();
 await page.reload();
 await page.getByRole("button",{name:"희석 생략",exact:true}).waitFor();
 assert.equal(await page.getByRole("timer").innerText(),finalTime);
 await page.getByRole("button",{name:"희석 생략",exact:true}).click();
 await page.getByRole("heading",{name:"추출 완료",exact:true}).waitFor();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.getByLabel("단계 알림음",{exact:true}).uncheck();
 await page.getByLabel("화면 유지",{exact:true}).uncheck();
 await page.reload();
 await page.getByRole("heading",{name:"추출 완료",exact:true}).waitFor();
 assert.equal(await page.getByLabel("단계 알림음",{exact:true}).isChecked(),false);
 assert.equal(await page.getByLabel("화면 유지",{exact:true}).isChecked(),false);
 await page.getByRole("button",{name:"← 레시피"}).click();
 await page.reload();
 await page.locator("[data-recipe-id]").first().waitFor();
 assert.equal(await page.locator("[data-recipe-id]").count(),18);
 assert.deepEqual(errors,[]);
 console.log("Browser smoke passed: catalog, search, variants, scaling, prep, tare, pause, manual completion, mobile width");
}finally{await browser?.close();server.kill();}
