import assert from "node:assert/strict";
import test from "node:test";

import { hoffmannCleverDefaultRecipe } from "../../data/defaultRecipeDefinitions.ts";

test("James Hoffmann Clever recipe matches the original water-first timeline", () => {
  assert.equal(hoffmannCleverDefaultRecipe.id, "hoffmann-clever-water-first");
  assert.equal(hoffmannCleverDefaultRecipe.name, "제임스 호프만 클레버 1:16.7");
  assert.equal(hoffmannCleverDefaultRecipe.dose, 15);
  assert.equal(hoffmannCleverDefaultRecipe.water, 250);
  assert.equal(hoffmannCleverDefaultRecipe.ratio, "1:16.7");
  assert.equal(hoffmannCleverDefaultRecipe.temp, "끓인 직후(약 100℃)");
  assert.equal(hoffmannCleverDefaultRecipe.totalTime, 210);

  assert.deepEqual(
    hoffmannCleverDefaultRecipe.steps.map(({ label, start, end, targetWater }) => ({
      label,
      start,
      end,
      targetWater,
    })),
    [
      { label: "물 먼저", start: 0, end: 10, targetWater: 250 },
      { label: "커피 투입·교반", start: 10, end: 20, targetWater: 250 },
      { label: "침출", start: 20, end: 120, targetWater: 250 },
      {
        label: "크러스트 깨기·가라앉히기",
        start: 120,
        end: 150,
        targetWater: 250,
      },
      { label: "드로다운", start: 150, end: 210, targetWater: 250 },
    ],
  );
});
