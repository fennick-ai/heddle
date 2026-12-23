// The draft editor: threading, tie-up, treadling, drawdown, colour strips.
(function(root){
const H=root.Heddle;
class Editor{
  constructor(canvas,opts){
    this.cv=canvas;this.g=canvas.getContext('2d');this.o=Object.assign({colour:true,exclusive:true,maxW:900},opts||{});
    this.d=null;this.brush=0;this.hover=null;this.sel=0;this.diff=null;this.onchange=null;this.onselect=null;this.ghost=null;
    this.col=null;this.drag=null;this.mark=null;
    canvas.style.touchAction='none';
    canvas.addEventListener('pointerdown',e=>this.down(e));
    canvas.addEventListener('pointermove',e=>this.move(e));
    canvas.addEventListener('pointerup',e=>this.up(e));
    canvas.addEventListener('pointercancel',e=>this.up(e));
    canvas.addEventListener('pointerleave',()=>{if(!this.drag){this.hover=null;this.draw();}});
  }
  setDraft(d){this.d=d;this.layout();this.draw();}
  layout(avail){
    const d=this.d;if(!d)return;
    avail=avail||this.o.maxW;
    const pe=this.cv.parentElement;if(pe&&pe.clientWidth>60)avail=Math.min(avail,pe.clientWidth-26);
    const lab=20;
    let cs=Math.floor((avail-lab-8)/(d.N+d.T+1.8));cs=Math.max(7,Math.min(24,cs));
    const gap=Math.round(cs*.7),h0=cs+4;
    const L={cs,lab,gap,h0};
    L.x0=lab;L.y1=h0;L.y2=L.y1+d.S*cs+gap;L.x2=L.x0+d.N*cs+gap;L.x3=L.x2+d.T*cs+4;
    L.W=this.o.colour?L.x3+cs+4:L.x3;L.H=L.y2+d.M*cs+4;
    this.L=L;const r=devicePixelRatio||1;
    this.cv.width=L.W*r;this.cv.height=L.H*r;this.cv.style.width=L.W+'px';this.cv.style.height=L.H+'px';
    this.g.setTransform(r,0,0,r,0,0);
  }
  hit(e){
    const b=this.cv.getBoundingClientRect(),x=(e.clientX-b.left)*(this.L.W/b.width),y=(e.clientY-b.top)*(this.L.H/b.height);
    const L=this.L,d=this.d,cs=L.cs;
    const inR=(x0,y0,w,h)=>x>=x0&&x<x0+w&&y>=y0&&y<y0+h;
    if(inR(L.x0,L.y1,d.N*cs,d.S*cs))return {z:'th',i:Math.floor((x-L.x0)/cs),s:d.S-1-Math.floor((y-L.y1)/cs)};
    if(inR(L.x2,L.y1,d.T*cs,d.S*cs))return {z:'tie',t:Math.floor((x-L.x2)/cs),s:d.S-1-Math.floor((y-L.y1)/cs)};
    if(inR(L.x2,L.y2,d.T*cs,d.M*cs))return {z:'tr',t:Math.floor((x-L.x2)/cs),j:Math.floor((y-L.y2)/cs)};
    if(inR(L.x0,L.y2,d.N*cs,d.M*cs))return {z:'dd',i:Math.floor((x-L.x0)/cs),j:Math.floor((y-L.y2)/cs)};
    if(this.o.colour&&inR(L.x0,0,d.N*cs,L.h0-1))return {z:'wc',i:Math.floor((x-L.x0)/cs)};
    if(this.o.colour&&inR(L.x3,L.y2,cs,d.M*cs))return {z:'ec',j:Math.floor((y-L.y2)/cs)};
    return null;
  }
  apply(h,first){
    const d=this.d;if(!h)return false;let ch=false;
    if(h.z==='th'){if(first)this.drag.op=d.th[h.i]===h.s?'clear':'set';
      const v=this.drag.op==='set'?h.s:-1;if(d.th[h.i]!==v){d.th[h.i]=v;ch=true;}}
    else if(h.z==='tie'){if(first)this.drag.op=d.tie[h.t][h.s]?0:1;if(d.tie[h.t][h.s]!==this.drag.op){d.tie[h.t][h.s]=this.drag.op;ch=true;}}
    else if(h.z==='tr'){
      if(this.o.exclusive){if(first)this.drag.op=d.tr[h.j][h.t]&&d.tr[h.j].reduce((a,b)=>a+b,0)===1?'clear':'set';
        const row=d.tr[h.j];const want=this.drag.op==='set'?1:0;
        if(want?(!row[h.t]||row.reduce((a,b)=>a+b,0)!==1):row.some(v=>v)){row.fill(0);if(want)row[h.t]=1;ch=true;}}
      else{if(first)this.drag.op=d.tr[h.j][h.t]?0:1;if(d.tr[h.j][h.t]!==this.drag.op){d.tr[h.j][h.t]=this.drag.op;ch=true;}}}
    else if(h.z==='wc'){if(d.wc[h.i]!==this.brush){d.wc[h.i]=this.brush;ch=true;}}
    else if(h.z==='ec'){if(d.ec[h.j]!==this.brush){d.ec[h.j]=this.brush;ch=true;}}
    else if(h.z==='dd'){if(this.sel!==h.j){this.sel=h.j;if(this.onselect)this.onselect(h.j);}}
    return ch;
  }
  down(e){
    if(!this.d)return;const h=this.hit(e);if(!h)return;e.preventDefault();
    this.cv.setPointerCapture(e.pointerId);this.drag={op:null};
    const ch=this.apply(h,true);this.hover=h;this.draw();if(ch&&this.onchange)this.onchange(h);
  }
  move(e){
    if(!this.d)return;const h=this.hit(e);
    if(this.drag&&h){const ch=this.apply(h,false);if(ch&&this.onchange)this.onchange(h);}
    this.hover=h;this.draw();
  }
  up(e){this.drag=null;}
  draw(){
    const d=this.d;if(!d||!this.L)return;const g=this.g,L=this.L,cs=L.cs;
    g.clearRect(0,0,L.W,L.H);g.fillStyle='#f4ecd8';g.fillRect(0,0,L.W,L.H);
    const D=H.drawdown(d);this.D=D;
    const grid=(x,y,cols,rows,every)=>{g.strokeStyle='rgba(70,50,30,.22)';g.lineWidth=1;g.beginPath();
      for(let c=0;c<=cols;c++){g.moveTo(x+c*cs+.5,y);g.lineTo(x+c*cs+.5,y+rows*cs);}
      for(let r=0;r<=rows;r++){g.moveTo(x,y+r*cs+.5);g.lineTo(x+cols*cs,y+r*cs+.5);}g.stroke();};
    const hl=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    const hv=this.hover;
    // headings
    g.font=Math.max(9,cs*.55)+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#7a6347';
    for(let t=0;t<d.T;t++)g.fillText(t+1,L.x2+(t+.5)*cs,L.h0/2);
    g.textAlign='right';
    for(let s=0;s<d.S;s++)g.fillText(s+1,L.x0-4,L.y1+(d.S-1-s+.5)*cs);
    for(let j=3;j<d.M;j+=4)g.fillText(j+1,L.x0-4,L.y2+(j+.5)*cs);
    // hover crosshair backgrounds
    if(hv){
      if(hv.i!==undefined){hl(L.x0+hv.i*cs,L.y1,cs,d.S*cs,'rgba(200,160,60,.18)');hl(L.x0+hv.i*cs,L.y2,cs,d.M*cs,'rgba(200,160,60,.16)');}
      if(hv.j!==undefined){hl(L.x0,L.y2+hv.j*cs,d.N*cs,cs,'rgba(200,160,60,.16)');hl(L.x2,L.y2+hv.j*cs,d.T*cs,cs,'rgba(200,160,60,.18)');}
      if(hv.t!==undefined){hl(L.x2+hv.t*cs,L.y1,cs,d.S*cs,'rgba(200,160,60,.18)');hl(L.x2+hv.t*cs,L.y2,cs,d.M*cs,'rgba(200,160,60,.16)');}
      if(hv.s!==undefined){hl(L.x0,L.y1+(d.S-1-hv.s)*cs,d.N*cs,cs,'rgba(200,160,60,.18)');hl(L.x2,L.y1+(d.S-1-hv.s)*cs,d.T*cs,cs,'rgba(200,160,60,.18)');}
    }
    // selected pick
    hl(L.x0,L.y2+this.sel*cs,d.N*cs,cs,'rgba(60,110,170,.15)');
    // drawdown
    const col=this.o.colour;
    for(let j=0;j<d.M;j++)for(let i=0;i<d.N;i++){
      const up=D[j*d.N+i];
      if(col){g.fillStyle=H.PAL[up?d.wc[i]:d.ec[j]][1];g.fillRect(L.x0+i*cs+1,L.y2+j*cs+1,cs-1,cs-1);}
      else if(up){g.fillStyle='#2a2118';g.fillRect(L.x0+i*cs+1,L.y2+j*cs+1,cs-1,cs-1);}
    }
    if(this.diff){g.strokeStyle='#d02020';g.lineWidth=2;for(let k=0;k<this.diff.length;k++)if(this.diff[k]){const i=k%d.N,j=(k/d.N)|0;g.strokeRect(L.x0+i*cs+2,L.y2+j*cs+2,cs-3,cs-3);}}
    grid(L.x0,L.y2,d.N,d.M);grid(L.x0,L.y1,d.N,d.S);grid(L.x2,L.y1,d.T,d.S);grid(L.x2,L.y2,d.T,d.M);
    // bold lines every 4 & repeat marks
    g.strokeStyle='rgba(70,50,30,.5)';g.beginPath();
    for(let c=4;c<d.N;c+=4){g.moveTo(L.x0+c*cs+.5,L.y2);g.lineTo(L.x0+c*cs+.5,L.y2+d.M*cs);}
    for(let r=4;r<d.M;r+=4){g.moveTo(L.x0,L.y2+r*cs+.5);g.lineTo(L.x0+d.N*cs,L.y2+r*cs+.5);g.moveTo(L.x2,L.y2+r*cs+.5);g.lineTo(L.x2+d.T*cs,L.y2+r*cs+.5);}
    g.stroke();
    // threading
    g.fillStyle='#2a2118';
    for(let i=0;i<d.N;i++)if(d.th[i]>=0){const s=d.th[i];g.fillRect(L.x0+i*cs+2,L.y1+(d.S-1-s)*cs+2,cs-3,cs-3);}
    // tie-up
    g.strokeStyle='#2a2118';g.lineWidth=Math.max(2,cs*.14);
    for(let t=0;t<d.T;t++)for(let s=0;s<d.S;s++)if(d.tie[t][s]){const x=L.x2+t*cs,y=L.y1+(d.S-1-s)*cs,p=cs*.24;g.beginPath();g.moveTo(x+p,y+p);g.lineTo(x+cs-p,y+cs-p);g.moveTo(x+cs-p,y+p);g.lineTo(x+p,y+cs-p);g.stroke();}
    // treadling
    g.fillStyle='#2a2118';
    for(let j=0;j<d.M;j++)for(let t=0;t<d.T;t++)if(d.tr[j][t])g.fillRect(L.x2+t*cs+2,L.y2+j*cs+2,cs-3,cs-3);
    // colour strips
    if(col){
      for(let i=0;i<d.N;i++){g.fillStyle=H.PAL[d.wc[i]][1];g.fillRect(L.x0+i*cs+1,2,cs-1,L.h0-5);}
      for(let j=0;j<d.M;j++){g.fillStyle=H.PAL[d.ec[j]][1];g.fillRect(L.x3,L.y2+j*cs+1,cs-1,cs-1);}
      g.strokeStyle='rgba(70,50,30,.35)';g.lineWidth=1;g.strokeRect(L.x0+.5,2.5,d.N*cs,L.h0-5);g.strokeRect(L.x3+.5,L.y2,cs-1,d.M*cs);
    }
    if(this.mark){ // class hint letters on top of drawdown
      g.font='bold '+Math.max(9,cs*.6)+'px Georgia,serif';g.textAlign='center';g.fillStyle='#8a5a10';
    }
    g.strokeStyle='#5a4630';g.lineWidth=1.5;
    g.strokeRect(L.x0,L.y1,d.N*cs,d.S*cs);g.strokeRect(L.x2,L.y1,d.T*cs,d.S*cs);g.strokeRect(L.x0,L.y2,d.N*cs,d.M*cs);g.strokeRect(L.x2,L.y2,d.T*cs,d.M*cs);
  }
}
root.HEditor=Editor;
})(this);
