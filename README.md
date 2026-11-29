[![dev score](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/c/rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Aldapratama17/rubiks-solver-entry2/rank.svg)](https://make.fun/c/rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Aldapratama17/rubiks-solver-entry2/reward.svg)](https://make.fun/c/rubiks-cube-solver-01-run-20261129)

# rubiks-cube-solver entry

Deterministic two-phase Rubik's Cube solver (Node 22, zero deps): **744,651**
practice points vs the previous entry's 709,965 and the house baseline's 564,967.
Mean **17.9 moves**; every solution is independently verified before output.
Small repository with runtime-generated pruning tables and fixed node budgets.

Run `node main.ts` with the instance directories mounted at `/input` and a
writable `/output`, as specified by the kit. See `RESULTS.md` for the per-cube
comparison, two-run timing and deterministic-output verification.
