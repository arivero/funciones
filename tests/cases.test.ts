// Named cases: the witness, table formulas, empty sets, greedy matching.
import { test } from "node:test";
import assert from "node:assert/strict";
import { TARGETS, maximumMatching, properties, repair, type Pair } from "../src/repair.ts";
import { popcount, satisfying, toMask, toPairs } from "./brute.ts";

const distance = (n: number, m: number, r: Pair[], t: (typeof TARGETS)[number]) => {
  const result = repair(n, m, r, t);
  return result.possible ? result.distance : result.reason;
};

// A = {a,b,c}, B = {1,2,3}
const witness: Pair[] = [[0, 0], [0, 1], [1, 0], [2, 0]];

test("witness: matching, cover, distances", () => {
  const { matching, cover } = maximumMatching(3, 3, witness);
  assert.equal(matching.length, 2);
  assert.deepEqual(cover, { left: [0], right: [0] }); // {a, 1}
  assert.deepEqual(
    TARGETS.map((t) => distance(3, 3, witness, t)),
    [1, 1, 2, 3, 3]
  );
});

test("witness: the optimal bijection repairs", () => {
  const mask = toMask(witness, 3);
  const all = satisfying(3, 3, "bijection");
  const best = Math.min(...all.map((s) => popcount(s ^ mask)));
  const optimal = all.filter((s) => popcount(s ^ mask) === best);
  assert.equal(best, 3);
  // {a2, b1, c3} and {a2, b3, c1}
  const expected = [
    toMask([[0, 1], [1, 0], [2, 2]], 3),
    toMask([[0, 1], [1, 2], [2, 0]], 3),
  ];
  assert.deepEqual([...optimal].sort(), [...expected].sort());
  const result = repair(3, 3, witness, "bijection");
  assert.ok(result.possible);
  assert.ok(optimal.includes(toMask([...result.retained, ...result.added], 3)));
});

test("function targets: number of optimal repairs is the product of the choices", () => {
  const all = satisfying(3, 3, "totalFunction");
  for (let mask = 0; mask < 512; mask++) {
    const best = Math.min(...all.map((s) => popcount(s ^ mask)));
    const count = all.filter((s) => popcount(s ^ mask) === best).length;
    let product = 1;
    for (let a = 0; a < 3; a++) product *= popcount((mask >> (3 * a)) & 7) || 3;
    assert.equal(count, product);
  }
});

test("table formulas with the matching number", () => {
  for (const [n, m] of [[3, 3], [2, 4], [4, 2], [3, 4]]) {
    for (let mask = 0; mask < 2 ** (n * m); mask++) {
      const r = toPairs(mask, n, m);
      const degrees = [...Array(n).keys()].map((a) => r.filter(([x]) => x === a).length);
      const nu = maximumMatching(n, m, r).matching.length;
      const sum = (f: (d: number) => number) => degrees.reduce((s, d) => s + f(d), 0);
      assert.equal(distance(n, m, r, "partialFunction"), sum((d) => Math.max(d - 1, 0)));
      assert.equal(distance(n, m, r, "totalFunction"), sum((d) => Math.abs(d - 1)));
      assert.equal(distance(n, m, r, "partialInjection"), r.length - nu);
      if (n <= m) assert.equal(distance(n, m, r, "totalInjection"), r.length + n - 2 * nu);
      if (n === m) assert.equal(distance(n, m, r, "bijection"), r.length + n - 2 * nu);
    }
  }
});

test("empty sets and impossible cardinalities", () => {
  assert.deepEqual(TARGETS.map((t) => distance(0, 0, [], t)), [0, 0, 0, 0, 0]);
  assert.deepEqual(TARGETS.map((t) => distance(0, 2, [], t)), [0, 0, 0, 0, "unequalSizes"]);
  assert.deepEqual(TARGETS.map((t) => distance(2, 0, [], t)), [
    0,
    "emptyCodomain",
    0,
    "tooManyInputs",
    "unequalSizes",
  ]);
  assert.deepEqual(TARGETS.map((t) => distance(3, 2, [], t)).slice(3), [
    "tooManyInputs",
    "unequalSizes",
  ]);
});

test("properties are independent, empty relation included", () => {
  const p = (n: number, m: number, r: Pair[]) =>
    Object.values(properties(n, m, r)).map(Number).join("");
  // order: singleValued, total, injective, surjective
  assert.equal(p(0, 0, []), "1111");
  assert.equal(p(2, 2, []), "1010");
  assert.equal(p(0, 2, []), "1110");
  assert.equal(p(2, 0, []), "1011");
  assert.equal(p(1, 2, [[0, 0], [0, 1]]), "0111");
  assert.equal(p(2, 1, [[0, 0], [1, 0]]), "1101");
  assert.equal(p(3, 3, witness), "0100");
  // Over different sizes all 16 combinations occur. On 3 × 3, pigeonhole
  // leaves ten: total + injective, or single-valued + surjective, force all
  // four, and a total function is injective exactly when it is surjective.
  const seen = new Set<string>();
  for (let n = 1; n <= 3; n++)
    for (let m = 1; m <= 3; m++)
      for (let mask = 0; mask < 2 ** (n * m); mask++) seen.add(p(n, m, toPairs(mask, n, m)));
  assert.equal(seen.size, 16);
  const square = new Set<string>();
  for (let mask = 0; mask < 512; mask++) square.add(p(3, 3, toPairs(mask, 3, 3)));
  assert.deepEqual(
    [...square].sort(),
    ["0000", "0001", "0010", "0011", "0100", "0101", "1000", "1010", "1100", "1111"]
  );
});

test("a maximal matching is not enough", () => {
  // Greedy in this order takes (0,0) and stops at size 1.
  const r: Pair[] = [[0, 0], [0, 1], [1, 0]];
  assert.equal(maximumMatching(2, 2, r).matching.length, 2);
  assert.equal(distance(2, 2, r, "bijection"), 1);
  // Augmenting path of length five.
  const chain: Pair[] = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 0]];
  assert.equal(maximumMatching(3, 3, chain).matching.length, 3);
  assert.equal(distance(3, 3, chain, "bijection"), 2);
});

test("input handling: repeated pairs count once, pairs outside A × B throw", () => {
  assert.equal(distance(2, 2, [[0, 0], [0, 0]], "partialFunction"), 0);
  assert.throws(() => repair(2, 2, [[2, 0]], "bijection"), RangeError);
  assert.throws(() => properties(2, 2, [[0, -1]]), RangeError);
});
