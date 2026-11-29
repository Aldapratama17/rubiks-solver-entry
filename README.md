# Deterministic cube solver

Run with Node 22.18 or later: `node main.ts`. Reads `/input/<id>/cube.txt`
and writes `/output/<id>/solution.txt`. No packages, network, clocks, random
numbers or environment settings are used by the solver.

The two-phase IDA* search uses cubie coordinates (twist, flip, slice choice,
corner permutation, U/D edge permutation, slice permutation and corner choice).
Six breadth-first product distance tables are generated once at startup.
There are no committed lookup tables to decompress; code is smaller than a
compressed table payload. The tables occupy about 13 MB, excluding temporary
BFS queues and the JS runtime.

A first search obtains a solution of at most 22 moves. If that work allowance
is exhausted, a separate fallback permits the full 12 + 18 move decomposition.
Six further searches use the three phase-one axes on the cube and its inverse,
strictly improving the current solution bound. Work limits count recursive
search calls: 10,000,000 for the initial search, 2,000,000 for the conditional
fallback, and 3,000,000 for each improvement search. Move ordering is fixed.
Every historical candidate is retained. Before writing, the entry replays
candidates in increasing length through the 54-facelet move tables and picks
the first verified solution, preserving longer candidates as fallbacks.

`node test.mjs` checks cube operations, all rotation/move mappings, inverse
solutions, pruning graph connectivity and simple solver cases. To compare
against the kit and optionally verify every candidate on its practice set:

```
node test.mjs /absolute/kit/program/generator/subject/cube.mjs /absolute/kit/practice/input
```

The kit is used only in development. The entry imports only committed local
modules and Node built-ins. The solver is an independent implementation of
the two-phase method, using min2phase's published coordinate dimensions as a
reference; it does not implement min2phase's symmetry reduction. Cubie
conventions and basic moves follow the kit, with attribution in NOTICE.

Practice results and reproduction details are in [RESULTS.md](RESULTS.md).
