// Every relation with |A|, |B| ≤ 4 except 4 × 4 (see four.test.ts).
import { test } from "node:test";
import { checker } from "./exhaustive.ts";

for (let n = 0; n <= 4; n++)
  for (let m = 0; m <= 4; m++) {
    if (n === 4 && m === 4) continue;
    test(`all relations ${n} × ${m}`, () => {
      const check = checker(n, m);
      for (let mask = 0; mask < 2 ** (n * m); mask++) check(mask);
    });
  }
