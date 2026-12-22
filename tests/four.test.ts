// All 65536 relations on 4 × 4.
import { test } from "node:test";
import { checker } from "./exhaustive.ts";

test("all relations 4 × 4", () => {
  const check = checker(4, 4);
  for (let mask = 0; mask < 2 ** 16; mask++) check(mask);
});
