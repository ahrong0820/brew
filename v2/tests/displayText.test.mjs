import {test} from "node:test";
import assert from "node:assert/strict";
import {recipes} from "../src/data/recipes/catalog.ts";
import {createBrewPlan} from "../src/features/recipes/recipe.ts";
import {inputSummary,brewInstruction} from "../src/features/recipes/displayText.ts";
const plan=id=>createBrewPlan(recipes.find(r=>r.id===id));
test("plain Korean summaries keep distinct water, ice and optional dilution",()=>{
 assert.deepEqual(inputSummary(plan("tetsu-neo-2026"),false),{label:"총 사용 물량",amount:"300g",note:"실제로 추출된 커피의 양과는 다를 수 있습니다."});
 assert.equal(inputSummary(plan("jis-ver2-ice"),false).amount,null);
 assert.match(inputSummary(plan("jis-ver2-ice"),false).note,/최소 60g/);
 assert.equal(inputSummary(plan("jis-484-15g-2026-ice"),false).label,"물과 얼음 합계");
 assert.equal(inputSummary(plan("jis-484-15g-2026-ice"),false).amount,"260g");
 assert.match(inputSummary(plan("yong-reverse-2-serving-hot"),true).note,/권장 후가수 포함/);
 assert.equal(inputSummary(plan("yong-reverse-2-serving-hot"),true).amount,"385~410g");
});
test("wording changes leave amounts and timing intact",()=>{
 assert.equal(brewInstruction("실제 완전 배수 이후 컵 또는 서버에 물을 추가"),"물이 모두 빠진 뒤 컵 또는 서버에 물을 추가");
 assert.equal(brewInstruction("원두 투입 · 영점"),"원두 넣고 저울 0g 맞추기");
 assert.equal(brewInstruction("얼음 질량은 원본 미지정"),"얼음 양은 따로 정해져 있지 않음");
 assert.equal(brewInstruction("약 3:15는 시연값"),"약 3:15는 영상에서 사용한 값");
});
