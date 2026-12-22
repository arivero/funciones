# Optimal edit repairs of a finite relation

Standard matching theory (König's theorem, augmenting paths), written out for this explorer. The text and the code are unreviewed.

## Setting

$R\subseteq A\times B$ with $n=|A|$ and $m=|B|$. The sets stay fixed. An edit adds or deletes one pair and costs one; every pair of $A\times B$ may be added. The distance from $R$ to a property is the smallest $|R\triangle P|$ over the relations $P\subseteq A\times B$ having it, where $\triangle$ is the symmetric difference (the pairs in exactly one of the two relations). Let $d_a=|\lbrace b:(a,b)\in R\rbrace|$. A matching is a set of pairs in which no element of $A$ and no element of $B$ occurs twice; let $\nu$ be the size of a largest matching contained in $R$.

The explorer reports four properties, each defined for an arbitrary relation:

| Property | Condition |
|---|---|
| single-valued | every $a\in A$ lies in at most one pair |
| total | every $a\in A$ lies in at least one pair |
| injective | every $b\in B$ lies in at most one pair |
| surjective | every $b\in B$ lies in at least one pair |

## Distances

| Target | Possible when | Minimum edits |
|---|---|---|
| partial function (single-valued) | always | $\sum_a\max(d_a-1,0)$ |
| total function (single-valued, total) | $m>0$ or $n=0$ | $\sum_a\lvert d_a-1\rvert$ |
| partial injection (single-valued, injective) | always | $\lvert R\rvert-\nu$ |
| total injection (the above, and total) | $n\le m$ | $\lvert R\rvert+n-2\nu$ |
| bijection (all four) | $n=m$ | $\lvert R\rvert+n-2\nu$ |

**Functions.** The conditions constrain each input separately, so the cost is a sum over inputs. An input with $d_a\ge 1$ keeps one pair and loses $d_a-1$; an input with $d_a=0$ needs one new pair when totality is required. A total function from a nonempty $A$ into an empty $B$ does not exist, and for $n=0$ the empty relation is one.

**Partial injection.** The partial injections are the matchings. For a matching $P$, $|R\triangle P|\ge |R|-|R\cap P|\ge |R|-\nu$, with equality when $P$ is a largest matching in $R$.

**Total injection and bijection.** Every total injection $P$ has $|P|=n$, so

$$
|R\triangle P|=|R|+n-2|R\cap P|\ge |R|+n-2\nu .
$$

For $n\le m$ take a largest matching $M$ in $R$. It leaves $n-\nu$ inputs and $m-\nu\ge n-\nu$ outputs unmatched, so each unmatched input can be paired with its own unmatched output. No such new pair lies in $R$, since $M$ could then be enlarged. The result meets the bound, and for $n=m$ it is a bijection.

A repair need not be unique. The explorer shows one.

## Certificate

A vertex cover is a set $C$ of elements of $A$ and $B$ that touches every pair of $R$. The pairs of a matching share no element, so each needs its own element of $C$: every matching has at most $|C|$ pairs. A matching and a cover of equal size therefore prove each other optimal.

The explorer builds $M$ by augmenting paths. From the inputs unmatched by $M$ it follows alternating paths (from $A$ to $B$ along pairs of $R$ outside $M$, back along pairs of $M$) and calls $Z$ the set of elements reached. It returns

$$
C=(A\setminus Z)\cup(B\cap Z).
$$

$C$ covers $R$: take $(a,b)\in R$ with $a\in Z$. If $(a,b)\notin M$, the path extends to $b$. If $(a,b)\in M$, then $a$ is matched, so it was reached through its partner $b$. In both cases $b\in Z$. Moreover $|C|=|M|$: an unmatched element of $B$ in $Z$ would end an augmenting path, and all unmatched inputs are in $Z$, so every element of $C$ is matched; and no pair of $M$ has both ends in $C$, because a matched $b\in Z$ brings its partner into $Z$.

A matching that merely cannot be extended (maximal) can be smaller than a largest one (maximum). With pairs $(a,1),(a,2),(b,1)$ the choice $(a,1)$ cannot be extended, while $(a,2),(b,1)$ has two pairs. The formulas need the maximum.

## Example

$A=\lbrace a,b,c\rbrace$, $B=\lbrace 1,2,3\rbrace$, $R=\lbrace (a,1),(a,2),(b,1),(c,1)\rbrace$. The matching $(a,2),(b,1)$ and the cover $\lbrace a,1\rbrace$ both have size 2, so $\nu=2$ and the distance to a bijection is $4+3-2\cdot 2=3$. One repair deletes $(a,1),(c,1)$ and adds $(c,3)$; another keeps $(a,2),(c,1)$, deletes $(a,1),(b,1)$ and adds $(b,3)$.

## Limits

Forbidden pairs or unequal edit costs need a constrained or weighted matching problem; neither is treated here.

## Checks

`npm test` compares the distances, repairs, matchings and covers with a brute-force search written from the definitions (`tests/brute.ts`): every relation with $|A|,|B|\le 4$, and a fixed sample of relations with a side of size 5.
