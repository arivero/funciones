// Compare repair() with exhaustive search on one n × m relation.
import assert from "node:assert/strict";
import { TARGETS, repair, type Target } from "../src/repair.ts";
import { popcount, satisfying, toMask, toPairs } from "./brute.ts";

export function checker(n: number, m: number) {
  const candidates = new Map<Target, number[]>(TARGETS.map((t) => [t, satisfying(n, m, t)]));
  const partialInjections = candidates.get("partialInjection")!;

  return (mask: number) => {
    const relation = toPairs(mask, n, m);
    let nu = 0; // largest partial injection contained in R
    for (const s of partialInjections) if ((s & ~mask) === 0) nu = Math.max(nu, popcount(s));

    for (const target of TARGETS) {
      const where = () => `${target}, ${n}×${m}, R=${JSON.stringify(relation)}`;
      const all = candidates.get(target)!;
      let best = Infinity;
      for (const s of all) best = Math.min(best, popcount(s ^ mask));

      const result = repair(n, m, relation, target);
      if (!result.possible) {
        assert.equal(all.length, 0, `reported impossible: ${where()}`);
        continue;
      }
      assert.ok(all.length > 0, `should be impossible: ${where()}`);
      assert.equal(result.distance, best, `distance: ${where()}`);

      const retained = toMask(result.retained, m);
      const deleted = toMask(result.deleted, m);
      const added = toMask(result.added, m);
      assert.equal(retained | deleted, mask, where());
      assert.equal(retained & deleted, 0, where());
      assert.equal(added & mask, 0, where());
      assert.ok(all.includes(retained | added), `repair lacks the property: ${where()}`);
      assert.equal(popcount(deleted) + popcount(added), best, where());

      const matchingBased = !target.endsWith("Function");
      assert.equal(result.certificate !== undefined, matchingBased, where());
      if (!result.certificate) continue;
      const { matching, cover } = result.certificate;
      const matched = toMask(matching, m);
      assert.equal(matched & ~mask, 0, `matching leaves R: ${where()}`);
      assert.ok(partialInjections.includes(matched), `not a matching: ${where()}`);
      assert.equal(matching.length, nu, `matching not maximum: ${where()}`);
      assert.equal(cover.left.length + cover.right.length, nu, `cover size: ${where()}`);
      assert.ok(
        relation.every(([a, b]) => cover.left.includes(a) || cover.right.includes(b)),
        `cover misses a pair: ${where()}`
      );
      // Every optimal repair keeps exactly nu pairs of R.
      for (const s of all)
        if (popcount(s ^ mask) === best) assert.equal(popcount(s & mask), nu, where());
    }
  };
}
