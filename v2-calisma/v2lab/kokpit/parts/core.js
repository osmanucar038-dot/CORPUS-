"use strict";
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SOS=["Tarih","Coğrafya","Felsefe","Din Kültürü","Sosyal"],DERS=["Türkçe","Sosyal","Matematik","Geometri","Fizik","Kimya","Biyoloji"];
const grp=d=>SOS.includes(d)?"Sosyal":d==="Paragraf"?"Türkçe":d;
const VAR={"Türkçe":"tur","Sosyal":"sos","Matematik":"mat","Geometri":"geo","Fizik":"fiz","Kimya":"kim","Biyoloji":"biy"};
const K=d=>`var(--${VAR[grp(d)]||"ink2"})`;
const HK=[["K","Bilmi­yordum"],["Y","Yanlış yöntem"],["İ","İşlem hatası"],["O","Yanlış okuma"],["Z","Süre yetmedi"]];
const DUR=["Bilmiyorum","Çalışıyorum","Eksik var","Biliyorum","Çalışmıyorum"],DFI=[1,3,7,21];
const AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"],GUN=["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const ut=d=>Date.parse(d+"T00:00:00Z"),iso=t=>new Date(t).toISOString().slice(0,10),addD=(d,n)=>iso(ut(d)+n*864e5),fark=(a,b)=>Math.round((ut(b)-ut(a))/864e5);
const wd=d=>(new Date(ut(d)).getUTCDay()+6)%7,wk=d=>addD(d,-wd(d));
const td=(d,y)=>{if(!d)return"Tarihsiz";const[Y,m,g]=d.split("-");return`${+g} ${y?AY[m-1]:AY[m-1].slice(0,3)}`};
const N=(x,s=2)=>x.toFixed(s).replace(".",",").replace("-","−"),sa=m=>{const h=Math.floor(m/60),d=m%60;return(h?h+" sa":"")+(d||!h?(h?" ":"")+d+" dk":"")};
const bin=n=>String(n).replace(/\B(?=(\d{3})+$)/g,".");
const net=e=>e.scores.reduce((a,s)=>a+s.d-s.y/4,0),top_=(e,k)=>e.scores.reduce((a,s)=>a+s[k],0);
const netD=(e,g)=>{const L=e.scores.filter(s=>grp(s.ders)===g);return L.length?L.reduce((a,s)=>a+s.d-s.y/4,0):null},soruD=(e,g)=>e.scores.filter(s=>grp(s.ders)===g).reduce((a,s)=>a+s.soru,0);
const sum=(L,f)=>L.reduce((a,x)=>a+f(x),0);
const tur=k=>DB.exams.filter(e=>e.kind===k).sort((a,b)=>(a.date||"").localeCompare(b.date||"")||(a.no||0)-(b.no||0));
const ex=id=>DB.exams.find(e=>e.id===id);
const ad=e=>e.kind==="BRANS"?DB.config.series.find(s=>s.id===e.series).label+" "+e.no:e.name;
const plan=()=>DB.plan.find(p=>p.date===TODAY)||{blocks:[]};
const dkOf=b=>{const m=/\(([\d.,]+)\s*(sa|dk)/.exec(b.is||"");return m?Math.round(parseFloat(m[1].replace(",","."))*(m[2]==="sa"?60:1)):40};
const adet=s=>{/* "Branş (2 Bio + 1 Kim)" -> ders payları */const M={Bio:"Biyoloji",Biy:"Biyoloji",Kim:"Kimya",Fiz:"Fizik",Mat:"Matematik",Geo:"Geometri"};const r=[...s.matchAll(/(\d+)\s*(Bio|Biy|Kim|Fiz|Mat|Geo)/g)].map(m=>[M[m[2]],+m[1]]);if(r.length)return r;const d=DERS.find(d=>s.includes(d))||(/Paragraf/.test(s)?"Türkçe":"Türkçe");return[[d,1]]};

/* simgeler: aynı çizgi dili */
const IC={bugun:'<path d="M4 15v4M8 15v4M16 15v4M20 15v4M12 5v14"/><path d="m9.5 4 2.5 3 2.5-3z" fill="currentColor"/>',denemeler:'<path d="M3 13h18M5 13V6M9 13V4M13 13v6M17 13V8M21 13v4"/>',konular:'<path d="M4 6h16M4 11h11M4 16h7M4 21h3"/>',fetih:'<path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4z"/><path d="M12 8.4 15.2 10.2v3.6L12 15.6l-3.2-1.8v-3.6z" fill="currentColor"/>',ajanda:'<path d="M5 20v-5M5 11v-1M10 20V9M15 20v-8M15 8V7M20 20V4"/>',defter:'<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M3.5 7H6M3.5 12H6M3.5 17H6M10 9h5M10 13h3"/>',
arti:'<path d="M12 5v14M5 12h14"/>',kapat:'<path d="m6 6 12 12M18 6 6 18"/>',sag:'<path d="m9 5 7 7-7 7"/>',sol:'<path d="m15 5-7 7 7 7"/>',eksi:'<path d="M5 12h14"/>',sigdir:'<path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5"/>',geri:'<path d="M9 7H15a5 5 0 0 1 0 10H8M9 7l3.5-3.5M9 7l3.5 3.5"/>',sil:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',kalem:'<path d="m4 20 1-4L16 5l3 3L8 19z"/>',onay:'<path d="m5 12.5 4.5 4.5L19 7"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const dl=(x,s=2)=>x==null?"":`<span class="dl ${x>0?"up":""}" aria-label="${x>0?"artış":x<0?"düşüş":"aynı"} ${N(Math.abs(x),s)}">${x?`<svg viewBox="0 0 9 8"><path d="${x>0?"M4.5 0 9 8H0z":"M4.5 8 0 0h9z"}"/></svg>`:""}${x?N(Math.abs(x),s):"aynı"}</span>`;
const durIc=s=>{const i=DUR.indexOf(s),r=6.2;if(i<0)return'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2.6"/></svg>';if(i===4)return'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m3.8 12.2 8.4-8.4" stroke="currentColor" stroke-width="1.6"/></svg>';
  const f=["","M8 8V1.8A6.2 6.2 0 0 1 8 14.2z","M8 8V1.8A6.2 6.2 0 1 1 1.8 8z",""][i];return`<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="${r}" fill="${i===3?"currentColor":"none"}" stroke="currentColor" stroke-width="1.6"/><path d="${f}" fill="currentColor"/></svg>`};
const dur=s=>`<span class="dur">${durIc(s)}${s||"Durum yok"}</span>`;

/* ölçülü çizim: genişlik belli olunca doldurulur */
let Z=[];const cz=(h,fn,o="")=>{Z.push(fn);return`<svg class="cz" data-z="${Z.length-1}" height="${h}" ${o}></svg>`};
const zdraw=s=>{const w=Math.floor(s.getBoundingClientRect().width);if(!w||s._w===w)return;s._w=w;s.setAttribute("viewBox",`0 0 ${w} ${s.getAttribute("height")}`);s.innerHTML=Z[+s.dataset.z](w)};
const drawAll=()=>$$("svg.cz").forEach(zdraw);
const r1=x=>Math.round(x*10)/10;

/* ÇİZGİ: her çizgi bir soru. Doğru yukarı, boş nokta, yanlış aşağı. */
function duzen(e,w){const G=w>520?12:w>300?6:4,g=w>520?4:2,s=e.scores;let gap=0;s.forEach((x,i)=>{if(i)gap+=grp(x.ders)===grp(s[i-1].ders)?g:G});const u=(w-gap)/sum(s,x=>x.soru);let x=0;return s.map((p,i)=>{if(i)x+=grp(p.ders)===grp(s[i-1].ders)?g:G;const o={p,x,u,w:u*p.soru};x+=o.w;return o})}
function serit(e,{up=24,dn=11,sel=null}={}){return w=>{const L=duzen(e,w),tw=Math.max(1.5,Math.min(4,L[0].u*.52));return L.map((o,i)=>{const{p,x,u}=o,k=K(p.ders),base=up;let a="",b="",c="",n=0;
  for(let j=0;j<p.d;j++,n++)a+=`M${r1(x+(n+.5)*u)} ${base}V0`;for(let j=0;j<p.b;j++,n++)b+=`M${r1(x+(n+.5)*u)} ${base}v-3`;for(let j=0;j<p.y;j++,n++)c+=`M${r1(x+(n+.5)*u)} ${base+3}v${dn-3}`;
  const dim=sel&&sel!==grp(p.ders);return`<g class="tk" style="--i:${i};transform-origin:0 ${base}px" stroke-width="${r1(tw)}" fill="none" opacity="${dim?.2:1}"><path d="${a}" stroke="${k}"/><path d="${b}" stroke="var(--ink3)"/><path d="${c}" stroke="${k}"/></g>`}).join("")}}
const seritAria=e=>`role="img" aria-label="${esc(e.kind==="BRANS"?ad(e):e.kind+" "+e.name)}: ${top_(e,"d")} doğru, ${top_(e,"y")} yanlış, ${top_(e,"b")} boş"`;
/* yatay ölçek: n çizgi, on tanesi dolu */
const cizgi=(n,on,k,{h=14,u=5,k2="var(--s3)"}={})=>w=>{const s=Math.min(u,w/n),t=Math.max(1.2,Math.min(3,s*.55));let a="",b="";for(let i=0;i<n;i++){const p=`M${r1((i+.5)*s)} 0V${h}`;i<on?a+=p:b+=p}return`<path d="${b}" stroke="${k2}" stroke-width="${r1(t)}"/><path d="${a}" stroke="${k}" stroke-width="${r1(t)}"/>`};

/* durum */
const S={v:"bugun",id:"",tk:"TYT",sel:null,ti:null,br:{},q:null,ned:null,kt:"TYT",kd:null,kk:null,open:false,fs:"HEPSI",hx:null,fk:null,am:"soru",ad:"2026-12-23",ao:0,df:null,dfn:0,pen:{},t:{run:true,el:0,at:0},test:{d:0,y:0,b:0},skip:[]};
S.t.at=Date.now()-17*60e3-12e3;
const gecen=()=>S.t.el+(S.t.run?(Date.now()-S.t.at)/1000:0);
const setEl=s=>{S.t.el=Math.max(0,s);S.t.at=Date.now()};
const simdi=()=>{const o=plan().blocks.filter(b=>!b.done);return o.find(b=>!S.skip.includes(b.id))||o[0]};
const defterK=()=>DB.defter.filter(q=>!q.done&&q.next<=TODAY).sort((a,b)=>a.next.localeCompare(b.next));
const kodsuz=()=>{const L=[];DB.exams.filter(e=>e.kind!=="BRANS"&&e.date>=DB.config.fetihStart).forEach(e=>e.mistakes.forEach((m,i)=>{if(!m.hk)L.push([e,i])}));return L.sort((a,b)=>b[0].date.localeCompare(a[0].date))};

let undo=null,tT;
function yap(msg,fn){const snap=structuredClone({e:DB.exams,l:DB.log,p:DB.plan,d:DB.defter,c:DB.config}),st={hx:S.hx,q:S.q,df:S.df,kk:S.kk,t:{...S.t},skip:[...S.skip],el:gecen()};fn();undo=()=>{Object.assign(DB,{exams:snap.e,log:snap.l,plan:snap.p,defter:snap.d,config:snap.c});Object.assign(S,{hx:st.hx,q:st.q,df:st.df,kk:st.kk,skip:st.skip});S.t={run:st.t.run,el:st.el,at:Date.now()}};toast(msg,true);render()}
function toast(msg,u){const t=$("#toast");t.innerHTML=`<span>${esc(msg)}</span>${u?'<button data-a="undo">Geri al</button>':'<i style="width:8px"></i>'}`;t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>{t.classList.remove("on");undo=null},6000)}

const NAV=[["bugun","Bugün"],["denemeler","Denemeler"],["konular","Konular"],["fetih","Fetih"],["ajanda","Ajanda"],["defter","Defter"]];
const V={};let sonV="";
const L=()=>innerWidth>=1000&&innerWidth>innerHeight;
function render(){
  document.body.classList.toggle("L",L());
  const cur=S.v==="deneme"?"denemeler":S.v,b=defterK().length;
  $("#nav").innerHTML=`<div class="yks"><b>${fark(TODAY,YKS)}</b><span>gün kaldı</span></div>`+NAV.map(([k,l])=>`<button data-go="${k}" ${cur===k?'aria-current="page"':""}>${ic(k)}${l}${k==="defter"&&b?`<i>${b}</i>`:""}</button>`).join("")+`<button class="add" data-a="ekle" aria-label="Ekle">${ic("arti")}</button>`;
  const m=$("#main"),yer={},key=S.v+"/"+S.id,yeni=key!==sonV,ae=document.activeElement,fk=ae&&m.contains(ae)?ae.dataset.a&&[ae.dataset.a,ae.dataset.i]:null;
  if(!yeni)$$("[data-p]",m).forEach(p=>yer[p.dataset.p]=[p.scrollTop,p.scrollLeft]);
  const acik=!yeni&&$(".kun.open",m);
  m.classList.remove("enter");document.body.dataset.v=S.v;Z=[];m.innerHTML=V[S.v]();sonV=key;drawAll();
  $$("[data-p]",m).forEach(p=>{const y=yer[p.dataset.p];if(y){p.scrollTop=y[0];p.scrollLeft=y[1]}});
  if(!acik)$(".kun.open",m)?.classList.add("in");
  if(fk){const el=$$(`[data-a="${fk[0]}"]`,m).find(x=>x.dataset.i===fk[1]);el?.focus({preventScroll:true})}
  if(yeni){m.classList.add("enter");clearTimeout(m._t);m._t=setTimeout(()=>m.classList.remove("enter"),900)}
  document.body.classList.toggle("tt",!L()&&!!$(".kun.open",m));V[S.v].son?.(yeni)}
const go=(v,id="")=>{location.hash=v+(id?"/"+encodeURIComponent(id):"")};
function route(){const[v,id]=location.hash.slice(1).split("/");S.v=V[v]?v:"bugun";S.id=decodeURIComponent(id||"");S.open=false;if(S.v==="deneme"&&!ex(S.id)){S.v="denemeler";S.id=""}render()}
const A={};
const sg=(a,L,v)=>`<div class="sg" role="group">${L.map(([k,l])=>`<button data-a="${a}" data-i="${k}" aria-pressed="${k===v}"><span>${l}</span></button>`).join("")}</div>`;
const hd=(t,r="",c="")=>`<header class="hd ${c}"><h1>${t}</h1><div style="display:flex;gap:10px;align-items:center">${r}<button class="icb add" data-a="ekle" aria-label="Ekle">${ic("arti")}</button></div></header>`;
const kap=`<button class="icb kap" data-a="kapat" aria-label="Kapat">${ic("kapat")}</button>`;
const stp=(id,l,v)=>`<div class="stp"><button data-a="stp" data-i="${id}-" aria-label="${l} azalt">−</button><b>${v}<small>${l}</small></b><button data-a="stp" data-i="${id}+" aria-label="${l} artır">+</button></div>`;
function kagit(ders,konu,no,x=""){const q=SORU[konu]||(grp(ders)==="Fizik"?SORU._F:["Türkçe","Sosyal"].includes(grp(ders))?SORU._T:SORU._S),uz=q[1].some(s=>s.length>12);
  return`<div class="pap"><div><span class="no">${no||1}.</span>${q[2]||""}${q[0]}</div><ol class="${uz?"v":""}">${q[1].map((s,i)=>`<li><b>${"ABCDE"[i]})</b>${s}</li>`).join("")}</ol>${x}</div>`}
const kodT=(a,v)=>`<div class="kod">${HK.map(([k,l])=>`<button data-a="${a}" data-i="${k}" aria-pressed="${v===k}"><b>${k}</b>${l}</button>`).join("")}</div>`;
