import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { identity, moves, multiply, inverse, facelets, parseCube, rotate,
  unrotateMoves, faceletMoves, verify, rotateY } from './cube.mjs';
import { solve, initTables } from './solver.mjs';

const solved=facelets(identity());
const invertMoves=a=>a.slice().reverse().map(m=>(m/3|0)*3+2-m%3);
let state=0x31415926;
function next() {state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0;}
// Independent facelet replay must match cubie multiplication on arbitrary
// states, including all 18 turns, all three axes, and inverse searches.
for(let sample=0;sample<100;sample++) {
 let c=identity(),s=solved,seq=[];
 for(let i=0;i<25;i++) {
  const m=next()%18;seq.push(m);c=multiply(c,moves[m]);
  s=faceletMoves[m].map(k=>s[k]).join('');
 }
 assert.equal(facelets(c),s);
 assert.deepEqual(parseCube(s),c);
 assert.equal(facelets(multiply(c,inverse(c))),solved);
 assert.equal(facelets(rotate(rotate(rotate(c)))),s);
 assert.equal(facelets(rotateY(rotateY(rotateY(rotateY(c))))),s);
 // The extra pruning lookup must depend only on twist, flip and slice,
 // never on the permutations discarded by those coordinates.
 const projected=identity();let ud=0,sl=8;
 projected.co=c.co.slice();projected.eo=c.eo.slice();
 projected.ep=c.ep.map(e=>e>=8?sl++:ud++);
 assert.deepEqual(rotateY(projected).co,rotateY(c).co);
 assert.deepEqual(rotateY(projected).eo,rotateY(c).eo);
 for(let m=0;m<18;m++) {
  const ym=[0,5,1,3,2,4][m/3|0]*3+m%3;
  assert.equal(facelets(rotateY(multiply(c,moves[m]))),facelets(multiply(rotateY(c),moves[ym])));
 }
 assert(verify(s,invertMoves(seq)));
 for(let axis=0,r=c;axis<3;axis++,r=rotate(r)) {
  for(let m=0;m<18;m++) {
   let expected=multiply(c,moves[unrotateMoves([m],axis,false)[0]]);
   for(let j=0;j<axis;j++)expected=rotate(expected);
   assert.equal(facelets(multiply(r,moves[m])),facelets(expected));
  }
  // Transforming an inverse solution must solve the original cube.
  let rotatedSeq=seq.map(m=>{
   for(let j=0;j<axis;j++)m=[2,0,1,5,3,4][m/3|0]*3+m%3;
   return m;
  });
  assert(verify(s,unrotateMoves(rotatedSeq,axis,true)));
 }
}
console.log('Cubie / facelet / rotation / inverse checks passed (100 states, all moves).');

// Optionally cross-check against the authoritative kit implementation.
if(process.argv[2]) {
 const {Cube}=await import(process.argv[2]);
 for(let sample=0;sample<100;sample++) {
  let c=identity(),kit=new Cube();
  for(let i=0;i<30;i++){const m=next()%18;c=multiply(c,moves[m]);kit.turn(m);}
  assert.equal(facelets(c),kit.toFacelets());
  for(let m=0;m<18;m++) {
   assert.equal(faceletMoves[m].map(k=>kit.toFacelets()[k]).join(''),kit.clone().turn(m).toFacelets());
  }
 }
 console.log('Authoritative kit agreement passed (100 states, all moves).');
}
initTables(); // Also asserts that every pruning graph is connected.
for(const seq of [[],[0],[4,7,13,16,1,10],[0,3,6,9,12,15]]) {
 const c=seq.reduce((c,m)=>multiply(c,moves[m]),identity());
 assert(solve(c).some(a=>verify(facelets(c),a)));
}
console.log('Solved / single turn / subgroup / six-face solver checks passed.');
if(process.argv[3]) {
 for(const id of readdirSync(process.argv[3]).sort()) {
  const s=readFileSync(`${process.argv[3]}/${id}/cube.txt`,'utf8').trim();
  const answers=solve(parseCube(s));
  assert(answers.length>0);
  for(const a of answers)assert(verify(s,a),id);
  console.log(`${id}: ${answers[0].length} moves; all ${answers.length} candidates verified`);
 }
}
