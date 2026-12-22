// Brute-force reference, written from the definitions and sharing no code with
// src/repair.ts. A relation on n × m is a bit mask: bit a*m+b is the pair (a,b).
import type { Pair, Target } from "../src/repair.ts";

export const toPairs = (mask: number, n: number, m: number): Pair[] => {
  const out: Pair[] = [];
  for (let a = 0; a < n; a++)
    for (let b = 0; b < m; b++) if ((mask >>> (a * m + b)) & 1) out.push([a, b]);
  return out;
};

export const toMask = (pairs: readonly Pair[], m: number): number =>
  pairs.reduce((s, [a, b]) => s | (1 << (a * m + b)), 0);

export const popcount = (x: number): number => {
  let c = 0;
  for (; x; x &= x - 1) c++;
  return c;
};

export function has(pairs: readonly Pair[], n: number, m: number, target: Target): boolean {
  const out = (a: number) => pairs.filter(([x]) => x === a).length;
  const inn = (b: number) => pairs.filter(([, y]) => y === b).length;
  const A = [...Array(n).keys()];
  const B = [...Array(m).keys()];
  const singleValued = A.every((a) => out(a) <= 1);
  const total = A.every((a) => out(a) >= 1);
  const injective = B.every((b) => inn(b) <= 1);
  const surjective = B.every((b) => inn(b) >= 1);
  switch (target) {
    case "partialFunction":
      return singleValued;
    case "totalFunction":
      return singleValued && total;
    case "partialInjection":
      return singleValued && injective;
    case "totalInjection":
      return singleValued && total && injective;
    case "bijection":
      return singleValued && total && injective && surjective;
  }
}

// All relations on n × m with the target property. A single-valued relation
// picks, for every input, one output or none.
export function satisfying(n: number, m: number, target: Target): number[] {
  let masks = [0];
  for (let a = 0; a < n; a++)
    masks = masks.flatMap((s) => [
      s,
      ...[...Array(m).keys()].map((b) => s | (1 << (a * m + b))),
    ]);
  return masks.filter((s) => has(toPairs(s, n, m), n, m, target));
}
