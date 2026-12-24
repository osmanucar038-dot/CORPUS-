/* ---------- renk ve biçim ---------- */
const COL={"Matematik":"#3D9BFF","Geometri":"#D56BFF","Fizik":"#FF4B5C","Kimya":"#FF9A2E","Biyoloji":"#37D067","Türkçe":"#FFD52E","Tarih":"#C8A07A","Coğrafya":"#8FB39B","Felsefe":"#B8A9C9","Din Kültürü":"#9FB0C3"};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(h,k,to=0)=>`rgb(${rgb(h).map(v=>Math.round(v*k+to*(1-k))).join(",")})`;
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nf=v=>v.toFixed(2).replace(".",","),up=s=>s.toLocaleUpperCase("tr"),RM=matchMedia("(prefers-reduced-motion:reduce)");
const dt=(s,y)=>{const d=dUTC(s);return`${d.getUTCDate()} ${MON[d.getUTCMonth()]}${y?" "+d.getUTCFullYear():""}`},ds=s=>{const d=dUTC(s);return`${d.getUTCDate()} ${MON[d.getUTCMonth()].slice(0,3)}`};
const sa=m=>{const h=Math.floor(m/60),k=m%60;return(h?h+" sa":"")+(k?(h?" ":"")+k+" dk":"")||"0 dk"};
const KOD=[["K","Bilmiyordum"],["Y","Yanlış yöntem"],["İ","İşlem hatası"],["O","Yanlış okuma"],["Z","Süre yetmedi"]];

/* ---------- altıgenler: 1 altıgen = 1 yanlış = 1 test ---------- */
const scope=e=>e.kind==="AYT"?"AYT":"TYT",tkey=(e,m)=>scope(e)+"|"+m.ders+"|"+m.grup,stOf=k=>cfg.topics[k]?.s||"";
const ename=e=>e.kind==="BRANS"?cfg.series.find(z=>z.id===e.series).label+" "+e.no:e.kind+" "+e.publisher+" "+parseInt(e.name);
const etitle=e=>e.kind==="BRANS"?cfg.series.find(z=>z.id===e.series).label+", "+e.name:e.publisher+", "+e.name;
let SRC="hepsi";
function allTiles(any){const L=[];for(const e of [...exams].sort((a,b)=>a.date.localeCompare(b.date))){if(!any&&e.date<cfg.fetihStart)continue;
 e.mistakes.forEach((m,mi)=>{const k=tkey(e,m),n=m.testler.length;if(m.defter||(!n&&stOf(k)==="Bilmiyorum"))return;for(let i=0;i<(m.adet||1);i++)L.push({id:e.id+"|"+mi+"|"+i,e,m,mi,k:i,ders:m.ders,key:k,get on(){return m.testler.length>i}})})}return L}
const srcOk=t=>SRC==="hepsi"||(SRC==="brans")===(t.e.kind==="BRANS");

/* yerleşim: her ders bitişik bir bölge, her konu bölgenin içinde bir il */
const HR=26,S3=Math.sqrt(3),DIR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],K=(q,r)=>q+","+r,px=(q,r)=>[HR*S3*(q+r/2),HR*1.5*r];
const hash=(q,r)=>{const x=Math.sin(q*127.1+r*311.7)*43758.5;return x-Math.floor(x)};
const GRID=[];for(let q=-16;q<=16;q++)for(let r=-16;r<=16;r++)if(Math.abs(q+r)<=16){const[x,y]=px(q,r);GRID.push({q,r,x:x/HR,y:y/HR,k:K(q,r),n:DIR.map(([a,b])=>K(q+a,r+b)),h:hash(q,r)})}
const GK=new Map(GRID.map(c=>[c.k,c]));
let M={tiles:[],at:new Map(),regs:[]};
function layout(){
 const tiles=allTiles().filter(srcOk),by=new Map();tiles.forEach(t=>{if(!by.has(t.ders))by.set(t.ders,[]);by.get(t.ders).push(t)});
 const occ=new Set(),regs=[];
 const asp=1.12;
 for(const[ders,L]of[...by].sort((a,b)=>b[1].length-a[1].length||ORD.indexOf(a[0])-ORD.indexOf(b[0]))){
  const N=L.length,free=GRID.filter(c=>!occ.has(c.k));let best=null;
  for(const c of free){if(!occ.size&&(c.q||c.r))continue;if(Math.hypot(c.x,c.y)>17)continue;
   const got=free.map(f=>[f,(f.x-c.x)**2+(f.y-c.y)**2+f.h*2.2]).sort((a,b)=>a[1]-b[1]).slice(0,N).map(a=>a[0]),set=new Set(got.map(g=>g.k));
   let con=0,cost=0;for(const g of got){cost+=(g.x*asp)**2+(g.y/asp)**2;for(const n of g.n)if(occ.has(n))con++}
   if(occ.size&&con<Math.min(3,N+1))continue;
   const seen=new Set([got[0].k]),st=[got[0]];while(st.length)for(const n of st.pop().n)if(set.has(n)&&!seen.has(n)){seen.add(n);st.push(GK.get(n))}if(seen.size<N)continue;
   cost=cost/N+got.reduce((a,g)=>a+(g.x-c.x)**2+(g.y-c.y)**2,0)/N*1.6-con/Math.sqrt(N)*3;if(!best||cost<best.cost)best={cost,got,set}}
  if(!best)continue;best.got.forEach(g=>occ.add(g.k));
  /* konular: köşeden başlayıp bitişik büyür */
  const U=new Set(best.got.map(g=>g.k)),tops=new Map();L.forEach(t=>{if(!tops.has(t.key))tops.set(t.key,[]);tops.get(t.key).push(t)});
  const reg={ders,tiles:L,tops:[]},un=k=>GK.get(k).n.filter(n=>U.has(n)).length;
  for(const[key,TL]of[...tops].sort((a,b)=>b[1].length-a[1].length)){const mine=new Set();
   for(const t of TL){let f=[...U];const nb=f.filter(k=>GK.get(k).n.some(n=>mine.has(n)));if(nb.length)f=nb;
    f.sort((a,b)=>{const sc=k=>{const c=GK.get(k),o=mine.size?c.n.filter(n=>mine.has(n)).length*2.2:0;return un(k)-o+c.x*.02+c.y*.03};return sc(a)-sc(b)});
    const k=f[0];U.delete(k);mine.add(k);t.c=GK.get(k)}
   reg.tops.push({key,name:key.split("|")[2],tiles:TL})}
  regs.push(reg)}
 M={tiles:tiles.filter(t=>t.c),at:new Map(),regs};M.tiles.forEach(t=>{[t.x,t.y]=px(t.c.q,t.c.r);M.at.set(t.c.k,t)});
 /* kenar boşlukları: aynı konu 0.5, komşu konu 1.3, ders sınırı 3 */
 M.coast=new Path2D();
 for(const t of M.tiles){const ins=DIR.map(([a,b])=>{const n=M.at.get(K(t.c.q+a,t.c.r+b));return!n?1:n.ders!==t.ders?3:n.key!==t.key?1.5:.55});
  const ed=ins.map((d,i)=>{const a=Math.PI/3*i;return[Math.cos(a),Math.sin(a),HR*S3/2-d]});
  t.pts=ed.map((e,i)=>{const f=ed[(i+1)%6],D=e[0]*f[1]-f[0]*e[1];return[t.x+(e[2]*f[1]-f[2]*e[1])/D,t.y+(e[0]*f[2]-f[0]*e[2])/D]});
  t.p=new Path2D();t.pts.forEach((p,i)=>i?t.p.lineTo(...p):t.p.moveTo(...p));t.p.closePath();
}
 const E=new Map(),V=(x,y)=>Math.round(x*10)+","+Math.round(y*10);for(const t of M.tiles)for(let i=0;i<6;i++){const[a,b]=DIR[i];if(M.at.has(K(t.c.q+a,t.c.r+b)))continue;const c=j=>{const w=Math.PI/3*i+j*Math.PI/6;return[t.x+HR*Math.cos(w),t.y+HR*Math.sin(w)]},p=c(-1),q=c(1);E.set(V(...p),[p,q])}
 while(E.size){let[k,[p,q]]=E.entries().next().value;M.coast.moveTo(...p);for(;;){E.delete(k);k=V(...q);const n=E.get(k);if(!n)break;M.coast.lineTo(...q);q=n[1]}M.coast.closePath()}
}

/* ---------- çizim ---------- */
const cv=$("#map"),cx=cv.getContext("2d");let W=0,H=0,DPR=1,HL=null,SEL=null,visible=true,dirty=true,dimv=0,hlPrev=null;
const cam={x:0,y:0,k:1,sx:0,sy:0};let camA=null,fx=[];
const FT='-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter Display",Inter,sans-serif';
function size(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);cv.width=W*DPR;cv.height=H*DPR;dirty=true}
const lift=t=>{if(!t.on)return 0;const f=fx.find(f=>f.t===t);return f?f.v:1};
const LC=new Map();
function halo(s,x,y,font,fill,sp=0){const key=s+font+fill+DPR;let c=LC.get(key);
 if(!c){cx.font=font;const f=+font.match(/([\d.]+)px/)[1],w=Math.ceil(cx.measureText(s).width+s.length*sp+28),h=Math.ceil(f*1.3+28);c=document.createElement("canvas");c.width=w*DPR;c.height=h*DPR;c.w=w;c.h=h;const g=c.getContext("2d");g.scale(DPR,DPR);g.font=font;if("letterSpacing"in g)g.letterSpacing=sp+"px";g.textAlign="center";g.textBaseline="middle";g.fillStyle=fill;g.shadowColor="rgba(0,0,0,.95)";for(const b of[9,9,3]){g.shadowBlur=b*DPR;g.fillText(s,w/2+sp/2,h/2)}if(LC.size>300)LC.clear();LC.set(key,c)}
 cx.drawImage(c,Math.round((x-c.w/2)*DPR)/DPR,Math.round((y-c.h/2)*DPR)/DPR,c.w,c.h)}
let LBL="auto",labA=1;
const cellAt=(x,y)=>{const r=y/(HR*1.5),q=x/(HR*S3)-r/2;let a=Math.round(q),b=Math.round(r),c=Math.round(-q-r);const da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c+q+r);if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;return M.at.get(K(a,b))};
function draw(now){
 cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=1;cx.fillStyle="#000";cx.fillRect(0,0,W,H);
 const k=cam.k;cx.translate(cam.sx,cam.sy);cx.scale(k,k);cx.translate(-cam.x,-cam.y);
 /* eş derinlik çizgileri */
 cx.lineJoin="round";[[92,"#0E0F11"],[70,"#141518"],[50,"#1B1D20"],[33,"#24262A"],[18,"#2F3237"]].forEach(([d,c])=>{cx.lineWidth=2*d;cx.strokeStyle=c;cx.stroke(M.coast);cx.lineWidth=2*d-2.4/k;cx.strokeStyle="#000";cx.stroke(M.coast)});
 cx.fillStyle="#000";cx.fill(M.coast);
 const al=t=>HL&&!HL.has(t.id)?1-dimv*DIM:1;
 for(const t of M.tiles){const c=COL[t.ders],l=lift(t);if(l===1)continue;cx.globalAlpha=al(t);cx.fillStyle=mix(c,.2,4);cx.fill(t.p);cx.lineWidth=1.3;cx.strokeStyle=mix(c,HL&&HL.has(t.id)?.78:.5);cx.stroke(t.p)}
 const up=M.tiles.filter(t=>t.on).sort((a,b)=>a.y-b.y);
 for(const t of up){const l=lift(t),c=COL[t.ders],h=5.5*l;cx.globalAlpha=al(t)*Math.min(1,l*1.4);
  cx.save();cx.translate(0,2.2);cx.fillStyle=mix(c,.42);cx.fill(t.p);cx.translate(0,-h*.5);cx.fill(t.p);cx.translate(0,-h*.5);cx.fillStyle="#000";cx.globalAlpha*=1;cx.fill(t.p);cx.fillStyle=c;cx.fill(t.p);cx.restore();t.dy=2.2-h}
 cx.globalAlpha=1;
 for(const f of fx)if(f.ring<1){cx.globalAlpha=1-f.ring;cx.strokeStyle="#fff";cx.lineWidth=2.5/k*(1-f.ring)+.5;cx.beginPath();const R=HR*(1+f.ring*2.2);for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;cx[i?"lineTo":"moveTo"](f.t.x+R*Math.cos(a),f.t.y+R*Math.sin(a))}cx.closePath();cx.stroke()}
 cx.globalAlpha=1;
 if(SEL){cx.save();cx.translate(0,SEL.on?SEL.dy||0:0);cx.lineWidth=3/k+.6;cx.strokeStyle="#fff";cx.stroke(SEL.p);cx.restore()}
 /* yazılar: uzaktan ders, yaklaşınca konu, en yakında soru */
 cx.setTransform(DPR,0,0,DPR,0,0);cx.textAlign="center";cx.textBaseline="middle";
 const P=(x,y)=>[cam.sx+(x-cam.x)*k,cam.sy+(y-cam.y)*k],s=HR*k,box=[];const hit=b=>box.some(a=>b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1]);
 const act=g=>!HL||g.some(t=>HL.has(t.id)),sh=g=>HL?g.filter(t=>HL.has(t.id)):g;if(!labA)return;cx.globalAlpha=labA;
 if(s>=44&&LBL!=="none")for(const t of M.tiles){const[x,y]=P(t.x,t.y+(t.on?t.dy||0:0));if(x<-60||y<-60||x>W+60||y>H+60||(HL&&!HL.has(t.id)))continue;cx.fillStyle=t.on?"rgba(0,0,0,.86)":mix(COL[t.ders],.8,60);cx.font=`700 ${Math.min(24,s*.42)}px ${FT}`;cx.fillText(t.m.soruNo,x,y-(t.m.hk&&s>=52?s*.1:0));if(t.m.hk&&s>=52){cx.font=`600 ${Math.max(12,Math.min(14,s*.26))}px ${FT}`;cx.globalAlpha=.8*labA;cx.fillText(t.m.hk,x,y+s*.36);cx.globalAlpha=labA}}
 if(LBL==="none"){cx.globalAlpha=1;return}
 if(s>=(LBL==="top"?23:33)&&LBL!=="reg")for(const g of M.regs)for(const T of [...g.tops].sort((a,b)=>b.tiles.length-a.tiles.length)){if(!act(T.tiles))continue;const near=s>=44,y0=Math.min(...T.tiles.map(t=>t.y));let X=T.tiles.reduce((a,t)=>a+t.x,0)/T.tiles.length,Y=T.tiles.reduce((a,t)=>a+t.y,0)/T.tiles.length;
   if(near){const tp=T.tiles.filter(t=>t.y===y0);X=tp.reduce((a,t)=>a+t.x,0)/tp.length;Y=y0-HR*.97}
   const[x,y]=P(X,Y);if(x<-90||y<-40||x>W+90||y>H+40)continue;const w=T.name.split(" "),ls=!near&&w.length>1?[w.slice(0,Math.ceil(w.length/2)).join(" "),w.slice(Math.ceil(w.length/2)).join(" ")]:[T.name];
   cx.font=`600 14px ${FT}`;const wd=Math.max(...ls.map(l=>cx.measureText(l).width))+8,b=[x-wd/2,y-8*ls.length,x+wd/2,y+8*ls.length];if(hit(b))continue;box.push(b);if(near){cx.fillStyle="rgba(0,0,0,.78)";cx.beginPath();cx.roundRect?cx.roundRect(b[0]-4,y-11,wd+8,22,11):cx.rect(b[0]-4,y-11,wd+8,22);cx.fill()}ls.forEach((l,i)=>halo(l,x,y+(i-(ls.length-1)/2)*16,`600 14px ${FT}`,"#fff"))}
 else for(const g of M.regs){if(!act(g.tiles))continue;const vis=sh(g.tiles),N=g.tiles.length,on=vis.filter(t=>t.on).length,xs=g.tiles.map(t=>t.x),ys=g.tiles.map(t=>t.y),mx=xs.reduce((a,b)=>a+b)/N,my=ys.reduce((a,b)=>a+b)/N,f=Math.max(11.5,Math.min(20,Math.sqrt(N)*s*.2)),sub=LBL==="plus"?"+"+vis.length:!HL&&on===vis.length?"tamam":on+"/"+vis.length,nm=up2(g.ders==="Din Kültürü"?"Din":g.ders);
   cx.font=`700 ${f}px ${FT}`;const w=cx.measureText(nm).width+nm.length*f*.09+8,hh=f+18,x0=Math.min(...xs)-HR,x1=Math.max(...xs)+HR,y0=Math.min(...ys)-HR,y1=Math.max(...ys)+HR,big=N>6;
   const C=big?[[mx,my],[mx,my+22/k],[mx,my-22/k],[mx,my+44/k],[mx,y1+hh/2/k],[mx,y0-hh/2/k]]:[[x1+w/2/k,my],[x0-w/2/k,my],[mx,y1+hh/2/k],[mx,y0-hh/2/k],[mx,my],[mx,my+20/k]];let best=null;
   C.forEach(([X,Y],i)=>{const[a,b]=P(X,Y),B=[a-w/2,b-hh/2,a+w/2,b+hh/2];let q=i*.4;for(const o of[-.45,-.2,0,.2,.45])for(const v of[-.3,.3]){const t=cellAt(X+o*w/k,Y+v*hh/k);if(t&&t.ders!==g.ders)q+=big?.35:1}if(hit(B))q+=100;if(B[0]<slot.x+4||B[2]>slot.x+slot.w-2||B[1]<slot.y-30||B[3]>slot.y+slot.h+30)q+=40;if(!best||q<best.q)best={q,B,a,b}});
   if(!best||best.q>(big?99:s<20?4:7))continue;box.push(best.B);halo(nm,best.a,best.b-8,`700 ${f}px ${FT}`,"#fff",f*.09);halo(sub,best.a,best.b+f*.5+3,`600 13px ${FT}`,"rgba(255,255,255,.9)")}
 cx.globalAlpha=1}
const up2=s=>up(s);
function loop(now){
 if(camA){const p=Math.min(1,(now-camA.t)/camA.d),e=1-Math.pow(1-p,3.2);for(const a of["x","y","sx","sy"])cam[a]=camA.a[a]+(camA.b[a]-camA.a[a])*e;cam.k=camA.a.k*Math.pow(camA.b.k/camA.a.k,e);if(p>=1)camA=null;dirty=true}
 const la=camA&&now-camA.t<camA.d*.62?0:1;if(la<labA){labA=Math.max(0,labA-.2);dirty=true}else if(la>labA){labA=Math.min(1,labA+.12);dirty=true}
 if(HL&&dimv<1){dimv=Math.min(1,dimv+(RM.matches?1:.09));dirty=true}
 if(fx.length){for(const f of fx){const p=(now-f.t0)/1;const u=Math.min(1,p/420);f.v=u<1?1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2):1;f.ring=Math.min(1,p/700)}fx=fx.filter(f=>f.ring<1);dirty=true}
 if(vel&&!drag){cam.x-=vel[0]/cam.k;cam.y-=vel[1]/cam.k;vel=[vel[0]*.93,vel[1]*.93];if(Math.hypot(...vel)<.2)vel=null;bound();dirty=true}
 if(dirty&&visible){dirty=false;draw(now)}requestAnimationFrame(loop)}
let vel=null,drag=null,slot={x:0,y:0,w:0,h:0};
function bound(){const xs=M.tiles.map(t=>t.x),ys=M.tiles.map(t=>t.y);if(!xs.length)return;cam.x=Math.max(Math.min(...xs),Math.min(Math.max(...xs),cam.x));cam.y=Math.max(Math.min(...ys),Math.min(Math.max(...ys),cam.y))}
function fly(list,{pad=36,max=1.5,min=0,now=false,d=560}={}){if(!list||!list.length)list=M.tiles;if(!list.length)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;list.forEach(t=>{x0=Math.min(x0,t.x-HR);x1=Math.max(x1,t.x+HR);y0=Math.min(y0,t.y-HR);y1=Math.max(y1,t.y+HR)});
 const k=Math.max(min,.1,Math.min(max,(slot.w-pad*2)/(x1-x0),(slot.h-pad*2)/(y1-y0))),b={x:(x0+x1)/2,y:(y0+y1)/2,k,sx:slot.x+slot.w/2,sy:slot.y+slot.h/2};vel=null;
 if(now||RM.matches){Object.assign(cam,b);camA=null}else camA={a:{...cam},b,t:performance.now(),d};dirty=true}
let DIM=.8;function light(ids,d=.8){HL=ids;DIM=d;dimv=RM.matches?1:.2;dirty=true}
function pick(X,Y){const x=(X-cam.sx)/cam.k+cam.x,y=(Y-cam.sy)/cam.k+cam.y;let b=null,bd=HR*1.05;for(const t of M.tiles){const d=Math.hypot(t.x-x,t.y+(t.on?t.dy||0:0)-y);if(d<bd){bd=d;b=t}}return b}
function zoom(f,X=slot.x+slot.w/2,Y=slot.y+slot.h/2){const k=Math.max(.35,Math.min(3.2,cam.k*f)),wx=(X-cam.sx)/cam.k+cam.x,wy=(Y-cam.sy)/cam.k+cam.y;camA=null;cam.x=wx-(X-cam.sx)/k;cam.y=wy-(Y-cam.sy)/k;cam.k=k;bound();dirty=true}
/* dokunma: kaydır, iki parmakla yakınlaş, dokun */
const pt=new Map();let t0=0,mv=0,pd=0;
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);vel=null;camA=null;drag=[0,0];if(pt.size===1){t0=e.timeStamp;mv=0}else mv=99;pd=0});
cv.addEventListener("pointermove",e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];
 if(pt.size===1){const dx=n[0]-o[0],dy=n[1]-o[1];mv+=Math.hypot(dx,dy);if(mv>7){cam.x-=dx/cam.k;cam.y-=dy/cam.k;drag=[dx*.6+drag[0]*.4,dy*.6+drag[1]*.4];bound();dirty=true}}
 pt.set(e.pointerId,n);if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(d/pd,(a[0]+b[0])/2,(a[1]+b[1])/2);pd=d}});
const pu=e=>{if(!pt.delete(e.pointerId))return;pd=0;if(pt.size)return;const v=drag;drag=null;if(e.type==="pointerup"&&mv<=7&&e.timeStamp-t0<500){const t=pick(e.clientX,e.clientY);t?openTile(t):closeInsp()}else if(v&&mv>7&&!RM.matches&&Math.hypot(...v)>2)vel=v};
cv.addEventListener("pointerup",pu);cv.addEventListener("pointercancel",pu);
cv.addEventListener("wheel",e=>{e.preventDefault();e.ctrlKey||Math.abs(e.deltaY)>40?zoom(Math.exp(-e.deltaY*.0022),e.clientX,e.clientY):(cam.x+=e.deltaX/cam.k,cam.y+=e.deltaY/cam.k,bound(),dirty=true)},{passive:false});
