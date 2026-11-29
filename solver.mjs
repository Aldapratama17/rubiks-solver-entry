import { moves, multiply, inverse, rotate, rotateY, identity, unrotateMoves } from './cube.mjs';

// Raw coordinates: 3^7 corner twist, 2^11 edge flip, C(12,4) slice.
// Phase two: 8! corners, 8! U/D edges, 4! slice edges and C(8,4)
// corner choice. All tables are generated from the six turns at startup.
const p2moves=[0,1,2,4,7,9,10,11,13,16];
const pop=new Uint8Array(4096);
for(let i=1;i<4096;i++) pop[i]=pop[i>>1]+(i&1);
const fact=[1,1,2,6,24,120,720,5040,40320];
function rank(a,n=a.length,offset=0) {
 let r=0,mask=(1<<n)-1;
 for(let i=0;i<n;i++) {
  const v=a[i]-offset;
  r=r*(n-i)+pop[mask&((1<<v)-1)];mask^=1<<v;
 }
 return r;
}
function perm(r,n) {
 const left=Array.from({length:n},(_,i)=>i),a=[];
 for(let i=n-1;i>=0;i--) {const k=r/fact[i]|0;r%=fact[i];a.push(left.splice(k,1)[0]);}
 return a;
}
function oriRank(a,n,base) {let r=0;for(let i=0;i<n;i++)r=r*base+a[i];return r;}
function ori(r,n,base) {
 const a=Array(n).fill(0);let s=0;
 for(let i=n-2;i>=0;i--){a[i]=r%base;r=r/base|0;s+=a[i];}
 a[n-1]=(base-s%base)%base;return a;
}
function combinations(n,solved) {
 const masks=[solved];
 for(let m=0;m<1<<n;m++) if(pop[m]===4 && m!==solved)masks.push(m);
 const index=new Uint16Array(1<<n);
 masks.forEach((m,i)=>index[m]=i);
 return {masks,index};
}
const slice=combinations(12,0xf00),comb=combinations(8,0x0f);
function choice(a,lower) {let m=0;for(let i=0;i<a.length;i++)if(lower?a[i]<4:a[i]>=8)m|=1<<i;return m;}
let tm,fm,sm,cm,em,mm,bm,cpcomb;
let ts,fs,tf,cs,es,eb;
let ty,fy,sy;
function orientationTable(n,base,corners) {
 const size=base**(n-1),tab=new Uint16Array(size*18);
 for(let r=0;r<size;r++) {
  const a=ori(r,n,base);
  for(let m=0;m<18;m++) {
   const b=moves[m],p=corners?b.cp:b.ep,o=corners?b.co:b.eo;
   let v=0;for(let i=0;i<n-1;i++)v=v*base+(a[p[i]]+o[i])%base;
   tab[r*18+m]=v;
  }
 }
 return tab;
}
function choiceTable(set,n,corners,mlist) {
 const tab=new Uint16Array(set.masks.length*mlist.length);
 for(let r=0;r<set.masks.length;r++) for(let j=0;j<mlist.length;j++) {
  const p=corners?moves[mlist[j]].cp:moves[mlist[j]].ep;let mask=0;
  for(let i=0;i<n;i++)if(set.masks[r]&(1<<p[i]))mask|=1<<i;
  tab[r*mlist.length+j]=set.index[mask];
 }
 return tab;
}
function permTable(n,corners,offset=0) {
 const tab=new Uint16Array(fact[n]*10);
 for(let r=0;r<fact[n];r++) {
  const a=perm(r,n);
  for(let j=0;j<10;j++) {
   const p=corners?moves[p2moves[j]].cp:moves[p2moves[j]].ep;
   const b=Array(n);for(let i=0;i<n;i++)b[i]=a[p[i+offset]-offset];
   tab[r*10+j]=rank(b,n);
  }
 }
 return tab;
}
// Breadth-first distances on coordinate products. Runtime tables use <50 MB.
function pruning(a,na,b,nb,nmoves) {
 const len=na*nb,dist=new Uint8Array(len).fill(255),queue=new Uint32Array(len);
 let head=0,tail=1;dist[0]=0;
 while(head<tail) {
  const k=queue[head++],x=(k/nb|0)*nmoves,y=k%nb*nmoves,d=dist[k]+1;
  for(let m=0;m<nmoves;m++) {
   const v=a[x+m]*nb+b[y+m];
   if(dist[v]===255){dist[v]=d;queue[tail++]=v;}
  }
 }
 if(tail!==len)throw Error(`Disconnected pruning table: ${tail}/${len}`);
 return dist;
}
export function initTables() {
 if(tm)return;
 tm=orientationTable(8,3,true);fm=orientationTable(12,2,false);
 sm=choiceTable(slice,12,false,Array.from({length:18},(_,i)=>i));
 cm=permTable(8,true);em=permTable(8,false);mm=permTable(4,false,8);
 bm=choiceTable(comb,8,true,p2moves);
 cpcomb=new Uint8Array(40320);
 for(let i=0;i<40320;i++)cpcomb[i]=comb.index[choice(perm(i,8),true)];
 ts=pruning(tm,2187,sm,495,18);fs=pruning(fm,2048,sm,495,18);
 tf=pruning(tm,2187,fm,2048,18);
 cs=pruning(cm,40320,mm,24,10);es=pruning(em,40320,mm,24,10);
 eb=pruning(em,40320,bm,70,10);
 // U/D-axis conjugation changes flip conventions according to slice choice.
 // Its twist/flip projection is an additional admissible phase-one bound.
 ty=new Uint16Array(2187);fy=new Uint16Array(2048);sy=new Uint16Array(495);
 for(let i=0;i<2187;i++){const c=identity();c.co=ori(i,8,3);ty[i]=oriRank(rotateY(c).co,7,3);}
 for(let i=0;i<2048;i++){const c=identity();c.eo=ori(i,12,2);fy[i]=oriRank(rotateY(c).eo,11,2);}
 for(let i=0;i<495;i++){
  const c=identity();let a=0,b=8;
  c.ep=c.ep.map((_,p)=>slice.masks[i]&(1<<p)?b++:a++);
  sy[i]=oriRank(rotateY(c).eo,11,2);
 }
}
const next1=Array.from({length:7},(_,last)=>Array.from({length:18},(_,i)=>i).filter(m=>{
 const f=m/3|0;return f!==last && !(f%3===last%3&&f<last);
}));
const next2=next1.map(a=>p2moves.map((m,j)=>a.includes(m)?j:-1).filter(j=>j>=0));
const in2=new Uint8Array(18);for(const m of p2moves)in2[m]=1;

// Each view gets an exact node allowance, independent of machine timing.
function search(cube,bound,budget,first=false,phase2cap=12) {
 const path=new Uint8Array(32),answers=[];
 let best=bound+1,spent=0,spent2=0,probes=0,stop=false,cacheDepth=0;
 const corners=Array.from({length:32},()=>new Uint8Array(8));
 const edges=Array.from({length:32},()=>new Uint8Array(12));
 const cachedMoves=new Int8Array(32).fill(-1);
 corners[0].set(cube.cp);edges[0].set(cube.ep);
 const t0=oriRank(cube.co,7,3),f0=oriRank(cube.eo,11,2),s0=slice.index[choice(cube.ep,false)];
 function phase2(cp,ep,mp,left,depth,last) {
  spent2++;
  if(++spent>budget){stop=true;return false;}
  if(cs[cp*24+mp]>left||es[ep*24+mp]>left||eb[ep*70+cpcomb[cp]]>left)return false;
  if(left===0)return cp===0&&ep===0&&mp===0;
  const list=next2[last],cx=cp*10,ex=ep*10,mx=mp*10;
  for(let k=0;k<list.length;k++) {
   const j=list[k],m=p2moves[j];path[depth]=m;
   if(phase2(cm[cx+j],em[ex+j],mm[mx+j],left-1,depth+1,m/3|0))return true;
   if(stop)return false;
  }
  return false;
 }
 function start2(depth,last) {
  probes++;
  // Adjacent probes share most of their prefix. Only their permutations are
  // needed in phase two; orientation has already been proved solved.
  let dirty=false;
  for(let i=0;i<depth;i++) {
   if(i>=cacheDepth||cachedMoves[i]!==path[i])dirty=true;
   if(dirty) {
    const m=moves[path[i]];
    for(let k=0;k<8;k++)corners[i+1][k]=corners[i][m.cp[k]];
    for(let k=0;k<12;k++)edges[i+1][k]=edges[i][m.ep[k]];
    cachedMoves[i]=path[i];
   }
  }
  cacheDepth=depth;
  const cp=rank(corners[depth]),ep=rank(edges[depth],8),mp=rank(edges[depth].subarray(8),4,8);
  const lo=Math.max(cs[cp*24+mp],es[ep*24+mp],eb[ep*70+cpcomb[cp]]);
  for(let d=lo;d<=Math.min(phase2cap,best-depth-1);d++) {
   if(phase2(cp,ep,mp,d,depth,last)) {
    best=depth+d;answers.unshift(Array.from(path.subarray(0,best)));
    if(first)stop=true;
    return;
   }
   if(stop)return;
  }
 }
 function phase1(t,f,s,left,depth,last) {
  if(left===0){if(t===0&&f===0&&s===0&&(depth===0||!in2[path[depth-1]]))start2(depth,last);return;}
  // Already in phase two: avoid redundant phase-one suffixes of one/two moves.
  if(t===0&&f===0&&s===0&&left<5)return;
  const list=next1[last],tx=t*18,fx=f*18,sx=s*18,remaining=left-1;
  for(let k=0;k<list.length;k++) {
   if(++spent>budget){stop=true;return;}
   const m=list[k],sn=sm[sx+m],tn=tm[tx+m];
   // Reject children before making a recursive call. Other powers of the
   // same face are one move away, so a two-step deficit rejects them too.
   let h=ts[tn*495+sn];
   if(h>remaining){if(h>left)k+=2-m%3;continue;}
   const fn=fm[fx+m];h=fs[fn*495+sn];
   if(h>remaining){if(h>left)k+=2-m%3;continue;}
   h=tf[tn*2048+fn];
   if(h>remaining){if(h>left)k+=2-m%3;continue;}
   h=tf[ty[tn]*2048+(fy[fn]^sy[sn])];
   if(h>remaining){if(h>left)k+=2-m%3;continue;}
   path[depth]=m;
   phase1(tn,fn,sn,remaining,depth+1,m/3|0);
   if(stop)return;
  }
 }
 for(let d=Math.max(ts[t0*495+s0],fs[f0*495+s0],tf[t0*2048+f0],tf[ty[t0]*2048+(fy[f0]^sy[s0])]);d<best&&!stop;d++) {
  if(++spent>budget)break;
  phase1(t0,f0,s0,d,0,6);
 }
 return {answers,spent,spent1:spent-spent2,probes};
}
export function solve(cube,report) {
 initTables();
 const answers=[];
 let best=23,c=cube;
 // First acquire a verified fallback; later searches strictly lower its bound.
 const initial=search(cube,22,10000000,true);
 if(report)report('initial',initial);
 for(const a of initial.answers){answers.push(a);best=Math.min(best,a.length);}
 // A difficult cube may miss the short initial bound. The two subgroup
 // diameters are 12 and 18, so allow the longer two-phase decomposition.
 if(!answers.length) {
  const fallback=search(cube,30,2000000,true,18);
  for(const a of fallback.answers){answers.push(a);best=Math.min(best,a.length);}
 }
 views: for(let inv=0;inv<2;inv++) {
  c=inv?inverse(cube):cube;
  for(let axis=0;axis<3;axis++) {
   if(best<=17)break views;
   const result=search(c,best-1,3000000);
   if(report)report(`${inv}/${axis}`,result);
   for(const a of result.answers){answers.push(unrotateMoves(a,axis,inv));best=Math.min(best,a.length);}
   if(best<=17)break views;
   for(const pre of [3,6]) {
    const extra=search(multiply(moves[pre],c),best-1,500000);
    if(report)report(`${inv}/${axis}/pre${pre}`,extra);
    for(const a of extra.answers) {
     const seq=unrotateMoves(reduceMoves([...a,pre]),axis,inv);
     if(seq.length<best){answers.push(seq);best=seq.length;}
    }
    if(best<=17)break views;
   }
   c=rotate(c);
  }
 }
 return answers.sort((a,b)=>a.length-b.length);
}
function reduceMoves(a) {
 const out=[];
 for(const m of a) {
  const face=m/3|0;let i=out.length-1;
  while(i>=0&&(out[i]/3|0)!==face&&(out[i]/3|0)%3===face%3)i--;
  if(i>=0&&(out[i]/3|0)===face) {
   const power=(out[i]%3+m%3+2)%4;
   if(power)out[i]=face*3+power-1;else out.splice(i,1);
  }else out.push(m);
 }
 return out;
}
