import test from "node:test";
import assert from "node:assert/strict";
import { auditCatalog } from "../src/data/recipes/auditCatalog.ts";
import { validateRecipe, createBrewPlan } from "../src/features/recipes/recipe.ts";
const ids=["tetsu-46","tetsu-neo-2026","anstar-6888","jis-ver2-hot","jis-v60-4-serving-hot","jis-484-15g-2026","yong-light","yong-neo-reverse-switch-hot","yong-neo-reverse-switch-ice","switch-devil","hoffmann-clever-water-first","jis-clever-1-11"];
const get=id=>auditCatalog.find(r=>r.id===id);
test("all twelve stable legacy IDs and original order are preserved",()=>{
  assert.deepEqual(auditCatalog.map(r=>r.id),ids);
  for(const r of auditCatalog){validateRecipe(r);assert.equal(r.review,["tetsu-46","jis-v60-4-serving-hot","jis-484-15g-2026","yong-neo-reverse-switch-hot","hoffmann-clever-water-first"].includes(r.id)?"confirmed":"draft");assert.ok(r.sources.length);}
});
test("every allowed integer dose reconciles exact cumulative water and pour amounts",()=>{
  for(const r of auditCatalog) {
    const doses=r.dosePolicy.type==="fixed"?[r.dose]:Array.from({length:r.dosePolicy.max-r.dosePolicy.min+1},(_,i)=>r.dosePolicy.min+i);
    for(const d of doses) {
      const p=createBrewPlan(r,d);
      assert.equal(p.steps.reduce((s,x)=>s+(x.waterDelta??0),0),p.water.brew);
      assert.equal(p.steps.at(-1).actualBrewTotal,p.water.brew);
      assert.deepEqual(p.temperature,r.temperature);assert.deepEqual(p.grind,r.grind);
      assert.ok(p.steps.every(s=>s.scaleTarget>=0));
    }
  }
});
test("484 core parameters verified from supplied transcript; Anstar remains provisional",()=>{
  const a=get("anstar-6888");
  assert.deepEqual(a.steps.map(s=>s.waterDelta),[60,80,80,80]);
  assert.equal(a.temperature.status,"unreviewed");assert.match(a.temperature.display,/92/);
  const j=get("jis-484-15g-2026");
  assert.equal(j.temperature.status,"verified");
  assert.equal(j.temperature.display,"96℃");
  assert.equal(j.review,"confirmed");
  assert.equal(j.brewer,"other");
  assert.deepEqual(j.steps.slice(0,-1).map(s=>s.waterDelta),[40,80,40]);
  assert.deepEqual(j.steps.slice(0,-1).map(s=>s.start),[0,60,120]);
  assert.equal(j.water.brew,160);
  assert.equal(createBrewPlan(j).totalInput,260);
  assert.equal(j.recommendedRoast.display,"약배전~강배전");
  assert.equal(j.recommendedRoast.source.status,"confirmed");
  assert.equal(j.steps.at(-1).trigger,"after-extraction");
  assert.equal(j.steps.at(-1).bypass,100);
  assert.deepEqual(j.timing.range,{min:160,max:180});
  assert.equal(j.timing.targetSeconds,170);
  assert.match(j.steps[2].cue,/40초~1분 뒤 드리퍼 분리/);
  assert.match(j.steps.at(-1).cue,/드리퍼를 분리한 후/);
  assert.match(j.notes.join(" "),/선택적으로/);
  assert.equal(j.grind.original,"공식 분쇄도 미확인");
  assert.ok(j.sources.some(s=>s.status==="confirmed"&&s.label.includes("스크립트 캡처")));
  assert.equal(createBrewPlan(j,18).water.brew,192);
  assert.equal(createBrewPlan(j,18).water.bypass,120);
  assert.deepEqual(createBrewPlan(j,18).timing.range,{min:160,max:180});
});
test("4:6 balanced variant distinct from competition and Devil temperature split unchanged",()=>{
  assert.deepEqual(get("tetsu-46").steps.map(s=>s.waterDelta),[60,60,60,60,60]);
  assert.match(get("tetsu-46").notes.join(" "),/50g\/70g/);
  assert.deepEqual(get("tetsu-46").steps.map(s=>s.start),[0,45,90,130,160]);
  assert.equal(get("tetsu-46").temperature.status,"verified");
  assert.match(get("tetsu-46").temperature.display,/93℃.*88℃.*83℃/);
  assert.equal(get("tetsu-neo-2026").recommendedRoast.display,"약배전");
  assert.equal(get("tetsu-neo-2026").temperature.status,"verified");
  assert.equal(get("tetsu-neo-2026").review,"draft");
  assert.match(get("jis-484-15g-2026").notes.join(" "),/40–80–40g/);
  const d=get("switch-devil");
  assert.deepEqual(d.steps.map(s=>s.start),[0,30,75,105]);
  assert.match(d.temperature.display,/70/);
});
test("only explicit roast evidence and labeled conversion are populated",()=>{
  assert.deepEqual(auditCatalog.filter(r=>r.recommendedRoast).map(r=>r.id),["tetsu-neo-2026","jis-484-15g-2026","yong-light","yong-neo-reverse-switch-hot","yong-neo-reverse-switch-ice"]);
  const ref=get("yong-light").grind.references.encore;
  assert.equal(ref.basis,"conversion");assert.ok(ref.sources.some(s=>s.status==="partial"));assert.ok(ref.sources.some(s=>s.status==="confirmed"));
  assert.deepEqual(ref.value,{min:14,max:16});
  assert.equal(get("yong-light").temperature.status,"verified");
  assert.equal(get("yong-light").temperature.display,"92~93℃");
  assert.match(get("yong-light").grind.original,/K-Ultra 6.5~7/);
  assert.equal(get("yong-light").water.bypass,10);
  assert.equal(get("hoffmann-clever-water-first").temperature.status,"verified");
  assert.deepEqual(get("hoffmann-clever-water-first").timing.range,{min:195,max:225});
  assert.deepEqual(get("tetsu-46").grind.references.encore.value,{min:20,max:24});
  assert.equal(get("tetsu-46").grind.references.encore.basis,"usage");
  assert.deepEqual(get("yong-neo-reverse-switch-hot").grind.references.encore.value,{min:16,max:18});
  assert.equal(get("yong-neo-reverse-switch-ice").grind.references.encore.value,16);
  assert.ok(auditCatalog.every(r=>!r.grind.references["k-ultra-no-rub"]));
  assert.equal(get("yong-light").grind.references["k-ultra-no-rub"],undefined);
  const e80=get("anstar-6888").grind.references.e80;
  assert.equal(e80.basis,"usage");assert.deepEqual(e80.value,{min:33,max:37});
  assert.ok(auditCatalog.filter(r=>r.id!=="anstar-6888").every(r=>!r.grind.references.e80));
});
test("Hoffmann remains 15/250, 2:00 crust and 2:30 drain; range bypass and ice remain separate",()=>{
  const h=get("hoffmann-clever-water-first");
  assert.equal(h.dose,15);assert.equal(h.water.brew,250);
  assert.equal(h.review,"confirmed");
  assert.equal(h.steps[0].start,0);
  assert.equal(h.steps[0].end,120);
  assert.equal(h.steps[0].waterDelta,250);
  assert.deepEqual(h.steps[0].actions,["pour","add-coffee","stir","wait"]);
  assert.equal(h.recommendedRoast,undefined);
  assert.match(h.steps[0].cue,/섞은 뒤 타이머 시작/);
  assert.equal(h.steps.find(s=>s.id==="crust").start,120);
  assert.equal(h.steps.find(s=>s.id==="drain").start,150);
  assert.deepEqual(createBrewPlan(get("jis-ver2-hot")).totalInput,{min:280,max:300});
  assert.equal(createBrewPlan(get("yong-neo-reverse-switch-ice")).totalInput,null);
});

test("Jung official four-serving and Clever descriptions preserve verified parameters",()=>{
  const f=get("jis-v60-4-serving-hot");
  assert.equal(f.review,"confirmed");
  assert.equal(f.temperature.status,"verified");
  assert.equal(f.dosePolicy.type,"fixed");
  assert.equal(f.water.brew,550);
  assert.deepEqual(f.water.bypass,{min:250,max:350});
  assert.deepEqual(f.steps.slice(0,-1).map(s=>s.waterDelta),[200,200,150]);
  assert.deepEqual(f.steps.slice(0,-1).map(s=>s.start),[0,60,120]);
  const cl=get("jis-clever-1-11");
  assert.equal(cl.review,"draft");
  assert.equal(cl.temperature.status,"unknown");
  assert.equal(cl.temperature.display,"공식 온도 미확인");
  assert.equal(cl.recommendedRoast,undefined);
  assert.deepEqual(cl.steps.filter(s=>s.waterDelta).map(s=>s.waterDelta),[40,180]);
  assert.deepEqual(cl.steps.filter(s=>s.waterDelta).map(s=>s.start),[0,30]);
  assert.equal(cl.steps.find(s=>s.actions.includes("open")).start,150);
  assert.deepEqual(cl.steps[0].actions,["add-coffee","close","pour","stir","wait"]);
  assert.equal(cl.steps.filter(s=>s.actions.includes("stir")).length,2);
  assert.equal(cl.steps.find(s=>s.id==="stir").start,60);
  assert.match(cl.steps.find(s=>s.id==="stir").cue,/뚜껑을 닫고/);
  assert.match(cl.steps.find(s=>s.id==="drain").cue,/완전히 빠질 때까지/);
  assert.match(cl.timing.note,/실제 배수 완료까지/);
  assert.match(cl.grind.original,/빠르면 가늘게, 느리면 굵게/);
  assert.equal(cl.steps.at(-1).trigger,"after-extraction");
  assert.match(cl.steps.at(-1).cue,/실제 완전 배수 이후/);
  assert.ok(cl.sources.some(s=>s.status==="confirmed"&&s.label.includes("스크립트 캡처 6장")));
  assert.deepEqual(cl.timing.range,{min:200,max:220});
  assert.deepEqual(createBrewPlan(cl,40).water,{brew:440,bypass:{min:160,max:200}});
  assert.equal(cl.dose,20);
  assert.equal(cl.water.brew,220);
  assert.deepEqual(cl.water.bypass,{min:80,max:100});
  assert.ok(cl.sources.some(s=>s.status==="confirmed"&&s.url.endsWith("JWHanqQ5MsQ")));
  assert.match(cl.notes.join(" "),/1–4인분/);
});

test("Anstar and Devil remain provisional; Neo Switch parameters use first-party descriptions",()=>{
  const a=get("anstar-6888"), h=get("yong-neo-reverse-switch-hot"), i=get("yong-neo-reverse-switch-ice"), d=get("switch-devil");
  for(const r of [a,d]) {
    assert.equal(r.review,"draft");
    assert.equal(r.temperature.status,"unreviewed");
    assert.equal(r.recommendedRoast,undefined);
  }
  assert.match(a.grind.original,/EK43 약 14.5/);
  assert.deepEqual(a.timing.range,{min:130,max:160});
  assert.match(a.notes.join(" "),/3:20 초과 지양/);
  assert.deepEqual(h.steps.filter(s=>s.waterDelta).map(s=>s.waterDelta),[30,30,110,60]);
  assert.deepEqual(i.steps.filter(s=>s.waterDelta).map(s=>s.waterDelta),[30,30,60,30]);
  assert.deepEqual(h.timing.range,{min:210,max:240});
  assert.deepEqual(i.timing.range,{min:195,max:210});
  assert.equal(i.water.ice,null);
  assert.equal(h.review,"confirmed");
  assert.equal(i.review,"draft");
  for(const [r,url] of [[h,"mEVvv-QWr0A"],[i,"wGPYZ52lCg4"]]){
    assert.equal(r.temperature.status,"verified");
    assert.equal(r.temperature.display,"92℃");
    assert.equal(r.recommendedRoast.display,"약배전");
    assert.equal(r.recommendedRoast.source.status,"confirmed");
    assert.ok(r.recommendedRoast.source.url.endsWith(url));
    assert.match(r.grind.original,/0.5~1 더 곱게/);
    assert.equal(r.grind.references["k-ultra-no-rub"],undefined);
    assert.match(r.notes.join(" "),/영점 재설정/);
  }
  assert.equal(h.water.bypass,10);
  assert.equal(h.steps.at(-1).bypass,10);
  assert.equal(h.steps.at(-1).trigger,"after-extraction");
  assert.equal(createBrewPlan(h).totalInput,240);
  assert.equal(createBrewPlan(h,18).water.bypass,12);
  assert.equal(createBrewPlan(h).steps.find(s=>s.id==="p3").scaleTarget,140);
  assert.equal(createBrewPlan(i).steps.find(s=>s.id==="p4").scaleTarget,120);
  assert.match(i.notes.join(" "),/180–200g을 원본에 적용하지 않/);
  assert.equal(d.water.brew,280);
  assert.deepEqual(d.steps.filter(s=>s.waterDelta).map(s=>s.waterDelta),[60,60,160]);
  assert.match(d.temperature.display,/93℃.*70~75℃/);
  assert.match(d.grind.original,/20클릭/);
  assert.ok(d.sources.some(s=>s.url==="https://philocoffea.com/products/145201449"&&s.status==="confirmed"));
  assert.ok(d.sources.some(s=>s.url.endsWith("gC8K40kZ_6E")&&s.status==="confirmed"));
  assert.ok(a.sources.some(s=>s.url.endsWith("uZs78TPm7ws")&&s.status==="confirmed"));
});

test("Neo and Alpha timeline evidence preserves source limits and no invented times",()=>{
  const n=get("tetsu-neo-2026"), a=get("yong-light");
  assert.equal(n.review,"draft");
  assert.deepEqual(n.steps.map(s=>s.start),[0,30,45,60,75,90,105,120,135,150]);
  assert.deepEqual(n.steps.map(s=>s.waterDelta),Array(10).fill(30));
  assert.equal(n.timing.targetSeconds,210);
  assert.match(n.notes.join(" "),/설명란만으로 0:15/);
  assert.equal(a.review,"draft");
  assert.deepEqual(a.steps.slice(0,-1).map(s=>s.start),[0,40,75,105]);
  assert.deepEqual(a.steps.slice(0,-1).map(s=>s.waterDelta),[40,70,80,40]);
  assert.equal(a.water.bypass,10);
  assert.ok(a.sources.some(s=>s.url.endsWith("pBvfOuIn9b8")&&s.status==="unreviewed"));
  assert.match(a.notes.join(" "),/3:00은 현재 자료에서 독립 재확인 불가/);
});

test("Jung revision boundaries keep legacy and second-hand parameters out of official fields",()=>{
  const v=get("jis-ver2-hot"), j=get("jis-484-15g-2026"), cl=get("jis-clever-1-11");
  assert.equal(v.review,"draft");
  assert.equal(v.grind.original,"공식 분쇄도 미확인");
  assert.equal(v.recommendedRoast,undefined);
  assert.equal(v.temperature.status,"unknown");
  assert.equal(v.temperature.display,"공식 온도 미확인");
  assert.equal(v.dose,18);
  assert.equal(v.water.brew,220);
  assert.deepEqual(v.water.bypass,{min:60,max:80});
  assert.deepEqual(v.timing.range,{min:150,max:170});
  assert.match(v.timing.note,/25~30초/);
  assert.match(v.timing.note,/3:00 이내/);
  assert.match(v.notes.join(" "),/70g부터 시작/);
  assert.match(v.notes.join(" "),/약배전~강배전 모두 적용 가능/);
  assert.match(v.notes.join(" "),/서버 얼음 최소 60g 이상/);
  assert.ok(v.tags.includes("Steadfast"));
  assert.ok(v.sources.some(s=>s.status==="confirmed"&&s.label.includes("스크립트 캡처 7장")));
  assert.deepEqual(createBrewPlan(v,36).water,{brew:440,bypass:{min:120,max:160}});
  assert.deepEqual(v.steps.slice(0,-1).map(s=>s.start),[0,40,70,100]);
  assert.deepEqual(v.steps.slice(0,-1).map(s=>s.waterDelta),[40,60,60,60]);
  assert.match(v.notes.join(" "),/950–1050μm/);
  assert.match(v.notes.join(" "),/C40 26클릭/);
  assert.equal(j.review,"confirmed");
  assert.equal(j.temperature.status,"verified");
  assert.equal(j.temperature.display,"96℃");
  assert.equal(j.grind.original,"공식 분쇄도 미확인");
  assert.ok(j.sources.some(s=>s.url==="https://lounge.eoseye.com/STORIES/20221123.html"&&s.status==="partial"));
  assert.match(j.notes.join(" "),/2026년 15g 버전의 직접 시연 근거는 아님/);
  assert.equal(cl.review,"draft");
  assert.match(cl.notes.join(" "),/95–98℃/);
  assert.match(cl.notes.join(" "),/4–5배/);
});
