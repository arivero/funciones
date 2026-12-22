// The explorer allows up to 5 × 5 (2^25 relations): a fixed pseudo-random sample.
import { test } from "node:test";
import { checker } from "./exhaustive.ts";

test("sampled relations with a side of size 5", () => {
  let state = 2463534242;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
  for (const [n, m, samples] of [
    [5, 5, 400],
    [5, 3, 200],
    [3, 5, 200],
    [5, 4, 200],
    [4, 5, 200],
  ]) {
    const check = checker(n, m);
    for (let k = 0; k < samples; k++) check(next() % 2 ** (n * m));
  }
});
