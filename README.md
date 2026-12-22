# funciones

Interactive explorer of relations and functions between two small finite sets (React, Vite; Spanish and English).

It lists whether the relation is single-valued, total, injective and surjective, and shows the minimum number of pairs to add or delete to obtain a partial function, total function, partial injection, total injection or bijection, with one optimal repair and, for the last three, a matching and vertex cover of equal size as a certificate. Derivation: [docs/repairs.md](docs/repairs.md).

Status: the mathematics is standard matching theory (König's theorem); what is specific to this repository is its implementation and presentation in the explorer. The text and code are unreviewed.

Run with `pnpm install` and `pnpm dev`; test with `pnpm test` (Node 22.6 or later).
