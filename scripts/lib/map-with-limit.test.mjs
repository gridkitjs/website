import assert from "node:assert/strict";
import { test } from "node:test";
import { mapWithLimit } from "./map-with-limit.mjs";

/** @param {number} ms */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("mapWithLimit keeps items order", async () => {
  const results = await mapWithLimit([30, 10, 20], 2, async (ms) => {
    await delay(ms);
    return ms * 2;
  });
  assert.deepEqual(results, [60, 20, 40]);
});

test("mapWithLimit runs at most limit tasks at once", async () => {
  let running = 0;
  let peak = 0;
  await mapWithLimit(
    Array.from({ length: 20 }, (_, i) => i),
    4,
    async () => {
      running++;
      peak = Math.max(peak, running);
      await delay(5);
      running--;
    },
  );
  assert.equal(peak, 4);
});

test("mapWithLimit handles no items", async () => {
  assert.deepEqual(await mapWithLimit([], 4, async () => 1), []);
});

test("mapWithLimit rejects with a task's rejection", async () => {
  await assert.rejects(
    mapWithLimit([1, 2, 3], 2, async (n) => {
      if (n === 2) throw new Error("blob 2");
      return n;
    }),
    /blob 2/,
  );
});
