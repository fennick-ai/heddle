// Heddle levels. Targets are generated from reference drafts; the player never sees the draft.
(function(root){
const H=root.Heddle||require('./core.js');
const T22=[[1,2],[2,3],[3,4],[4,1]];
const L=[];
function match(o){L.push(Object.assign({kind:'match'},o));}
// colour indexes: 0 Indigo 1 Madder 2 Flax 3 Moss 4 Ochre 5 Charcoal 6 Rose 7 Sky 8 Plum 9 Teal 10 Bone 11 Rust
match({id:'plain',name:'Plain weave',blurb:'Over, under. The oldest structure there is, and it needs only two shafts.',
  ref:{N:8,M:8,thread:[1,2],treadle:[1,2],tie:[[1],[2]]}});
match({id:'basket',name:'Basket',blurb:'Plain weave with the threads working in pairs. Two threads share a shaft.',
  ref:{N:12,M:12,thread:[1,1,2,2],treadle:[1,1,2,2],tie:[[1],[2]]}});
match({id:'rib',name:'Weft rib',blurb:'Every pick is repeated. You can do this with the treadling alone.',
  ref:{N:12,M:12,thread:[1,2],treadle:[1,1,2,2],tie:[[1],[2]]}});
match({id:'twill22',name:'2/2 twill',blurb:'Jeans and tweed. Each pick steps one thread sideways, so a diagonal appears.',
  ref:{N:16,M:16,thread:[1,2,3,4],treadle:[1,2,3,4],tie:T22}});
match({id:'twill31',name:'3/1 twill',blurb:'Three up, one down. Same four shafts, different tie-up.',
  ref:{N:16,M:16,thread:[1,2,3,4],treadle:[1,2,3,4],tie:[[1,2,3],[2,3,4],[3,4,1],[4,1,2]]}});
match({id:'herring',name:'Herringbone',blurb:'A twill that changes its mind. The threading runs up, then back down.',
  ref:{N:16,M:16,thread:H.straight(1,4).concat(H.straight(4,1)),treadle:[1,2,3,4],tie:T22}});
match({id:'diamond',name:'Diamond twill',blurb:'Reverse the threading and the treadling and the diagonals close into diamonds.',
  ref:{N:24,M:24,thread:H.point(1,4),treadle:H.point(1,4),tie:T22}});
match({id:'broken',name:'Broken twill',blurb:'Scramble the treadle order and the diagonal breaks into a crisp, bumpy ground.',
  ref:{N:16,M:16,thread:[1,2,3,4],treadle:[1,3,2,4],tie:T22}});
match({id:'satin',name:'Five-end satin',blurb:'Binding points never touch, so the surface is nothing but long floats and shines.',
  ref:{N:20,M:20,thread:[1,2,3,4,5],treadle:[1,3,5,2,4],tie:[[1],[2],[3],[4],[5]].map(x=>[1,2,3,4,5].filter(s=>s!==x[0]))}});
match({id:'blocks',name:'Spot weave',blurb:'Plain weave in two blocks that trade places. Where they meet, small floats sparkle on the cloth.',
  ref:{N:24,M:20,thread:[1,2,1,2,1,2,3,4,3,4,3,4],treadle:[1,2,1,2,1,2,3,4,3,4,3,4],tie:[[1,3],[2,3],[1,4],[2,4]]}});
match({id:'overshot',name:'Overshot',blurb:'A plain-weave ground with a pattern weft floating over it in blocks. Coverlets.',
  ref:{N:24,M:24,thread:[1,2,1,2,1,2,1,2, 3,2,3,2,3,2,3,2].slice(0,16),treadle:[1,2,1,3,1,4,1,3].slice(0,8),tie:[[1,3],[2,4],[1,2],[3,4]]}});
// colour and weave
match({id:'gingham',name:'Gingham',blurb:'Plain weave in two colours. The colour does the work, so the structure is easy.',colour:true,
  ref:{N:16,M:16,thread:[1,2],treadle:[1,2],tie:[[1],[2]],wc:[0,0,2,2],ec:[0,0,2,2]}});
match({id:'hounds',name:'Houndstooth',blurb:'A 2/2 twill with four dark and four light in both warp and weft.',colour:true,
  ref:{N:16,M:16,thread:[1,2,3,4],treadle:[1,2,3,4],tie:T22,wc:[5,5,5,5,10,10,10,10],ec:[5,5,5,5,10,10,10,10]}});
match({id:'logcab',name:'Log cabin',blurb:'Plain weave where light and dark threads alternate. Swap the order halfway and boxes appear.',colour:true,
  ref:{N:16,M:16,thread:[1,2],treadle:[1,2],tie:[[1],[2]],wc:[5,10,5,10,5,10,5,10,10,5,10,5,10,5,10,5],ec:[5,10,5,10,5,10,5,10,10,5,10,5,10,5,10,5]}});
match({id:'tartan',name:'Tartan',blurb:'A twill sett: the same stripes in warp and weft. Where they cross, new colours seem to appear.',colour:true,
  ref:{N:24,M:24,thread:[1,2,3,4],treadle:[1,2,3,4],tie:T22,
   wc:[0,0,0,0,0,0,1,1,5,5,10,5,5,0,0,0,0,0,0,3,3,3,3,0].slice(0,24),
   ec:[0,0,0,0,0,0,1,1,5,5,10,5,5,0,0,0,0,0,0,3,3,3,3,0].slice(0,24)}});
// briefs: free draft, tested against rules
L.push({kind:'brief',id:'b-twill',name:'Brief: a lopsided twill',blurb:'Make a twill on four shafts that is NOT 2/2: three-quarters of the threads must be up (or three-quarters down), with a diagonal.',
  par:{shafts:4,treadles:4},N:16,M:16,S:4,T:4,rules:['twill','lopsided','shafts4']});
L.push({kind:'brief',id:'b-satin',name:'Brief: a satin',blurb:'Use up to 8 shafts. Every pick must have at most one thread binding it against the rest, and no two binding points may touch, even diagonally.',
  par:{shafts:5,treadles:5},N:16,M:16,S:8,T:8,rules:['satin']});
L.push({kind:'brief',id:'b-herring',name:'Brief: a mirrored cloth',blurb:'Four shafts. The cloth must be a perfect mirror image left to right, show a diagonal, and no float may be longer than 3.',
  par:{shafts:4,treadles:4},N:16,M:16,S:4,T:4,rules:['mirror','diag','float3','shafts4']});
L.push({kind:'brief',id:'b-rev',name:'Brief: no wrong side',blurb:'Make a cloth, not plain weave, whose back looks exactly like its front. (Hint: half the cells are up, and the pattern repeats.)',
  par:{shafts:2,treadles:2},N:16,M:16,S:4,T:4,rules:['reversible','notplain','shafts4']});
// ---- evaluation ----
function evalRule(r,d,D,A){
  const N=d.N,M=d.M,g=(i,j)=>D[j*N+i];
  switch(r){
  case 'shafts4':return [A.shaftsUsed<=4,'at most 4 shafts used'];
  case 'float3':return [A.maxFloat<=3,'no float longer than 3 (yours: '+A.maxFloat+')'];
  case 'notplain':return [A.maxFloat>=2,'not plain weave (needs a float of 2 or more)'];
  case 'lopsided':return [Math.abs(A.upFrac-0.5)>0.2,'lopsided: about 1/4 or 3/4 of cells up (yours: '+Math.round(A.upFrac*100)+'%)'];
  case 'twill':case 'diag':{ // most cells continue a diagonal from the pick before, and it is not plain weave
    if(A.maxFloat<2)return [false,'a diagonal runs through it (needs floats of 2 or more)'];
    let n=0,k=0;for(let j=1;j<M;j++)for(let i=1;i<N-1;i++){k++;if(g(i,j)===g(i-1,j-1)||g(i,j)===g(i+1,j-1))n++;}
    return [n/k>=0.9&&A.upFrac>0.05,'a diagonal runs through it (each pick shifts the one before)'];}
  case 'mirror':{let ok=true;for(let j=0;j<M;j++)for(let i=0;i<N/2;i++)if(g(i,j)!==g(N-1-i,j))ok=false;return [ok,'mirror image left to right'];}
  case 'reversible':{ // inverse equals pattern shifted cyclically (grid assumed periodic)
    for(let dx=0;dx<N;dx++)for(let dy=0;dy<M;dy++){let ok=true;
      for(let j=0;j<M&&ok;j++)for(let i=0;i<N;i++){if((1-g(i,j))!==g((i+dx)%N,(j+dy)%M)){ok=false;break;}}
      if(ok)return [true,'back matches front'];}
    return [false,'back looks like the front (shifted)'];}
  case 'satin':{
    let ok=true,why='each pick has at most one odd thread; no two touch';
    for(let j=0;j<M;j++){let u=0;for(let i=0;i<N;i++)u+=g(i,j);if(Math.min(u,N-u)>N/4)ok=false;}
    const minority=A.upFrac<0.5?1:0;let cnt=0;
    for(let j=0;j<M;j++)for(let i=0;i<N;i++)if(g(i,j)===minority){cnt++;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a>=0&&a<N&&b>=0&&b<M&&g(a,b)===minority)ok=false;}}
    if(cnt<M)ok=false;
    return [ok,'a satin: sparse binding points, none touching (every pick bound at least once)'];}
  }
  return [false,r];
}
function evalBrief(lv,d){
  const D=H.drawdown(d),A=H.analyse(d,D);
  const checks=[[!A.empty,'every warp end is threaded']].concat(lv.rules.map(r=>evalRule(r,d,D,A)));
  return {ok:checks.every(c=>c[0]),checks};
}
function target(lv){
  if(!lv._t){const ref=Object.assign({},lv.ref);if(!lv.colour){ref.wc=[0];ref.ec=[2];}const d=H.build(ref);lv._d=d;const D=H.drawdown(d);
    lv._t={N:d.N,M:d.M,D,V:H.visible(d,D),cols:H.classes(D,d.N,d.M,'col'),rows:H.classes(D,d.N,d.M,'row')};
    lv._t.par={shafts:lv._t.cols.n,treadles:lv._t.rows.n};}
  return lv._t;
}
const API={levels:L,evalBrief,target};
if(typeof module!=='undefined')module.exports=API;else root.HLevels=API;
})(this);
