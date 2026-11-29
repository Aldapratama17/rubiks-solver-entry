// Cubie ordering and face turns follow the kit/cubejs convention; see NOTICE.
export const faces = 'URFDLB';
export const cf = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
export const ef = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const cc = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const ec = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
export const identity = () => ({cp: [0,1,2,3,4,5,6,7],co: Array(8).fill(0),ep: [0,1,2,3,4,5,6,7,8,9,10,11],eo: Array(12).fill(0)});
const basic = [
 [[3,0,1,2,4,5,6,7],[0,0,0,0,0,0,0,0],[3,0,1,2,4,5,6,7,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
 [[4,1,2,0,7,5,6,3],[2,0,0,1,1,0,0,2],[8,1,2,3,11,5,6,7,4,9,10,0],[0,0,0,0,0,0,0,0,0,0,0,0]],
 [[1,5,2,3,0,4,6,7],[1,2,0,0,2,1,0,0],[0,9,2,3,4,8,6,7,1,5,10,11],[0,1,0,0,0,1,0,0,1,1,0,0]],
 [[0,1,2,3,5,6,7,4],[0,0,0,0,0,0,0,0],[0,1,2,3,5,6,7,4,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
 [[0,2,6,3,4,1,5,7],[0,1,2,0,0,2,1,0],[0,1,10,3,4,5,9,7,8,2,6,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
 [[0,1,3,7,4,5,2,6],[0,0,1,2,0,0,2,1],[0,1,2,11,4,5,6,10,8,9,3,7],[0,0,0,1,0,0,0,1,0,0,1,1]]
].map(([cp,co,ep,eo]) => ({cp,co,ep,eo}));
export function multiply(a,b) {
 return {cp:b.cp.map(i=>a.cp[i]),co:b.cp.map((i,j)=>(a.co[i]+b.co[j])%3),ep:b.ep.map(i=>a.ep[i]),eo:b.ep.map((i,j)=>a.eo[i]^b.eo[j])};
}
export const moves = basic.flatMap(b => [b,multiply(b,b),multiply(multiply(b,b),b)]);
export function inverse(c) {
 const a=identity();
 for(let i=0;i<8;i++){a.cp[c.cp[i]]=i;a.co[c.cp[i]]=(3-c.co[i])%3;}
 for(let i=0;i<12;i++){a.ep[c.ep[i]]=i;a.eo[c.ep[i]]=c.eo[i];}
 return a;
}
export function parseCube(s) {
 if(!/^[URFDLB]{54}$/.test(s)) throw Error('Invalid facelets');
 const c=identity();
 for(let i=0;i<8;i++) {
  const o=cf[i].findIndex(k=>s[k]==='U'||s[k]==='D');
  c.co[i]=o;
  c.cp[i]=cc.indexOf([0,1,2].map(n=>s[cf[i][(o+n)%3]]).join(''));
 }
 for(let i=0;i<12;i++) {
  const col=ef[i].map(k=>s[k]).join('');
  let j=ec.indexOf(col),o=0;
  if(j<0){j=ec.indexOf(col[1]+col[0]);o=1;}
  c.ep[i]=j;c.eo[i]=o;
 }
 if(new Set(c.cp).size!==8 || new Set(c.ep).size!==12 || c.cp.includes(-1) || c.ep.includes(-1)) throw Error('Invalid cubies');
 return c;
}
export function facelets(c) {
 const a=Array.from({length:54},(_,i)=>faces[i/9|0]);
 for(let i=0;i<8;i++) for(let n=0;n<3;n++) a[cf[i][(n+c.co[i])%3]]=cc[c.cp[i]][n];
 for(let i=0;i<12;i++) for(let n=0;n<2;n++) a[ef[i][(n+c.eo[i])%2]]=ec[c.ep[i]][n];
 return a.join('');
}
// Expand all moves to 54-facelet permutations. Replay never uses search coordinates.
export const faceletMoves = moves.map(m=>{
 const p=Array.from({length:54},(_,i)=>i);
 for(let i=0;i<8;i++) for(let n=0;n<3;n++) p[cf[i][(n+m.co[i])%3]]=cf[m.cp[i]][n];
 for(let i=0;i<12;i++) for(let n=0;n<2;n++) p[ef[i][(n+m.eo[i])%2]]=ef[m.ep[i]][n];
 return p;
});
export function verify(s,seq) {
 for(const m of seq) s=faceletMoves[m].map(i=>s[i]).join('');
 return s===faces.split('').map(f=>f.repeat(9)).join('');
}
export const moveName = m=>faces[m/3|0]+['','2',"'"][m%3];

// A 120-degree body-diagonal rotation exposes the other two phase-one axes.
const colourMap=[2,0,1,5,3,4];
const normals=[[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const sticker=Array(54);
for(let f=0;f<6;f++) sticker[f*9+4]=[normals[f],f];
for(const group of [...cf,...ef]) {
 const pos=[0,0,0];
 for(const k of group) for(let d=0;d<3;d++) pos[d]+=normals[k/9|0][d];
 for(const k of group) sticker[k]=[pos,k/9|0];
}
const rotateSticker=sticker.map(([p,f])=>sticker.findIndex(([q,g])=>g===colourMap[f]&&q[0]===p[2]&&q[1]===p[0]&&q[2]===p[1]));
const yColour=[0,5,1,3,2,4];
const ySticker=sticker.map(([p,f])=>sticker.findIndex(([q,g])=>g===yColour[f]&&q[0]===p[2]&&q[1]===p[1]&&q[2]===-p[0]));
export function rotateY(c) {
 const s=facelets(c),a=Array(54);
 for(let i=0;i<54;i++)a[ySticker[i]]=faces[yColour[faces.indexOf(s[i])]];
 return parseCube(a.join(''));
}
export function rotate(c) {
 const s=facelets(c),a=Array(54);
 for(let i=0;i<54;i++) a[rotateSticker[i]]=faces[colourMap[faces.indexOf(s[i])]];
 return parseCube(a.join(''));
}
export function unrotateMoves(seq,axis,inv) {
 const map=[0,1,2,3,4,5];
 for(let a=0;a<axis;a++) for(let i=0;i<6;i++) map[i]=colourMap[map[i]];
 let out=seq.map(m=>map.indexOf(m/3|0)*3+m%3);
 if(inv) out=out.reverse().map(m=>(m/3|0)*3+2-m%3);
 return out;
}
