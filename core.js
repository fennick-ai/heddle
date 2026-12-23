// Heddle core: weaving drafts. Rising-shed, shaft 0..S-1, treadle 0..T-1.
(function(root){
const PAL=[ // name, hex
 ['Indigo','#26346b'],['Madder','#b3362f'],['Flax','#e8dcc0'],['Moss','#5d7a3a'],
 ['Ochre','#d49a2a'],['Charcoal','#2b2b30'],['Rose','#d98a9a'],['Sky','#7fb2d6'],
 ['Plum','#6b3a6e'],['Teal','#2e8179'],['Bone','#f6f1e6'],['Rust','#8a4a22']];
function mkDraft(N,M,S,T){
  const d={N,M,S,T,th:[],tie:[],tr:[],wc:[],ec:[]};
  for(let i=0;i<N;i++){d.th.push(-1);d.wc.push(0);}
  for(let t=0;t<T;t++)d.tie.push(new Array(S).fill(0));
  for(let j=0;j<M;j++){d.tr.push(new Array(T).fill(0));d.ec.push(2);}
  return d;
}
function clone(d){return JSON.parse(JSON.stringify(d));}
function raised(d,j){
  const r=new Array(d.S).fill(0);
  for(let t=0;t<d.T;t++)if(d.tr[j][t])for(let s=0;s<d.S;s++)if(d.tie[t][s])r[s]=1;
  return r;
}
function drawdown(d){
  const D=new Uint8Array(d.N*d.M);
  for(let j=0;j<d.M;j++){const r=raised(d,j);
    for(let i=0;i<d.N;i++){const s=d.th[i];D[j*d.N+i]=(s>=0&&r[s])?1:0;}}
  return D;
}
function visible(d,D){ // colour index of the thread showing at each cell
  D=D||drawdown(d);const V=new Uint8Array(d.N*d.M);
  for(let j=0;j<d.M;j++)for(let i=0;i<d.N;i++)V[j*d.N+i]=D[j*d.N+i]?d.wc[i]:d.ec[j];
  return V;
}
function runs(arr){let m=0,c=0;for(const v of arr){if(v){c++;if(c>m)m=c;}else c=0;}return m;}
function analyse(d,D){
  D=D||drawdown(d);const N=d.N,M=d.M;
  let wf=0,ef=0,ups=0;
  for(let i=0;i<N;i++){const c=[];for(let j=0;j<M;j++)c.push(D[j*N+i]);wf=Math.max(wf,runs(c));}
  for(let j=0;j<M;j++){const c=[];for(let i=0;i<N;i++)c.push(D[j*N+i]?0:1);ef=Math.max(ef,runs(c));}
  for(const v of D)ups+=v;
  const shafts=new Set(d.th.filter(x=>x>=0)).size;
  const tre=new Set();d.tr.forEach(r=>r.forEach((v,t)=>{if(v)tre.add(t);}));
  const cols=classes(D,N,M,'col'),rows=classes(D,N,M,'row');
  return {warpFloat:wf,weftFloat:ef,maxFloat:Math.max(wf,ef),upFrac:ups/(N*M),shaftsUsed:shafts,treadlesUsed:tre.size,
    colClasses:cols.n,rowClasses:rows.n,warpPeriod:period(cols.id),weftPeriod:period(rows.id),empty:d.th.some(x=>x<0)};
}
function classes(D,N,M,kind){
  const map=new Map(),id=[];let n=0;
  const L=kind==='col'?N:M;
  for(let a=0;a<L;a++){let s='';
    if(kind==='col')for(let j=0;j<M;j++)s+=D[j*N+a];else for(let i=0;i<N;i++)s+=D[a*N+i];
    if(!map.has(s))map.set(s,n++);id.push(map.get(s));}
  return {id,n};
}
function period(id){const L=id.length;
  for(let p=1;p<L;p++){let ok=true;for(let i=0;i+p<L;i++)if(id[i]!==id[i+p]){ok=false;break;}if(ok)return p;}
  return L;}
// canonical minimal draft for a target drawdown (shafts = distinct columns, treadles = distinct rows)
function solve(D,N,M){
  const c=classes(D,N,M,'col'),r=classes(D,N,M,'row');
  const d=mkDraft(N,M,Math.max(c.n,2),Math.max(r.n,2));
  for(let i=0;i<N;i++)d.th[i]=c.id[i];
  const colRep=[],rowRep=[];
  c.id.forEach((k,i)=>{if(colRep[k]===undefined)colRep[k]=i;});
  r.id.forEach((k,j)=>{if(rowRep[k]===undefined)rowRep[k]=j;});
  for(let t=0;t<r.n;t++)for(let s=0;s<c.n;s++)d.tie[t][s]=D[rowRep[t]*N+colRep[s]];
  for(let j=0;j<M;j++)d.tr[j][r.id[j]]=1;
  return d;
}
function same(A,B){if(A.length!==B.length)return false;for(let i=0;i<A.length;i++)if(A[i]!==B[i])return false;return true;}
// ---------- sequence helpers ----------
function tile(seq,n){const o=[];for(let i=0;i<n;i++)o.push(seq[i%seq.length]);return o;}
function straight(a,b){const o=[];if(a<=b)for(let x=a;x<=b;x++)o.push(x);else for(let x=a;x>=b;x--)o.push(x);return o;}
function point(a,b){const f=straight(a,b),r=f.slice(1,-1).reverse();return f.concat(r);}
// build a draft from 1-indexed sequences: thread seq, treadle seq (number or array of treadles), tie [[shafts]...]
function build(o){
  const S=o.S||Math.max(...o.tie.flat(),...o.thread),T=o.tie.length;
  const d=mkDraft(o.N,o.M,S,T);
  tile(o.thread,o.N).forEach((s,i)=>d.th[i]=s-1);
  o.tie.forEach((sh,t)=>sh.forEach(s=>d.tie[t][s-1]=1));
  tile(o.treadle,o.M).forEach((t,j)=>{(Array.isArray(t)?t:[t]).forEach(x=>d.tr[j][x-1]=1);});
  if(o.wc)tile(o.wc,o.N).forEach((c,i)=>d.wc[i]=c);
  if(o.ec)tile(o.ec,o.M).forEach((c,j)=>d.ec[j]=c);
  return d;
}
// ---------- WIF ----------
function toWIF(d){
  const L=[];const hex=h=>[1,3,5].map(k=>parseInt(h.substr(k,2),16));
  L.push('[WIF]','Version=1.1','Date=2026','Developers=fennick@craftyplayz.co.uk','Source Program=Heddle','Source Version=1','');
  L.push('[CONTENTS]','COLOR PALETTE=true','WEAVING=true','WARP=true','WEFT=true','COLOR TABLE=true','THREADING=true','TIEUP=true','TREADLING=true','WARP COLORS=true','WEFT COLORS=true','');
  L.push('[COLOR PALETTE]','Entries='+PAL.length,'Form=RGB','Range=0,255','');
  L.push('[COLOR TABLE]');PAL.forEach((p,k)=>L.push((k+1)+'='+hex(p[1]).join(',')));L.push('');
  L.push('[WEAVING]','Shafts='+d.S,'Treadles='+d.T,'Rising Shed=true','');
  L.push('[WARP]','Threads='+d.N,'Units=decipoints','Spacing=12','Thickness=12','');
  L.push('[WEFT]','Threads='+d.M,'Units=decipoints','Spacing=12','Thickness=12','');
  L.push('[THREADING]');d.th.forEach((s,i)=>{if(s>=0)L.push((i+1)+'='+(s+1));});L.push('');
  L.push('[TIEUP]');d.tie.forEach((r,t)=>{const a=[];r.forEach((v,s)=>{if(v)a.push(s+1);});L.push((t+1)+'='+a.join(','));});L.push('');
  L.push('[TREADLING]');d.tr.forEach((r,j)=>{const a=[];r.forEach((v,t)=>{if(v)a.push(t+1);});L.push((j+1)+'='+a.join(','));});L.push('');
  L.push('[WARP COLORS]');d.wc.forEach((c,i)=>L.push((i+1)+'='+(c+1)));L.push('');
  L.push('[WEFT COLORS]');d.ec.forEach((c,j)=>L.push((j+1)+'='+(c+1)));L.push('');
  return L.join('\n');
}
function fromWIF(txt){
  const sec={};let cur=null;
  for(let line of txt.split(/\r?\n/)){line=line.trim();if(!line||line[0]===';')continue;
    const m=line.match(/^\[(.+)\]$/);if(m){cur=m[1].toUpperCase();sec[cur]=sec[cur]||{};continue;}
    const e=line.indexOf('=');if(e<0||!cur)continue;sec[cur][line.slice(0,e).trim().toUpperCase()]=line.slice(e+1).trim();}
  const g=(s,k)=>sec[s]&&sec[s][k];
  const S=+g('WEAVING','SHAFTS'),T=+g('WEAVING','TREADLES')||0,N=+g('WARP','THREADS'),M=+g('WEFT','THREADS');
  if(!S||!N||!M||S>16||N>96||M>96||T>16)throw new Error('Unsupported WIF (needs shafts, warp, weft; treadles<=16)');
  const d=mkDraft(N,M,S,Math.max(T,1));
  if(sec['THREADING'])for(const k in sec['THREADING']){const i=+k-1,s=parseInt(sec['THREADING'][k])-1;if(i>=0&&i<N&&s>=0&&s<S)d.th[i]=s;}
  if(sec['TIEUP'])for(const k in sec['TIEUP']){const t=+k-1;if(t<0||t>=d.T)continue;sec['TIEUP'][k].split(',').forEach(x=>{const s=parseInt(x)-1;if(s>=0&&s<S)d.tie[t][s]=1;});}
  if(sec['TREADLING'])for(const k in sec['TREADLING']){const j=+k-1;if(j<0||j>=M)continue;sec['TREADLING'][k].split(',').forEach(x=>{const t=parseInt(x)-1;if(t>=0&&t<d.T)d.tr[j][t]=1;});}
  // colours: map to nearest palette entry
  const tab=sec['COLOR TABLE']||{};const rng=(g('COLOR PALETTE','RANGE')||'0,255').split(',').map(Number);
  const near=idx=>{const v=(tab[idx]||'').split(',').map(Number);if(v.length<3||v.some(isNaN))return null;
    const rgb=v.map(x=>(x-rng[0])/(rng[1]-rng[0])*255);let best=0,bd=1e9;
    PAL.forEach((p,k)=>{const h=[1,3,5].map(q=>parseInt(p[1].substr(q,2),16));const dd=h.reduce((a,x,q)=>a+(x-rgb[q])**2,0);if(dd<bd){bd=dd;best=k;}});return best;};
  const cc=(s,arr)=>{if(sec[s])for(const k in sec[s]){const i=+k-1;if(i>=0&&i<arr.length){const c=near(sec[s][k]);if(c!==null)arr[i]=c;}}};
  cc('WARP COLORS',d.wc);cc('WEFT COLORS',d.ec);
  return d;
}
// ---------- share code ----------
function encode(d){
  const o={N:d.N,M:d.M,S:d.S,T:d.T,th:d.th.map(x=>x+1).join(''),tie:d.tie.map(r=>r.join('')).join('.'),
    tr:d.tr.map(r=>r.join('')).join('.'),wc:d.wc.map(c=>c.toString(36)).join(''),ec:d.ec.map(c=>c.toString(36)).join('')};
  // th may exceed 9 shafts -> use base36
  o.th=d.th.map(x=>(x+1).toString(36)).join('');
  return JSON.stringify(o);
}
function decode(s){
  const o=typeof s==='string'?JSON.parse(s):s;
  const d=mkDraft(o.N,o.M,o.S,o.T);
  if(o.N*o.M>9216||o.S>16||o.T>16)throw new Error('too big');
  [...o.th].forEach((c,i)=>{if(i<d.N)d.th[i]=parseInt(c,36)-1;});
  o.tie.split('.').forEach((r,t)=>{if(t<d.T)[...r].forEach((c,s)=>{if(s<d.S)d.tie[t][s]=+c?1:0;});});
  o.tr.split('.').forEach((r,j)=>{if(j<d.M)[...r].forEach((c,t)=>{if(t<d.T)d.tr[j][t]=+c?1:0;});});
  [...o.wc].forEach((c,i)=>{if(i<d.N)d.wc[i]=parseInt(c,36)%PAL.length;});
  [...o.ec].forEach((c,j)=>{if(j<d.M)d.ec[j]=parseInt(c,36)%PAL.length;});
  return d;
}
const H={PAL,mkDraft,clone,raised,drawdown,visible,analyse,classes,period,solve,same,tile,straight,point,build,toWIF,fromWIF,encode,decode};
if(typeof module!=='undefined')module.exports=H;else root.Heddle=H;
})(this);
