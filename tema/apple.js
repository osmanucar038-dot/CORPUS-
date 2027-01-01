/* ---------- KOKPİT 2: Bugün ekranı (data-skin="apple") ----------
   vPanel'in çıktısını yeniden dizer. Tanımadığı kartları silmez, yan sütuna taşır. */
const k2On=()=>document.documentElement.dataset.skin==="apple";
const K2C=[[/geometri/i,"var(--k-geo,#c49bff)"],[/fetih/i,"var(--k-fet,#00dac3)"],[/defter/i,"var(--k-def,#97a1ff)"],[/bran.*bio|biyoloji/i,"var(--k-bio,#30d158)"],[/mat|problem/i,"var(--k-mat,#5cb8ff)"],[/fizik/i,"var(--k-fiz,#ff6b8b)"],[/kimya/i,"var(--k-kim,#ff9f45)"],[/türkçe|paragraf|dil/i,"var(--k-tur,#ffd93d)"],[/coğrafya|sosyal/i,"var(--k-sos,#d9a679)"]];
const k2c=d=>ib()?ibRenk(d)||"var(--k-gri,#a3b0c4)":(K2C.find(([r])=>r.test(d))||[0,"var(--k-gri,#a3b0c4)"])[1];
const k2split=t=>{const x=/^(.*?)\s*\(([^()]*\b(?:sa|dk))\)\s*$/.exec(t||"");return x?[x[1],x[2]]:[t||"",""]};
function k2spark(v){if(v.length<2)return"";const lo=Math.min(...v),hi=Math.max(...v),X=i=>4+i*92/(v.length-1),Y=n=>40-(n-lo)/((hi-lo)||1)*34;
  return `<svg viewBox="0 0 100 46" aria-hidden="true"><polyline points="${v.map((n,i)=>X(i)+","+Y(n)).join(" ")}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(v.length-1)}" cy="${Y(v.at(-1))}" r="4.5" fill="var(--acc)"/></svg>`}
function k2net(h,t,L){const v=L.map(exNet),a=v.at(-1),b=v.at(-2);return `<a class="k2n" href="#${h}"><div><span>${t}${L.length?" · "+esc(L.at(-1).name):""}</span><b>${L.length?f2(a):"—"}</b>${delta(a,b)}</div>${k2spark(v)}</a>`}
function k2Panel(m){
  const p=planOf(todayS()),B=p?.blocks||[],open=B.filter(b=>!b.done),done=B.filter(b=>b.done);
  let n=S.nowPick&&(!S.nowPick.bid||open.some(b=>b.id===S.nowPick.bid))?S.nowPick:null;
  if(!n&&open.length)n={ders:open[0].ders,is:open[0].is,bid:open[0].id};
  if(!n&&!B.length){const s=suggest()[0];if(s)n={ders:s[0],is:s[1]}}
  const fs=fhStats(fhList()),fp=fs.t?fs.d/fs.t:0,h=new Date().getHours();
  const [nis,nt]=k2split(n?.is);
  const row=b=>{const[i,t]=k2split(b.is);return `<label class="k2r${b.done?" ok":""}" style="--d:${k2c(b.ders)}"><input type="checkbox" data-pchk="${esc(b.id)}" ${b.done?"checked":""}><div><b>${esc(b.ders)}</b>${i&&!b.done?`<span>${esc(i)}</span>`:""}</div>${t&&!b.done?`<time>${esc(t)}</time>`:""}</label>`};
  const an=m.querySelector(".analiz");const drop=m.querySelectorAll(":scope>h1,:scope>.sub,:scope>.plan,:scope>.k3");drop.forEach(x=>x.remove());
  if(an)an.remove();const rest=[...m.children];
  m.innerHTML=`<div class="k2t"><h1>Bugün</h1><p>${esc(new Date().toLocaleDateString("tr-TR",{weekday:"long",day:"numeric",month:"long"}))}${sayac()?" · "+sayac():""}</p></div>${typeof ilkKart==="function"?ilkKart():""}
<div class="k2"><div>
<section class="k2now" style="--c:${n?k2c(n.ders):"var(--k-bio,#30d158)"}"><div class="k">${n?"Şimdi"+(nt?" · "+esc(nt):""):"Bugünlük bu kadar"}</div><h2>${n?esc(n.ders):"Plan tamam"}</h2><p>${n?esc(nis):"Bütün dersler bitti."}</p>
<div class="k2act">${n?`${n.bid?`<button class="btn pri" data-pdone="${esc(n.bid)}">Bitti</button>`:""}${typeof krOku==="function"&&!solo.salt&&!krOku()?`<button class="btn${n.bid?"":" pri"}" data-kr-is="ders" data-ders="${esc(n.ders)}">Süre tut</button>`:""}<button class="btn" id="nowNext">Başka öner</button>`:`<button class="btn pri" id="planTm">Yarını planla</button>`}</div>
${B.length?`<div class="k2strip" role="img" aria-label="${B.length} dersten ${done.length} tanesi bitti">${B.map(b=>`<i class="${b.done?"on":""}${b.id===n?.bid?" cur":""}" style="--d:${k2c(b.ders)}"></i>`).join("")}</div><div class="k2cnt"><span>${done.length} bitti</span><span>${open.length} ders kaldı</span></div>`:""}</section>
<section class="card"><div class="k2h"><h3>Sıradakiler</h3>${n?`<button id="${B.length&&h<20?"planTd":"planTm"}">${B.length&&h<20?"Planı düzenle":"Yarını planla"}</button>`:""}</div>
${open.filter(b=>b.id!==n?.bid).map(row).join("")||`<p class="note">${B.length?"Kalan ders yok.":"Bugün için plan yok."}</p>`}
${done.length?`<details id="k2d" ${S.k2d?"open":""}><summary>Bitenler (${done.length})</summary>${done.map(row).join("")}</details>`:""}
${p?.ifthen?`<p class="k2if">${esc(p.ifthen)}</p>`:""}</section></div>
<div class="k2side"><section class="card">${ib()?ibYan():`${k2net("tyt","Son TYT",tytG())}${k2net("ayt","Son AYT",aytG())}
<a class="k2n" href="#fetih"><div><span>Fetih</span><b>${fs.t-fs.d}</b><em style="color:var(--mut);font-weight:400">test bekliyor</em></div><svg class="rg" viewBox="0 0 56 56" role="img" aria-label="${fs.t} yanlıştan ${fs.d} tanesi fethedildi"><circle cx="28" cy="28" r="23" fill="none" stroke="var(--bg3)" stroke-width="7"/>${fp?`<circle cx="28" cy="28" r="23" fill="none" stroke="var(--k-fet,#00dac3)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${144.5*fp} 145" transform="rotate(-90 28 28)"/>`:""}</svg></a>`}</section>${enerjiCard()}</div></div>`;
  const side=m.querySelector(".k2side");rest.forEach(x=>side.appendChild(x));
  if(an){an.querySelector(".enb")?.closest(".card")?.remove();m.appendChild(an)}
  const d=$("k2d");if(d)d.addEventListener("toggle",()=>{S.k2d=d.open});
}
function k2Undo(bid,ders){document.querySelector(".k2undo")?.remove();const e=document.createElement("div");e.className="k2undo";e.setAttribute("role","status");e.innerHTML=`<span>${esc(ders)} bitti</span><button type="button">Geri al</button>`;
  e.querySelector("button").onclick=()=>{e.remove();planToggle(bid,false)};document.body.appendChild(e);clearTimeout(k2Undo.t);k2Undo.t=setTimeout(()=>e.remove(),7000)}
const k2Mark=id=>{if(!k2On())return;const b=planOf(todayS())?.blocks.find(x=>x.id===id);if(b)k2Undo(id,b.ders)};
document.addEventListener("click",ev=>{const t=ev.target.closest("[data-pdone]");if(t)k2Mark(t.dataset.pdone)},true);
document.addEventListener("change",ev=>{const t=ev.target;if(!t.dataset?.pchk)return;if(t.checked)k2Mark(t.dataset.pchk);else document.querySelector(".k2undo")?.remove()},true);
/* Ders, enerji ve hata renkleri görünümden gelir; eski görünümlerde eski renk kalır */
{const V=(o,m)=>{for(const k in m)if(o[k])o[k]=`var(--k-${m[k]},${o[k]})`};
V(DCOL,{"Türkçe":"tur","Tarih":"sos","Coğrafya":"sos","Felsefe":"sos","Din Kültürü":"sos","Sosyal":"sos","Matematik":"mat","Problemler":"mat","Geometri":"geo","Fizik":"fiz","Kimya":"kim","Biyoloji":"bio"});
V(AJC,["mat","mat2","geo","fiz","fiz2","kim","kim2","bio","bio2","tur","sos"]);V(ENC,{1:"red",2:"kim",3:"tur",4:"bio",5:"mat"});V(HKC,{K:"geo",Y:"mat",İ:"kim",O:"tur",Z:"red"})}
/* Apple Koyu'ya tek seferlik geçiş. Sonra Görünüm'den seçilen neyse o kalır. */
let k2Gocen=false;
function k2Goc(){if(S.cfg.temaV===1)return;S.cfg.skin="apple";S.cfg.temaV=1;if(k2Gocen)return;k2Gocen=true;S.db.doc("meta/config").set({...S.cfg,updatedAt:new Date().toISOString()}).catch(()=>{})}
