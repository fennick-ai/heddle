// Cloth & shed renderers
(function(root){
const H=root.Heddle;
const cache=new Map();
function rgb(h){return [1,3,5].map(k=>parseInt(h.substr(k,2),16));}
function mix(c,t,a){return c.map((v,i)=>Math.round(v+(t[i]-v)*a));}
function css(c){return 'rgb('+c.join(',')+')';}
function tile(col,orient,c1,c2,cs,vr){
  const key=col+orient+(c1?1:0)+(c2?1:0)+'|'+cs+'|'+vr;
  let t=cache.get(key);if(t)return t;
  t=document.createElement('canvas');t.width=t.height=cs;const g=t.getContext('2d');
  let base=rgb(H.PAL[col][1]);const f=1+(vr-1.5)*0.035;base=base.map(v=>Math.min(255,Math.round(v*f)));
  g.fillStyle='rgba(10,8,6,0.85)';g.fillRect(0,0,cs,cs);
  const v=orient==='v';
  const gr=v?g.createLinearGradient(0,0,cs,0):g.createLinearGradient(0,0,0,cs);
  gr.addColorStop(0,css(mix(base,[0,0,0],.38)));gr.addColorStop(.28,css(mix(base,[255,255,255],.1)));
  gr.addColorStop(.5,css(mix(base,[255,255,255],.2)));gr.addColorStop(.78,css(base));gr.addColorStop(1,css(mix(base,[0,0,0],.42)));
  g.fillStyle=gr;
  const p=Math.max(.5,cs*.05),cap=Math.max(1,cs*.16),r=Math.max(1,cs*.28);
  let x0=v?p:(c1?cap:0),x1=v?cs-p:cs-(c2?cap:0),y0=v?(c1?cap:0):p,y1=v?cs-(c2?cap:0):cs-p;
  g.beginPath();
  const rr=(x,y,w,h,r1,r2,r3,r4)=>{g.moveTo(x+r1,y);g.lineTo(x+w-r2,y);g.quadraticCurveTo(x+w,y,x+w,y+r2);g.lineTo(x+w,y+h-r3);g.quadraticCurveTo(x+w,y+h,x+w-r3,y+h);g.lineTo(x+r4,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r4);g.lineTo(x,y+r1);g.quadraticCurveTo(x,y,x+r1,y);};
  if(v)rr(x0,y0,x1-x0,y1-y0,c1?r:0,c1?r:0,c2?r:0,c2?r:0);else rr(x0,y0,x1-x0,y1-y0,c1?r:0,c2?r:0,c2?r:0,c1?r:0);
  g.fill();
  // fibres
  g.globalAlpha=.10;g.strokeStyle='#000';g.lineWidth=1;
  if(cs>=9){g.beginPath();for(let k=1;k<4;k++){const q=cs*k/4;if(v){g.moveTo(x0,q+vr);g.lineTo(x1,q-vr+1);}else{g.moveTo(q+vr,y0);g.lineTo(q-vr+1,y1);}}g.stroke();}
  g.globalAlpha=1;
  cache.set(key,t);return t;
}
function drawCloth(ctx,d,D,cs,ox,oy,o){
  o=o||{};const N=d.N,M=d.M,tiles=o.tiles||1,reveal=o.reveal===undefined?M:o.reveal;
  const wrap=tiles>1;
  for(let ty=0;ty<tiles;ty++)for(let tx=0;tx<tiles;tx++){
    for(let j=0;j<M;j++){
      if(ty===0&&j>=reveal)break;
      for(let i=0;i<N;i++){
        const up=D[j*N+i];let c1,c2,t;
        const at=(a,b)=>{if(wrap){a=(a+N)%N;b=(b+M)%M;}else if(a<0||a>=N||b<0||b>=M)return -1;return D[b*N+a];};
        if(up){c1=at(i,j-1)!==1;c2=at(i,j+1)!==1;t=tile(d.wc[i],'v',c1,c2,cs,(i*7)%4);}
        else{c1=at(i-1,j)!==0;c2=at(i+1,j)!==0;t=tile(d.ec[j],'h',c1,c2,cs,(j*5)%4);}
        ctx.drawImage(t,ox+(tx*N+i)*cs,oy+(ty*M+j)*cs);
      }}}
}
// side view of one pick: warp ends as dots above/below, weft threading between them
function drawShed(ctx,d,D,j,cs,ox,oy,w,h){
  const N=d.N;ctx.save();ctx.fillStyle='#1b1511';ctx.fillRect(ox,oy,w,h);
  const mid=oy+h/2,off=Math.min(h*.3,cs*1.1);
  const pts=[];
  for(let i=0;i<N;i++){const up=D[j*N+i];const x=ox+(i+.5)*cs;
    const wy=mid+(up?1:-1)*off*.55;pts.push([x,wy]);}
  // weft
  ctx.lineWidth=Math.max(2,cs*.38);ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle=H.PAL[d.ec[j]][1];ctx.beginPath();
  ctx.moveTo(ox,pts[0][1]);
  for(let i=0;i<N;i++){const[x,y]=pts[i];const px=i?pts[i-1][0]:ox,py=i?pts[i-1][1]:y;ctx.bezierCurveTo((px+x)/2,py,(px+x)/2,y,x,y);}
  ctx.lineTo(ox+w,pts[N-1][1]);ctx.stroke();
  // warps (drawn over where raised → weft passes beneath; lowered → weft passes above)
  for(let i=0;i<N;i++){const up=D[j*N+i];const x=ox+(i+.5)*cs,y=mid+(up?-1:1)*off;
    const r=Math.max(2.2,cs*.36);
    // thread leg
    ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,oy);ctx.lineTo(x,oy+h);ctx.stroke();
    ctx.fillStyle=H.PAL[d.wc[i]][1];ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.stroke();
  }
  ctx.restore();
}
root.HCloth={drawCloth,drawShed,tile};
})(this);
