# Practice validation

## Current result

Official practice score: **744,651**, up **34,686** from **709,965**.
Mean solution length: **17.9**, down **0.7** from **18.6** (seven moves saved).
The 740,000-point target is exceeded; the full one-move mean reduction was not
reached. No instance regressed.

| Instance | Par | Old moves | New moves | Old points | New points |
| --- | ---: | ---: | ---: | ---: | ---: |
| i001 | 14 | 16 | 16 | 812.500 | 812.500 |
| i002 | 15 | 17 | 17 | 822.837 | 822.837 |
| i003 | 14 | 19 | 16 | 634.349 | 812.500 |
| i004 | 14 | 20 | 20 | 592.000 | 592.000 |
| i005 | 16 | 17 | 17 | 908.651 | 908.651 |
| i006 | 14 | 19 | 19 | 634.349 | 634.349 |
| i007 | 14 | 19 | 19 | 634.349 | 634.349 |
| i008 | 15 | 19 | 19 | 698.615 | 698.615 |
| i009 | 16 | 20 | 18 | 712.000 | 832.099 |
| i010 | 15 | 20 | 19 | 650.000 | 698.615 |

Two final complete executions, including startup, took **32.268 s** and
**33.001 s**, timed by an external parent process on Node v22.22.2. Both runs
passed the kit's authoritative scorer on all ten cubes; `diff -r` confirmed
byte-identical solution files. Their concatenated SHA-256 in instance order:

```
eb5ed3b800c296332a60aea9aed8d7362fb7c08a6bdccfb3186f98361bde84e4
```

Every selected solution is replayed with the independent facelet permutations
inside `main.ts` before writing. The development tests passed against the kit's
move implementation on 100 generated states and all 18 moves, including the new
symmetry, its permutation-independent coordinate projection, inverse searches,
and solved, single-turn, subgroup and six-face solver inputs. The profiling
harness also replayed every returned candidate, not only the selected answer.

## Retained changes and budgets

Profiling found that phase one consumes over 99% of improvement-search nodes.
Commit `cdaab20` adds a U/D-axis conjugate twist/flip bound, safely skips other
powers of a face on a two-step pruning deficit, and rejects children before
recursion. It scored 744,651 in **34.674 s / 34.947 s**, with identical outputs.
The subsequent prefix-permutation cache preserves those outputs and node counts
while avoiding repeated cubie reconstruction at phase-two probes.

Each of six views has a fixed **3,000,000-node** ordinary search and two fixed
**500,000-node** premove probes. There is a deterministic early stop at 17 moves.
The initial fallback searches retain their fixed 10,000,000 / 2,000,000 allowances;
the maximum per cube is 36,000,020 counted visits, including budget-exit visits.
The entry reads no clock and uses no wall-based cutoffs. All pruning and move
tables are generated at startup; measured startup was **5.865 s** during retained
search profiling, below the eight-second target. No binary tables are shipped.

Larger ordinary/premove budgets, reversed traversal, extra single- and two-turn
premoves, and a hashed near-subgroup table did not improve the retained score
and were removed. A compressed twist/flip table reduced startup but required
almost 1 MB of encoded source without improving solutions; it was also removed.
All changes and commits remain local; no submission or push was made.

## Original baseline record

The kit's own scorer verified all ten solutions, with every instance improving
on the house baseline. No reference keys or practice answers are shipped in
the entry. Practice facelets were supplied only as input to the general solver.

| Instance | Par | House moves | Our moves | House points | Our points |
| --- | ---: | ---: | ---: | ---: | ---: |
| i001 | 14 | 21 | 16 | 555.556 | 812.500 |
| i002 | 15 | 22 | 17 | 571.901 | 822.837 |
| i003 | 14 | 22 | 19 | 523.967 | 634.349 |
| i004 | 14 | 22 | 20 | 523.967 | 592.000 |
| i005 | 16 | 22 | 17 | 623.140 | 908.651 |
| i006 | 14 | 22 | 19 | 523.967 | 634.349 |
| i007 | 14 | 22 | 19 | 523.967 | 634.349 |
| i008 | 15 | 22 | 19 | 571.901 | 698.615 |
| i009 | 16 | 22 | 20 | 623.140 | 712.000 |
| i010 | 15 | 21 | 20 | 608.163 | 650.000 |

Official rounded score: **709,965**, versus **564,967** for the house baseline:
**+144,998 points** (+25.67%). Mean solution length: **18.6**, versus **21.8**.

Two consecutive complete executions, including startup table generation:
**29.175 seconds** and **32.599 seconds**, measured by an external parent
process. The entry itself reads no clock. All ten solution files were compared
as bytes and matched. SHA-256 of their concatenation in instance order:

```
b9d9b977b7e3fe4f524bb1a2531788af11b9ebd08636b37afd6c80ff70e573cf
```

The initial development run took 31.449 seconds; generating the tables alone
took 4.727 seconds. These are local measurements, not guarantees for another
CPU. Node was v22.22.2.

The development test suite also checks all 18 facelet moves against the kit
on 100 generated states, the three rotation axes, inverse transformations,
and solved, single-turn and subgroup inputs. All passed. The kit's pre-submit
check passed the size, MIT license and root entrypoint checks; its schedule
check reported that the competition was not yet open. No submission was made.

The kit's complete `grade-local --driver docker` run also finished successfully
on implementation commit `ff81c563f8b4b21f22b2d63fe457945eff3fb865`: all ten
instances passed, the score was 709,965, and the L1 regrade reproduced the result
byte for byte. That snapshot contained 23,236 bytes including file paths;
the grader counted 22,164 bytes after its unchanged-starter exemption. This
paragraph is a later documentation-only change. The grader's result digest was
`53a70ca8ddfb45bbbb83582b9d0e8bed09ec87a9c19b71476cf5264efb2d0c72`.

To reproduce the score after running `node main.ts` with the practice input
mounted at `/input`:

```
MAKEFUN_OUTPUT_DIR=/output MAKEFUN_REFERENCE_DIR=/absolute/kit/practice/reference MAKEFUN_SCORES_DIR=/tmp/scores node /absolute/kit/program/scorer/score.ts
```

The baseline was run unmodified with its supported MAKEFUN_INPUT_DIR and
MAKEFUN_OUTPUT_DIR settings, then evaluated with the same scorer/reference.
