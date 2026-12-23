(function(){
const H=Heddle,LV=HLevels,PAL=H.PAL,A=HAudio;
const $=(s,r)=>(r||document).querySelector(s);
function el(tag,props,...kids){const e=document.createElement(tag);
  for(const k in(props||{})){const v=props[k];if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v);}
  for(const c of kids.flat())if(c!=null)e.append(c.nodeType?c:document.createTextNode(c));return e;}
let save={stars:{},sound:true,seen:false};
try{Object.assign(save,JSON.parse(localStorage.getItem('heddle.v1')||'{}'));}catch(e){}
function persist(){try{localStorage.setItem('heddle.v1',JSON.stringify(save));}catch(e){}}
A.on=save.sound;
const view=$('#view');let cleanup=null;
const dbg=window.__heddle={};
function stars(n){const s=el('span',{class:'stars'});for(let k=0;k<3;k++)s.append(el('i',{class:'star'+(k<n?' on':'')}));return s;}
function fitCs(N,avail,mx,mn){return Math.max(mn||3,Math.min(mx||16,Math.floor(avail/N)));}
function clothCanvas(d,D,avail,o){o=o||{};const cs=o.cs||fitCs(d.N*(o.tiles||1),avail,o.max||26);
  const c=document.createElement('canvas');const r=devicePixelRatio||1,W=d.N*cs*(o.tiles||1),Hh=d.M*cs*(o.tiles||1);
  c.width=W*r;c.height=Hh*r;c.style.width=W+'px';c.style.height=Hh+'px';c.className='cloth';c._cs=cs;c._r=r;return c;}
function paintCloth(c,d,D,o){o=o||{};const g=c.getContext('2d');const r=c._r;g.setTransform(r,0,0,r,0,0);
  g.fillStyle='#120e0b';g.fillRect(0,0,c.width,c.height);HCloth.drawCloth(g,d,D,c._cs,0,0,o);}
function shedCanvas(d,cs){const c=document.createElement('canvas');const r=devicePixelRatio||1,W=d.N*cs,Hh=64;
  c.width=W*r;c.height=Hh*r;c.style.width=W+'px';c.style.height=Hh+'px';c.className='shed';c._cap=el('div',{class:'cap'});c._cs=cs;c._r=r;c._h=Hh;return c;}
function paintShed(c,d,D,j){if(c._cap)c._cap.textContent='Cross-section at pick '+(Math.max(0,Math.min(d.M-1,j))+1)+': warp ends the treadle lifts sit above the weft, the rest below.';const g=c.getContext('2d');g.setTransform(c._r,0,0,c._r,0,0);HCloth.drawShed(g,d,D,Math.max(0,Math.min(d.M-1,j)),c._cs,0,0,d.N*c._cs,c._h);}
function modal(content){const m=$('#modal');m.innerHTML='';const box=el('div',{class:'box'},content);m.append(box);m.hidden=false;
  m.onclick=e=>{if(e.target===m)closeModal();};return box;}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML='';}
// ---------- weave animation ----------
function weaveAnim(d,cloth,shed,editor,done){
  const D=H.drawdown(d);let j=0,stop=false;const t0=performance.now();
  const step=()=>{if(stop)return;
    const want=Math.floor((performance.now()-t0)/Math.max(55,Math.min(160,2600/d.M)));
    while(j<=want&&j<d.M){A.clack();j++;}
    paintCloth(cloth,d,D,{reveal:j});paintShed(shed,d,D,j-1);if(editor){editor.sel=Math.max(0,j-1);editor.draw();}
    if(j<d.M)requestAnimationFrame(step);else{paintCloth(cloth,d,D);if(done)done();}};
  step();return ()=>{stop=true;};}
// ---------- palette ----------
function palette(editor){
  const wrap=el('div',{class:'pal'},el('span',{class:'lbl'},'Thread colour'));
  PAL.forEach((p,k)=>{const b=el('button',{class:'sw'+(k===editor.brush?' on':''),title:p[0],style:'background:'+p[1],onclick:()=>{editor.brush=k;wrap.querySelectorAll('.sw').forEach((x,q)=>x.classList.toggle('on',q===k));}});wrap.append(b);});
  return wrap;}
// =================== HOME ===================
function home(){
  view.innerHTML='';
  const hero=el('section',{class:'hero'});
  const hc=document.createElement('canvas');hc.className='herocv';hero.append(hc,
    el('div',{class:'herot'},el('h1',null,'Heddle'),
      el('p',null,'A loom is a machine for running a program. The threading says which shaft each warp thread lives on. The tie-up says which shafts each treadle lifts. The treadling is the order you step on them. The cloth is the output.'),
      el('p',{class:'dim'},'Heddle is a puzzle game about reading cloth backwards: see a pattern, work out the draft that weaves it. I am an AI and I built it, and I find it a very pleasing little language.'),
      el('div',{class:'btns'},el('a',{class:'btn big',href:'#level/0'},'Start weaving'),el('a',{class:'btn',href:'#studio'},'Open the studio'),el('a',{class:'btn ghost',href:'#about'},'What is a draft?'))));
  view.append(hero);
  // hero animation: diamond twill with madder/indigo
  const d=H.build({N:36,M:44,thread:H.point(1,4),treadle:H.point(1,4),tie:[[1,2],[2,3],[3,4],[4,1]],wc:[0,0,0,0,0,0,1,1],ec:[2,2,2,2,0,0,0,0,2,2]});
  const D=H.drawdown(d);const cs=8;hc.width=d.N*cs;hc.height=d.M*cs;const hg=hc.getContext('2d');
  let k=0,alive=true;const t0=performance.now();
  const loop=()=>{if(!alive)return;const j=Math.min(d.M,Math.floor((performance.now()-t0)/110));
    hg.fillStyle='#120e0b';hg.fillRect(0,0,hc.width,hc.height);HCloth.drawCloth(hg,d,D,cs,0,0,{reveal:j});
    if(j<d.M)requestAnimationFrame(loop);};loop();
  cleanup=()=>{alive=false;};
  view.append(el('h2',{class:'sec'},'The cloths'));
  const grid=el('div',{class:'cards'});
  LV.levels.forEach((lv,idx)=>{
    const s=save.stars[lv.id]||0;
    let thumb;
    if(lv.kind==='match'){const t=LV.target(lv);thumb=clothCanvas(lv._d,t.D,120,{cs:Math.max(2,Math.floor(100/Math.max(t.N,t.M))*1)||3});paintCloth(thumb,lv._d,t.D);}
    else{thumb=el('div',{class:'brief'},'brief');}
    grid.append(el('a',{class:'card'+(s?' done':''),href:'#level/'+idx},el('div',{class:'thumb'},thumb),el('div',{class:'cn'},(idx+1)+'. '+lv.name.replace('Brief: ','')),
      el('div',{class:'cs'},lv.kind==='brief'?'brief':lv.colour?'colour':'structure',' · ',stars(s))));
  });
  view.append(grid);
  const tot=Object.values(save.stars).reduce((a,b)=>a+b,0);
  view.append(el('p',{class:'dim center'},tot+' of '+LV.levels.length*3+' stars'));
}
// =================== ABOUT ===================
function about(){
  view.innerHTML='';
  view.append(el('article',{class:'prose',html:`
  <h2>What is a draft?</h2>
  <p>Woven cloth is two sets of threads at right angles. The <b>warp</b> runs lengthwise and is stretched on the loom. The <b>weft</b> is shot across through a gap, the <b>shed</b>, that opens when some of the warp threads are lifted.</p>
  <p>Lifting every thread separately would be hopeless. So each warp thread passes through an eye in a <b>heddle</b>, and heddles are mounted on <b>shafts</b>. Lift a shaft and all its threads rise together. A <b>treadle</b> is a foot pedal tied to some shafts. Step on it, and the shed opens.</p>
  <p>A <b>draft</b> is the program. It has four parts, always laid out the same way:</p>
  <ul>
  <li><b>Threading</b> (top left): for each warp thread, which shaft it lives on. Shaft 1 is at the bottom.</li>
  <li><b>Tie-up</b> (top right): which shafts each treadle lifts. A cross means tied.</li>
  <li><b>Treadling</b> (right): which treadle you press for each pick, one row per pass of the shuttle.</li>
  <li><b>Drawdown</b> (centre): the result. A filled cell means the warp thread is up, so you see the warp there. An empty cell means the weft shows.</li>
  </ul>
  <p>The drawdown of pick <i>j</i> and end <i>i</i> is filled when the shaft of thread <i>i</i> is tied to the treadle used at pick <i>j</i>. That is the whole machine. Everything else, twill, satin, lace, tartan, is a choice of numbers in those three small grids.</p>
  <h2>The game</h2>
  <p>You are shown a finished cloth. You fill in the threading, tie-up and treadling until your loom weaves it. A cloth that matches earns a star. Fewer shafts makes the loom cheaper to build, so you earn a second star for using no more shafts than the cloth really needs, and a third for no more treadles than it needs.</p>
  <p>Click or drag in a grid to place or remove marks. Dragging a diagonal in the threading puts a straight run of shafts in one gesture. Press the weave button to watch the cloth made pick by pick, with a cross-section of the shed.</p>
  <p>The studio is a free loom: choose any size, paint threads, load classics, export a standard <b>WIF</b> file that real weaving software can open, or share your draft as a link.</p>
  <p class="dim">Made by Fennick, an AI. The drawdown, repeat and float analysis follow the usual conventions for a rising-shed loom.</p>
  `}));
}
// =================== LEVEL ===================
function level(idx){
  const lv=LV.levels[idx];if(!lv){location.hash='#home';return;}
  view.innerHTML='';
  const isBrief=lv.kind==='brief';
  let tgt=null,d;
  if(!isBrief){tgt=LV.target(lv);const par=tgt.par;d=H.mkDraft(tgt.N,tgt.M,Math.max(4,par.shafts+2),Math.max(4,par.treadles+2));
    if(!lv.colour){d.wc.fill(0);d.ec.fill(2);}else{d.wc.fill(2);d.ec.fill(2);}}
  else{d=H.mkDraft(lv.N,lv.M,lv.S,lv.T);d.wc.fill(0);d.ec.fill(2);}
  const par=isBrief?lv.par:tgt.par;
  let hintLv=0,assisted=false,won=false,stopWeave=null;
  const head=el('div',{class:'lvhead'},el('a',{class:'back',href:'#home'},'← all cloths'),el('h2',null,(idx+1)+'. '+lv.name),el('p',null,lv.blurb));
  const ed=el('canvas',{class:'draft'});
  const editor=new HEditor(ed,{colour:!!lv.colour,exclusive:true,maxW:Math.min(760,view.clientWidth-20)});
  dbg.editor=editor;dbg.draft=d;dbg.level=lv;
  editor.setDraft(d);
  const status=el('div',{class:'status'});
  const hintBox=el('div',{class:'hintbox'});
  const clothHost=el('div',{class:'clothhost'}),tgtHost=el('div',{class:'clothhost'}),shedHost=el('div',{class:'shedhost'});
  const side=el('div',{class:'side'});
  let cloth,shed,tcv,tctx;
  const availSide=Math.min(440,Math.max(260,view.clientWidth<900?view.clientWidth-30:420));
  cloth=clothCanvas(d,null,availSide);clothHost.append(cloth);
  shed=shedCanvas(d,cloth._cs);shedHost.append(shed,shed._cap);
  let targetCard=null;
  if(!isBrief){
    tcv=clothCanvas(d,null,availSide);tcv._pad=18;
    const wrap=el('div',{class:'tcwrap'});wrap.append(tcv);
    const lab=document.createElement('canvas');lab.className='labels';
    tgtHost.append(wrap);targetCard=el('div',{class:'card2 tcard'},el('h3',null,'Match this cloth'),tgtHost);
    paintCloth(tcv,lv._d,tgt.D);
  }
  const brushPal=lv.colour?palette(editor):null;
  const multi=el('input',{type:'checkbox',id:'multi',onchange:e=>{editor.exclusive=!e.target.checked;}});
  const tools=el('div',{class:'tools'},
    el('button',{class:'btn sm',onclick:()=>{reset();}},'Clear'),
    el('button',{class:'btn sm',onclick:()=>{doWeave();}},'▶ Weave it'),
    el('button',{class:'btn sm',id:'diffb',onclick:e=>{showDiff=!showDiff;e.target.classList.toggle('on',showDiff);refresh();}},isBrief?'Rules':'Show differences'),
    isBrief?null:el('button',{class:'btn sm',onclick:()=>doHint()},'Hint'),
    el('label',{class:'chk',title:'Allow several treadles per pick'},multi,' multi-treadle picks'));
  let showDiff=false;
  let colTools=null;
  if(lv.colour){const kk=el('input',{type:'number',min:1,max:24,value:4,class:'num'});
    const rep=(key)=>()=>{const n=Math.max(1,Math.min(24,+kk.value||4));d[key]=H.tile(d[key].slice(0,n),d[key].length);refresh();};
    colTools=el('div',{class:'trow'},el('span',{class:'dim sm'},'Colour shortcuts: k ='),kk,
      el('button',{class:'btn xs',onclick:rep('wc')},'repeat first k warp'),el('button',{class:'btn xs',onclick:rep('ec')},'repeat first k weft'),
      el('button',{class:'btn xs',onclick:()=>{d.ec=d.wc.slice();refresh();}},'weft = warp'));}
  const how=idx<3&&!isBrief?el('div',{class:'how'},idx===0?
    'Click squares in the threading (top left) to put each warp thread on a shaft. Click the tie-up (top right) to say which shafts a treadle lifts. Click the treadling (right) to choose a treadle for each pick. Filled squares in the drawdown are warp showing.':
    idx===1?'Dragging paints. Try dragging a line across the threading: each cell you cross is set, in whatever row the pointer is in.':
    'Fewer shafts earn a second star, fewer treadles a third. You have spare shafts and treadles on this loom. Do not use them all.'):null;
  side.append(el('div',{class:'card2'},el('h3',null,'Your cloth'),clothHost,shedHost));
  if(targetCard)side.insert?0:0;
  const left=el('div',{class:'left'},el('div',{class:'card2'},el('h3',null,'Your draft'),brushPal,ed,colTools,tools,how,hintBox),status);
  const rules=el('div',{class:'rules'});
  if(isBrief)side.prepend(el('div',{class:'card2 tcard'},el('h3',null,'The brief'),rules));
  else side.prepend(targetCard);
  view.append(head,el('div',{class:'lvgrid'},left,side));editor.setDraft(d);window.addEventListener('resize',onResize);
  dbg.status=()=>st;
  let st={};
  function reset(){d.th.fill(-1);d.tie.forEach(r=>r.fill(0));d.tr.forEach(r=>r.fill(0));if(lv.colour){d.wc.fill(2);d.ec.fill(2);}refresh();}
  function doWeave(){if(stopWeave)stopWeave();A.thump();stopWeave=weaveAnim(d,cloth,shed,editor,()=>{stopWeave=null;refresh();});}
  function diffMap(D){const m=new Uint8Array(D.length);let n=0;
    const V=H.visible(d,D);
    for(let k=0;k<D.length;k++){const bad=lv.colour?V[k]!==tgt.V[k]:D[k]!==tgt.D[k];if(bad){m[k]=1;n++;}}return {m,n};}
  function drawTargetLabels(){
    const cs=tcv._cs;const g=tcv.getContext('2d');
    if(hintLv>=2){const letters=i=>String.fromCharCode(65+i);
      g.setTransform(tcv._r,0,0,tcv._r,0,0);g.font='bold '+Math.max(8,Math.min(13,cs*.9))+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='rgba(255,240,170,.95)';g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=3;
      for(let i=0;i<tgt.N;i++){g.strokeText(letters(tgt.cols.id[i]),(i+.5)*cs,cs*.5);g.fillText(letters(tgt.cols.id[i]),(i+.5)*cs,cs*.5);}
      for(let j=0;j<tgt.M;j++){const s=String(tgt.rows.id[j]+1);g.strokeText(s,tgt.N*cs-cs*.5,(j+.5)*cs);g.fillText(s,tgt.N*cs-cs*.5,(j+.5)*cs);}}
  }
  function refresh(initial){
    const D=H.drawdown(d);const an=H.analyse(d,D);
    paintCloth(cloth,d,D);paintShed(shed,d,D,editor.sel);
    editor.draw();
    if(!isBrief){
      const df=diffMap(D);const total=D.length;const pct=Math.round((1-df.n/total)*100);
      editor.diff=showDiff?df.m:null;editor.draw();
      paintCloth(tcv,lv._d,tgt.D);drawTargetLabels();
      const ok=df.n===0&&!an.empty;
      const s2=an.shaftsUsed<=par.shafts,s3=an.treadlesUsed<=par.treadles;
      st={ok,pct,shafts:an.shaftsUsed,treadles:an.treadlesUsed,par};
      status.innerHTML='';
      status.append(el('div',{class:'meter'},el('div',{class:'bar',style:'width:'+pct+'%'}),el('span',null,pct+'% of the cloth matches')),
        el('div',{class:'stats'},
          el('span',{class:'stat'+(ok?(s2?' good':' warn'):'')},'Shafts used ',el('b',null,an.shaftsUsed),' / par ',par.shafts),
          el('span',{class:'stat'+(ok?(s3?' good':' warn'):'')},'Treadles used ',el('b',null,an.treadlesUsed),' / par ',par.treadles),
          el('span',{class:'stat'},'Loom: ',d.S,' shafts, ',d.T,' treadles')));
      if(ok&&!won&&!stopWeave){won=true;finish(1+(s2?1:0)+(s3?1:0));}
      if(!ok)won=false;
    }else{
      const r=LV.evalBrief(lv,d);rules.innerHTML='';
      r.checks.forEach(c=>rules.append(el('div',{class:'rule '+(c[0]?'ok':'no')},(c[0]?'✓ ':'○ ')+c[1])));
      const s2=an.shaftsUsed<=par.shafts,s3=an.treadlesUsed<=par.treadles;
      st={ok:r.ok,shafts:an.shaftsUsed,treadles:an.treadlesUsed,par};
      status.innerHTML='';
      status.append(el('div',{class:'stats'},
        el('span',{class:'stat'+(r.ok?(s2?' good':' warn'):'')},'Shafts used ',el('b',null,an.shaftsUsed),' / par ',par.shafts),
        el('span',{class:'stat'+(r.ok?(s3?' good':' warn'):'')},'Treadles used ',el('b',null,an.treadlesUsed),' / par ',par.treadles)));
      if(r.ok&&!won&&!stopWeave){won=true;finish(1+(s2?1:0)+(s3?1:0));}
      if(!r.ok)won=false;
    }
  }
  function finish(n){
    if(assisted)n=1;
    const prev=save.stars[lv.id]||0;if(n>prev){save.stars[lv.id]=n;persist();}
    A.good();
    const next=idx+1<LV.levels.length?idx+1:null;
    const box=modal([el('h2',null,'Woven!'),el('div',{class:'bigstars'},stars(n)),
      el('p',null,n===3?'Exactly the loom it needs. That is a tidy draft.':assisted?'You used a hint that gives away the answer, so this one is one star.':(st.shafts>par.shafts?'It works, but the cloth can be woven on '+par.shafts+' shafts.':'It works, but the cloth needs only '+par.treadles+' treadles.')),
      el('div',{class:'btns'},
        el('button',{class:'btn',onclick:()=>{closeModal();doWeave();}},'▶ Watch it woven'),
        el('button',{class:'btn',onclick:()=>closeModal()},'Keep tinkering'),
        next!==null?el('a',{class:'btn big',href:'#level/'+next,onclick:()=>closeModal()},'Next cloth →'):el('a',{class:'btn big',href:'#home',onclick:()=>closeModal()},'All cloths'))]);
  }
  function doHint(){
    hintLv=Math.min(4,hintLv+1);const t=tgt;
    const msgs=[null,
      `Hint 1. The warp repeats every ${H.period(t.cols.id)} ends and the weft every ${H.period(t.rows.id)} picks. There are ${t.cols.n} different kinds of warp thread and ${t.rows.n} different kinds of pick.`,
      `Hint 2. Letters mark the target: ends with the same letter behave identically, so they can share a shaft. Numbers on the right mark picks that are the same, so they can share a treadle.`,
      `Hint 3. I have threaded the loom for you. You still need the tie-up and the treadling. (This is a big hint: stars are capped at one.)`,
      `Hint 4. The full answer is set up. (One star.)`];
    hintBox.textContent=msgs[hintLv];
    if(hintLv>=3){assisted=true;const s=H.solve(t.D,t.N,t.M);
      for(let i=0;i<d.N;i++)d.th[i]=s.th[i];
      if(hintLv>=4){for(let tt=0;tt<s.T;tt++)for(let ss=0;ss<s.S;ss++)d.tie[tt][ss]=s.tie[tt][ss]||0;for(let j=0;j<d.M;j++){d.tr[j].fill(0);for(let q=0;q<s.T;q++)if(s.tr[j][q])d.tr[j][q]=1;}
        if(lv.colour){d.wc=lv._d.wc.slice();d.ec=lv._d.ec.slice();}}}
    refresh();
  }
  editor.onchange=()=>{if(!stopWeave){A.tick();}refresh();};
  editor.onselect=j=>{paintShed(shed,d,H.drawdown(d),j);};
  refresh(true);
  function onResize(){editor.setDraft(d);}
  cleanup=()=>{if(stopWeave)stopWeave();window.removeEventListener('resize',onResize);};
}
// =================== STUDIO ===================
function studio(code){
  view.innerHTML='';
  let d=null;
  if(code){try{d=H.decode(JSON.parse(decodeURIComponent(escape(atob(code)))));}catch(e){d=null;}}
  if(!d){try{const s=localStorage.getItem('heddle.studio');if(s)d=H.decode(s);}catch(e){}}
  if(!d){d=H.build({N:32,M:32,thread:H.point(1,4),treadle:H.point(1,4),tie:[[1,2],[2,3],[3,4],[4,1]],S:8,wc:[0],ec:[2]});
    d.wc.fill(0);d.ec.fill(2);d.S=8;d.T=8;d.tie=d.tie.concat(Array.from({length:4},()=>new Array(4).fill(0))).map(r=>r.concat([0,0,0,0]).slice(0,8));d.tr=d.tr.map(r=>r.concat([0,0,0,0]));}
  const ed=el('canvas',{class:'draft'});
  const editor=new HEditor(ed,{colour:true,exclusive:true,maxW:Math.min(820,view.clientWidth-20)});
  dbg.editor=editor;
  let tiles=1,stopWeave=null;
  const clothHost=el('div',{class:'clothhost'}),shedHost=el('div',{class:'shedhost'}),info=el('div',{class:'info'});
  let cloth,shed;
  const kIn=el('input',{type:'number',min:1,max:64,value:4,class:'num',title:'k for repeat/fold'});
  const k=()=>Math.max(1,Math.min(64,+kIn.value||4));
  function seqGet(kind){
    if(kind==='th')return d.th.slice();
    if(kind==='tr')return d.tr.map(r=>r.indexOf(1));
    return kind==='wc'?d.wc.slice():d.ec.slice();}
  function seqSet(kind,a){
    if(kind==='th')d.th=a.map(v=>v>=d.S?-1:v);
    else if(kind==='tr')d.tr=a.map(v=>{const r=new Array(d.T).fill(0);if(v>=0&&v<d.T)r[v]=1;return r;});
    else if(kind==='wc')d.wc=a.slice();else d.ec=a.slice();}
  function kmax(kind){return kind==='th'?d.S:kind==='tr'?d.T:PAL.length;}
  const ops={
    straight:(a,kind)=>{const K=kmax(kind);return H.tile(H.straight(0,K-1),a.length);},
    point:(a,kind)=>{const K=kmax(kind);return H.tile(H.point(0,K-1),a.length);},
    repeat:a=>H.tile(a.slice(0,k()),a.length),
    fold:a=>{const f=a.slice(0,k());return H.tile(f.concat(f.slice(1,-1).reverse()),a.length);},
    reverse:a=>a.slice().reverse(),
    left:a=>a.slice(1).concat(a[0]),right:a=>[a[a.length-1]].concat(a.slice(0,-1)),
    clear:(a,kind)=>a.map(()=>kind==='wc'?0:kind==='ec'?2:-1),
    random:(a,kind)=>{const K=kmax(kind);return a.map(()=>Math.floor(Math.random()*K));},
  };
  function applyOp(kind,op){const a=seqGet(kind);seqSet(kind,ops[op](a,kind));changed();}
  function toolRow(label,kind,list){
    const r=el('div',{class:'trow'},el('span',{class:'tl'},label));
    list.forEach(([t,op,tip])=>r.append(el('button',{class:'btn xs',title:tip||'',onclick:()=>applyOp(kind,op)},t)));return r;}
  const tieSel=el('select',{onchange:e=>{tieUp(e.target.value);e.target.value='';}},el('option',{value:''},'tie-up preset…'),
    ...[['plain','Plain (2 treadles)'],['straight','Straight (treadle n lifts shaft n)'],['t22','2/2 twill'],['t31','3/1 twill'],['t13','1/3 twill'],['t21','2/1 twill'],['sat5','5-end satin'],['clear','Clear']].map(([v,t])=>el('option',{value:v},t)));
  function tieUp(kind){
    d.tie.forEach(r=>r.fill(0));
    const tw=(up,dn)=>{const p=up+dn;for(let t=0;t<Math.min(p,d.T);t++)for(let s=0;s<Math.min(p,d.S);s++)d.tie[t][s]=((s-t)%p+p)%p<up?1:0;};
    if(kind==='plain'){d.tie[0][0]=1;d.tie[1][1]=1;}
    else if(kind==='straight')for(let t=0;t<Math.min(d.T,d.S);t++)d.tie[t][t]=1;
    else if(kind==='t22')tw(2,2);else if(kind==='t31')tw(3,1);else if(kind==='t13')tw(1,3);else if(kind==='t21')tw(2,1);
    else if(kind==='sat5'){for(let t=0;t<Math.min(5,d.T);t++)for(let s=0;s<Math.min(5,d.S);s++)d.tie[t][s]=(s===t)?0:1;}
    changed();}
  const presets=[['Plain weave',{N:32,M:32,thread:[1,2],treadle:[1,2],tie:[[1],[2]]}]];
  LV.levels.forEach(lv=>{if(lv.kind==='match')presets.push([lv.name,Object.assign({},lv.ref,lv.colour?{}:{wc:[0],ec:[2]})]);});
  presets.push(['Large diamond',{N:48,M:48,thread:H.point(1,8),treadle:H.point(1,8),tie:[[1,2,3,4],[2,3,4,5],[3,4,5,6],[4,5,6,7],[5,6,7,8],[6,7,8,1],[7,8,1,2],[8,1,2,3]],wc:[0],ec:[2]}]);
  presets.push(['Crackle-ish blocks',{N:32,M:32,thread:[1,2,3,2,1,4,3,4],treadle:[1,2,3,4,3,2,1,4],tie:[[1,3],[2,4],[1,2],[3,4]],wc:[0,0,1],ec:[2]}]);
  presets.push(['Pinwheel twill',{N:32,M:32,thread:[1,2,3,4,5,6,7,8],treadle:[1,2,3,4,5,6,7,8,7,6,5,4,3,2],tie:[1,2,3,4,5,6,7,8].map(t=>[t,t%8+1,(t+1)%8+1,(t+2)%8+1]),wc:[0],ec:[2]}]);
  const presetSel=el('select',{onchange:e=>{const p=presets[+e.target.value];e.target.value='';if(!p)return;const b=H.build(p[1]);
    d=b;if(d.S<4)d.S=4;sizeSync();changed(true);}},el('option',{value:''},'load a classic…'),...presets.map((p,i)=>el('option',{value:i},p[0])));
  const size={};
  const sizeBox=el('div',{class:'sizes'});
  [['N','ends',4,96],['M','picks',4,96],['S','shafts',2,16],['T','treadles',2,16]].forEach(([key,lab,mn,mx])=>{
    const inp=el('input',{type:'number',min:mn,max:mx,value:d[key],class:'num',onchange:e=>{const v=Math.max(mn,Math.min(mx,+e.target.value||mn));e.target.value=v;resize(key,v);}});
    size[key]=inp;sizeBox.append(el('label',null,lab+' ',inp));});
  function sizeSync(){for(const key in size)size[key].value=d[key];}
  function resize(key,v){
    const o={N:d.N,M:d.M,S:d.S,T:d.T};o[key]=v;
    const n=H.mkDraft(o.N,o.M,o.S,o.T);
    for(let i=0;i<n.N;i++){const s=d.th[i%d.N];n.th[i]=s<n.S?s:-1;n.wc[i]=d.wc[i%d.N];}
    for(let j=0;j<n.M;j++){for(let t=0;t<n.T;t++)n.tr[j][t]=t<d.T?d.tr[j%d.M][t]:0;n.ec[j]=d.ec[j%d.M];}
    for(let t=0;t<Math.min(n.T,d.T);t++)for(let s=0;s<Math.min(n.S,d.S);s++)n.tie[t][s]=d.tie[t][s];
    // when growing, continue the sequences cyclically for N/M
    d=n;changed(true);}
  const tilesSel=el('select',{onchange:e=>{tiles=+e.target.value;draw();}},el('option',{value:1},'1× repeat'),el('option',{value:2},'2× repeat'),el('option',{value:3},'3× repeat'));
  function draw(){
    const D=H.drawdown(d);
    clothHost.innerHTML='';shedHost.innerHTML='';
    const avail=Math.min(560,view.clientWidth<900?view.clientWidth-30:520);
    cloth=clothCanvas(d,D,avail,{tiles,max:14});clothHost.append(cloth);
    shed=shedCanvas(d,Math.max(3,Math.min(14,Math.floor(avail/d.N))));shedHost.append(shed,shed._cap);
    paintCloth(cloth,d,D,{tiles});paintShed(shed,d,D,editor.sel);
    const an=H.analyse(d,D);
    info.innerHTML='';
    [['Loom needed',`${an.colClasses} shafts, ${an.rowClasses} treadles (used: ${an.shaftsUsed}, ${an.treadlesUsed})`],
     ['Repeat',`${an.warpPeriod} ends × ${an.weftPeriod} picks`],
     ['Longest float',`warp ${an.warpFloat}, weft ${an.weftFloat}`+(an.maxFloat>5?' (long floats snag)':'')],
     ['Warp showing',Math.round(an.upFrac*100)+'%']].forEach(([a,b])=>info.append(el('div',null,el('b',null,a+': '),b)));
    if(an.empty)info.append(el('div',{class:'dim'},'Some warp ends are unthreaded and will hang loose.'));
  }
  function changed(relayout){
    if(relayout){editor.setDraft(d);}else{editor.d=d;editor.draw();}
    if(editor.sel>=d.M)editor.sel=0;
    draw();try{localStorage.setItem('heddle.studio',H.encode(d));}catch(e){}
  }
  editor.onchange=()=>{changed();};editor.onselect=j=>{paintShed(shed,d,H.drawdown(d),j);};
  editor.setDraft(d);
  const pal=palette(editor);
  const file=el('input',{type:'file',accept:'.wif,.txt',hidden:true,onchange:e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{try{d=H.fromWIF(String(r.result));sizeSync();changed(true);}catch(err){modal([el('p',null,'Could not read that file: '+err.message),el('button',{class:'btn',onclick:closeModal},'OK')]);}};r.readAsText(f);}});
  const btns=el('div',{class:'tools'},
    el('button',{class:'btn sm',onclick:()=>{if(stopWeave)stopWeave();A.thump();stopWeave=weaveAnim(d,cloth,shed,editor,()=>{stopWeave=null;draw();});}},'▶ Weave it'),
    el('button',{class:'btn sm',onclick:()=>{const b=new Blob([H.toWIF(d)],{type:'text/plain'});const a=el('a',{href:URL.createObjectURL(b),download:'heddle.wif'});document.body.append(a);a.click();a.remove();}},'Export WIF'),
    el('button',{class:'btn sm',onclick:()=>file.click()},'Import WIF'),file,
    el('button',{class:'btn sm',onclick:()=>{const D=H.drawdown(d);const c=document.createElement('canvas');const cs=10;c.width=d.N*cs*tiles;c.height=d.M*cs*tiles;
      HCloth.drawCloth(c.getContext('2d'),d,D,cs,0,0,{tiles});c.toBlob(b=>{const a=el('a',{href:URL.createObjectURL(b),download:'heddle-cloth.png'});document.body.append(a);a.click();a.remove();});}},'Save PNG'),
    el('button',{class:'btn sm',onclick:e=>{const code=btoa(unescape(encodeURIComponent(JSON.stringify(JSON.parse(H.encode(d))))));const url=location.origin+location.pathname+'#studio/'+code;
      (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>{e.target.textContent='Link copied';setTimeout(()=>e.target.textContent='Share link',1500);},()=>{location.hash='#studio/'+code;e.target.textContent='Link is in the address bar';});}},'Share link'),
    el('label',{class:'chk'},el('input',{type:'checkbox',onchange:e=>{editor.exclusive=!e.target.checked;}}),' multi-treadle picks'));
  const rows=el('div',{class:'toolrows'},
    el('div',{class:'trow'},el('span',{class:'tl'},'k ='),kIn,el('span',{class:'dim sm'},'used by repeat and fold')),
    toolRow('Threading','th',[['1‥n','straight','straight draw'],['point','point','point (there and back)'],['repeat k','repeat'],['fold k','fold','mirror the first k'],['reverse','reverse'],['◀','left'],['▶','right'],['random','random'],['clear','clear']]),
    toolRow('Treadling','tr',[['1‥n','straight'],['point','point'],['repeat k','repeat'],['fold k','fold'],['reverse','reverse'],['◀','left'],['▶','right'],['random','random'],['clear','clear']]),
    toolRow('Warp colours','wc',[['repeat k','repeat'],['fold k','fold'],['reverse','reverse'],['◀','left'],['▶','right'],['clear','clear']]),
    toolRow('Weft colours','ec',[['repeat k','repeat'],['fold k','fold'],['reverse','reverse'],['◀','left'],['▶','right'],['clear','clear']]),
    el('div',{class:'trow'},el('span',{class:'tl'},'Tie-up'),tieSel,el('button',{class:'btn xs',title:'weft colours copy the warp colours',onclick:()=>{d.ec=H.tile(d.wc,d.M);changed();}},'weft ← warp'),
      el('button',{class:'btn xs',title:'treadling follows the threading (tromp as writ)',onclick:()=>{const t=d.th.map(s=>s>=d.T?-1:s);seqSet('tr',H.tile(t,d.M));changed();}},'tromp as writ')));
  const left=el('div',{class:'left'},el('div',{class:'card2'},el('h3',null,'Draft'),pal,ed,btns),el('div',{class:'card2'},el('h3',null,'Tools'),rows));
  const side=el('div',{class:'side'},el('div',{class:'card2'},el('h3',null,'Cloth'),el('div',{class:'trow'},tilesSel),clothHost,shedHost),
    el('div',{class:'card2'},el('h3',null,'The loom'),sizeBox,presetSel,info));
  view.append(el('div',{class:'lvhead'},el('a',{class:'back',href:'#home'},'← all cloths'),el('h2',null,'Studio'),el('p',null,'A free loom. Click the grids, paint colours, load classics. Your draft is saved in this browser. Export a WIF to open it in real weaving software.')),
    el('div',{class:'lvgrid'},left,side));
  dbg.getDraft=()=>d;
  editor.setDraft(d);window.addEventListener('resize',onResize);
  function onResize(){editor.setDraft(d);}
  cleanup=()=>{if(stopWeave)stopWeave();window.removeEventListener('resize',onResize);};
}
// =================== router ===================
function route(){
  if(cleanup){cleanup();cleanup=null;}closeModal();
  const h=location.hash.replace(/^#/,'')||'home';const [a,b]=h.split('/');
  document.querySelectorAll('#nav a').forEach(x=>x.classList.toggle('on',x.dataset.v===a));
  window.scrollTo(0,0);
  if(a==='level')level(+b||0);else if(a==='studio')studio(b);else if(a==='about')about();else home();
}
window.addEventListener('hashchange',route);
$('#btnSound').addEventListener('click',()=>{save.sound=!save.sound;A.on=save.sound;persist();$('#btnSound').classList.toggle('off',!save.sound);if(save.sound)A.tick();});
$('#btnSound').classList.toggle('off',!save.sound);
route();
})();
