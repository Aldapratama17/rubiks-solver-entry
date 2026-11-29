import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { solve, initTables } from './solver.mjs';
import { parseCube, verify, moveName } from './cube.mjs';

initTables();
for (const id of readdirSync('/input').sort()) {
  const facelets = readFileSync(`/input/${id}/cube.txt`, 'utf8').trim();
  const candidates = solve(parseCube(facelets));
  const moves = candidates.find(m => verify(facelets, m));
  if (!moves) throw new Error(`No verified solution for ${id}`);
  mkdirSync(`/output/${id}`, { recursive: true });
  writeFileSync(`/output/${id}/solution.txt`, moves.map(moveName).join(' ') + '\n');
}
