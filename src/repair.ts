// Edit repairs of a finite relation R ⊆ A × B, with |A| = n and |B| = m.
// Elements are indices 0..n-1 and 0..m-1; R is read as a set of pairs.
// Every addition or deletion costs one, any pair of A × B may be added.
// Derivation: docs/repairs.md

export type Pair = [number, number];

export type Target =
  | "partialFunction"
  | "totalFunction"
  | "partialInjection"
  | "totalInjection"
  | "bijection";

export const TARGETS: Target[] = [
  "partialFunction",
  "totalFunction",
  "partialInjection",
  "totalInjection",
  "bijection",
];

export interface Properties {
  singleValued: boolean; // each a ∈ A has at most one output
  total: boolean; // each a ∈ A has at least one output
  injective: boolean; // each b ∈ B has at most one input
  surjective: boolean; // each b ∈ B has at least one input
}

export interface Certificate {
  matching: Pair[]; // contained in R
  cover: { left: number[]; right: number[] }; // meets every pair of R
}

export type Impossible = "emptyCodomain" | "tooManyInputs" | "unequalSizes";

export type Repair =
  | { possible: false; reason: Impossible }
  | {
      possible: true;
      distance: number;
      retained: Pair[];
      deleted: Pair[];
      added: Pair[];
      certificate?: Certificate; // matching-based targets only
    };

// Adjacency lists of A, without repeated pairs, outputs in increasing order.
function rows(n: number, m: number, relation: readonly Pair[]): number[][] {
  const sets = Array.from({ length: n }, () => new Set<number>());
  for (const [a, b] of relation) {
    const inRange =
      Number.isInteger(a) && Number.isInteger(b) && a >= 0 && a < n && b >= 0 && b < m;
    if (!inRange) throw new RangeError(`pair (${a}, ${b}) outside ${n} × ${m}`);
    sets[a].add(b);
  }
  return sets.map((s) => [...s].sort((x, y) => x - y));
}

// The four properties are independent of one another and are stated for an
// arbitrary relation: none of them presupposes that R is a function.
export function properties(n: number, m: number, relation: readonly Pair[]): Properties {
  const adj = rows(n, m, relation);
  const inDegree = new Array<number>(m).fill(0);
  for (const row of adj) for (const b of row) inDegree[b] += 1;
  return {
    singleValued: adj.every((row) => row.length <= 1),
    total: adj.every((row) => row.length >= 1),
    injective: inDegree.every((d) => d <= 1),
    surjective: inDegree.every((d) => d >= 1),
  };
}

// Maximum matching by augmenting paths, and the König vertex cover of the
// same size obtained from the alternating paths that start at unmatched inputs.
export function maximumMatching(n: number, m: number, relation: readonly Pair[]): Certificate {
  const adj = rows(n, m, relation);
  const mateLeft = new Array<number>(n).fill(-1);
  const mateRight = new Array<number>(m).fill(-1);

  const augment = (a: number, seen: boolean[]): boolean => {
    for (const b of adj[a]) {
      if (seen[b]) continue;
      seen[b] = true;
      if (mateRight[b] < 0 || augment(mateRight[b], seen)) {
        mateLeft[a] = b;
        mateRight[b] = a;
        return true;
      }
    }
    return false;
  };
  for (let a = 0; a < n; a++) augment(a, new Array<boolean>(m).fill(false));

  const reachedLeft = new Array<boolean>(n).fill(false);
  const reachedRight = new Array<boolean>(m).fill(false);
  const visit = (a: number) => {
    reachedLeft[a] = true;
    for (const b of adj[a]) {
      if (reachedRight[b] || mateLeft[a] === b) continue;
      reachedRight[b] = true;
      const next = mateRight[b];
      if (next >= 0 && !reachedLeft[next]) visit(next);
    }
  };
  for (let a = 0; a < n; a++) if (mateLeft[a] < 0) visit(a);

  const matching: Pair[] = [];
  const left: number[] = [];
  const right: number[] = [];
  for (let a = 0; a < n; a++) {
    if (mateLeft[a] >= 0) matching.push([a, mateLeft[a]]);
    if (!reachedLeft[a]) left.push(a);
  }
  for (let b = 0; b < m; b++) if (reachedRight[b]) right.push(b);
  return { matching, cover: { left, right } };
}

function impossible(n: number, m: number, target: Target): Impossible | null {
  if (target === "totalFunction" && n > 0 && m === 0) return "emptyCodomain";
  if (target === "totalInjection" && n > m) return "tooManyInputs";
  if (target === "bijection" && n !== m) return "unequalSizes";
  return null;
}

// One optimal repair of R towards the target (other optimal repairs may exist).
export function repair(
  n: number,
  m: number,
  relation: readonly Pair[],
  target: Target
): Repair {
  const adj = rows(n, m, relation);
  const reason = impossible(n, m, target);
  if (reason) return { possible: false, reason };

  let goal: Pair[] = []; // the repaired relation
  let certificate: Certificate | undefined;

  if (target === "partialFunction" || target === "totalFunction") {
    adj.forEach((row, a) => {
      if (row.length > 0) goal.push([a, row[0]]);
      else if (target === "totalFunction") goal.push([a, 0]);
    });
  } else {
    certificate = maximumMatching(n, m, relation);
    goal = [...certificate.matching];
    if (target !== "partialInjection") {
      // Pair each unmatched input with a distinct unmatched output.
      const usedLeft = new Set(goal.map(([a]) => a));
      const usedRight = new Set(goal.map(([, b]) => b));
      let b = 0;
      for (let a = 0; a < n; a++) {
        if (usedLeft.has(a)) continue;
        while (usedRight.has(b)) b++;
        goal.push([a, b]);
        usedRight.add(b);
      }
    }
  }

  const goalKeys = new Set(goal.map(([a, b]) => `${a},${b}`));
  const retained: Pair[] = [];
  const deleted: Pair[] = [];
  adj.forEach((row, a) => {
    for (const b of row) (goalKeys.has(`${a},${b}`) ? retained : deleted).push([a, b]);
  });
  const added = goal.filter(([a, b]) => !adj[a].includes(b));

  return {
    possible: true,
    distance: deleted.length + added.length,
    retained,
    deleted,
    added,
    certificate,
  };
}
