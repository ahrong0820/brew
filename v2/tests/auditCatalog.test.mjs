import test from "node:test";
import assert from "node:assert/strict";
import { auditCatalog } from "../src/data/recipes/auditCatalog.ts";
import { validateRecipe, createBrewPlan } from "../src/features/recipes/recipe.ts";
const ids=["tetsu-46","tetsu-neo-2026","anstar-6888","jis-ver2-hot","jis-v60-4-serving-hot","jis-484-15g-2026","yong-light","yong-neo-reverse-switch-hot","yong-neo-reverse-switch-ice","switch-devil","hoffmann-clever-water-first","jis-clever-1-11"];
const get=id=>auditCatalog.find(r=>r.id===id);
test("all twelve stable legacy IDs and original order are preserved",()=>{
  assert.deepEqual(auditCatalog.map(r=>r.id),ids);
  for(const r of auditCatalog){validateRecipe(r);assert.equal(r.review,["tetsu-46","jis-v60-4-serving-hot","yong-neo-reverse-switch-hot","hoffmann-clever-water-first"].includes(r.id)?"confirmed":"draft");assert.ok(r.sources.length);}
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
test("audit changes stay explicitly provisional, including 484 unknown temp and Anstar transcription",()=>{
  const a=get("anstar-6888");
  assert.deepEqual(a.steps.map(s=>s.waterDelta),[60,80,80,80]);
  assert.equal(a.temperature.status,"unreviewed");assert.match(a.temperature.display,/92/);
  const j=get("jis-484-15g-2026");
  assert.equal(j.temperature.status,"unknown");
  assert.equal(j.review,"draft");
  assert.equal(j.brewer,"other");
  assert.deepEqual(j.steps.slice(0,-1).map(s=>s.waterDelta),[40,80,40]);
  assert.deepEqual(j.steps.slice(0,-1).map(s=>s.start),[0,60,120]);
  assert.equal(j.water.brew,160);
  assert.equal(createBrewPlan(j).totalInput,260);
  assert.equal(j.recommendedRoast.display,"약배전~강배전");
  assert.equal(j.recommendedRoast.source.status,"confirmed");
  assert.equal(j.steps.at(-1).trigger,"after-extraction");
  assert.equal(j.steps.at(-1).bypass,100);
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
  assert.equal(cl.temperature.status,"unreviewed");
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
