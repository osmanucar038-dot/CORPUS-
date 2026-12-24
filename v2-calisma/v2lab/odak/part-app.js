/* ---------- yardımcılar ---------- */
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const C={"Matematik":"mat","Problem":"mat","Geometri":"geo","Fizik":"fiz","Kimya":"kim","Biyoloji":"bio","Türkçe":"tur","Paragraf":"tur","Tarih":"sos","Coğrafya":"sos","Felsefe":"sos","Din Kültürü":"sos","Sosyal":"sos","Defter":"def","Mola":"mola"};
const renk=d=>{if(C[d])return C[d];const l=d.toLocaleLowerCase("tr");for(const[k,v]of[["geo","geo"],["bio","bio"],["biyo","bio"],["mat","mat"],["fiz","fiz"],["kim","kim"],["türk","tur"],["paragraf","tur"]])if(l.includes(k))return v;return"mola"};
const dc=d=>`data-d style="--c:var(--${renk(d)})"`,dv=d=>`--c:var(--${renk(d)})`;
const AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"],GU=["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"],GK=["Paz","Pzt","Sal","Çar","Per","Cum","Cmt"];
const gd=ds=>new Date(ds+"T12:00:00"),fd=ds=>{const d=gd(ds);return d.getDate()+" "+AY[d.getMonth()]},fark=ds=>Math.round((gd(ds)-gd(BUGUN))/864e5);
const yakin=ds=>{const f=fark(ds);return f<=0?"bugün":f===1?"yarın":f<7?GU[gd(ds).getDay()]:fd(ds)};
const nf=n=>n.toLocaleString("tr-TR",{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
const sure=m=>m<60?m+" dk":Math.floor(m/60)+" sa"+(m%60?" "+m%60+" dk":"");
const saat=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,"0")+"."+String(d.getMinutes()).padStart(2,"0")};
const top=(a,f)=>a.reduce((x,y)=>x+(+f(y)||0),0);
const net=s=>s.d-s.y/4,enet=e=>top(e.scores,net);
const P={oynat:'<path d="M8 5.5v13l10.5-6.5z"/>',dur:'<path d="M8.5 6v12M15.5 6v12"/>',arti:'<path d="M12 5v14M5 12h14"/>',eksi:'<path d="M5 12h14"/>',x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',sol:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',sag:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',asagi:'<path d="M5.5 9.5L12 16l6.5-6.5"/>',ay:'<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>',tik:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',sigdir:'<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',kalem:'<path d="M4.5 19.5l1-4.2L16 4.8a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.7 18.5z"/>',
 bugun:'<path class="f" d="M5 12h14v4.5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M5 3.5v13a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-13M5 12h14"/>',
 denemeler:'<path class="f" d="M3.5 3.8h17v4.4h-17z"/><rect x="3.5" y="3.8" width="17" height="4.4" rx="1.4"/><rect x="3.5" y="9.8" width="10.5" height="4.4" rx="1.4"/><rect x="3.5" y="15.8" width="13.5" height="4.4" rx="1.4"/>',
 konular:'<path class="f" d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/>',
 fetih:'<path class="f" d="M12 2.5l4.2 2.4v4.8L12 12.1 7.8 9.7V4.9z"/><path d="M12 2.5l4.2 2.4v4.8L12 12.1 7.8 9.7V4.9zM7.8 9.7l4.2 2.4v4.8l-4.2 2.4-4.2-2.4v-4.8zM16.2 9.7l4.2 2.4v4.8l-4.2 2.4-4.2-2.4v-4.8z"/>',
 ajanda:'<path class="f" d="M10 4h4v16h-4z"/><rect x="3.6" y="10" width="4.2" height="10" rx="1.3"/><rect x="9.9" y="4" width="4.2" height="16" rx="1.3"/><rect x="16.2" y="13" width="4.2" height="7" rx="1.3"/>',
 defter:'<path class="f" d="M5 3.5h3.5v17H5z"/><rect x="4.5" y="3.5" width="15" height="17" rx="3"/><path d="M8.5 3.5v17M12 9.2l4 4M16 9.2l-4 4"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const hexS=(ok,c="")=>`<svg class="hx ${ok?"ok":""} ${c}" viewBox="0 0 28 31" aria-hidden="true"><path d="M14 1.5l12 7v14l-12 7-12-7v-14z"/></svg>`;
const sev=(st,)=>{const i=ST.indexOf(st),h=[0,.36,.7,1][i]??0;return `<svg class="sv" viewBox="0 0 34 34" aria-hidden="true"><defs><clipPath id="sv${i}"><rect x="0" y="${31-28*h}" width="34" height="34"/></clipPath></defs><circle cx="17" cy="17" r="14" fill="${i<0||i>3?"none":"var(--k)"}" stroke="${i<0||i>3?"#5b5b62":"var(--c)"}" stroke-width="1.8" ${i===4?'stroke-dasharray="4 4"':""}/>${h?`<circle cx="17" cy="17" r="14" fill="var(--c)" clip-path="url(#sv${i})"/>`:""}</svg>`};

/* ---------- durum ---------- */
const S={dt:"TYT",ks:"TYT",kd:"",fs:"hepsi",hafta:0,gun:BUGUN,sec:null,seans:null,yeni:null,ara:false,z:null};
let zemin;
const bilir=(e,m)=>DB.config.topics[(e.kind==="AYT"?"AYT":"TYT")+"|"+m.ders+"|"+m.grup]?.s;
const testli=m=>(m.testler||[]).length>0;
function yap(msg,fn,geri=true){const o=structuredClone({e:DB.exams,l:DB.log,p:DB.plan,d:DB.defter,c:DB.config});fn();ciz();
 bildir(msg,geri&&(()=>{DB.exams=o.e;DB.log=o.l;DB.plan=o.p;DB.defter=o.d;DB.config=o.c;S.yeni=null;S.ara=false;ciz()}))}
let bt;function bildir(m,geri){const b=$("#bil");b.innerHTML=`<span>${esc(m)}</span>${geri?"<button>Geri al</button>":""}`;b.classList.add("ac");if(geri)$("button",b).onclick=()=>{geri();b.classList.remove("ac")};clearTimeout(bt);bt=setTimeout(()=>b.classList.remove("ac"),geri?7000:2400)}
const planOf=ds=>DB.plan.find(p=>p.date===ds),logOf=ds=>DB.log.find(l=>l.date===ds);
const dkOf=b=>{const s=b.is.match(/([\d.,]+)\s*sa/),d=b.is.match(/(\d+)\s*dk/);return Math.round((s?parseFloat(s[1].replace(",","."))*60:0)+(d?+d[1]:0))||45};
const adOf=t=>{const m=t.match(/^([^(]+)\(([^)]+)\)/);return m?[m[1].trim(),m[2]]:[t,""]};
const iad=i=>(i.s&&!["Paragraf"].includes(i.d)?i.s+" ":"")+i.d;
const gsoru=l=>l.soruTop??top(l.items,i=>i.soru);

/* ---------- gezinme ---------- */
const NAV=[["bugun","Bugün"],["denemeler","Denemeler"],["konular","Konular"],["fetih","Fetih"],["ajanda","Ajanda"],["defter","Defter"]];
const yol=()=>location.hash.replace(/^#\/?/,"").split("/");
const git=h=>{location.hash="#/"+h};
let son="";
function ciz(){const[v0,id]=yol(),v=V[v0]?v0:"bugun";$$("#nav a").forEach(a=>a.dataset.v===v?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
 const M=$("#main"),key=v+"/"+(id||""),y=M.scrollTop;M.innerHTML=V[v](id);if(son===key){M.scrollTop=y;$$(".v",M).forEach(x=>x.style.animation="none")}else M.scrollTop=0;son=key;S["_"+v]?.();mini();S.yeni=null}
const V={};

/* ---------- BUGÜN ---------- */
const olcek=(dk,bas)=>{const st=dk>100?15:dk>45?10:5;let h="";for(let t=0;t<=dk;t+=dk>60?5:dk>25?2.5:1){const u=t%st===0&&t>0&&t<dk*.97;h+=`<i class="${u?"u":""}" style="bottom:${t/dk*100}%"></i>`;if(u)h+=`<span style="bottom:${t/dk*100}%">${t}</span>`}return `<div class="olc" aria-hidden="true">${h}</div>`};
function siradaki(){const p=planOf(BUGUN);if(!p)return null;const L=p.blocks.filter(b=>!b.done);return L.find(b=>b.id===S.sec)||L[0]||null}
V.bugun=()=>{const p=planOf(BUGUN)||{blocks:[]},b=siradaki(),lg=logOf(BUGUN),kalan=top(p.blocks.filter(x=>!x.done),dkOf),biten=lg?.min||0,due=DB.defter.filter(q=>!q.done&&q.next<=BUGUN).length;
 let kap;if(S.ara&&b)kap=`<section class="kap" ${dc("Mola")}>${olcek(10)}<h1 class="ad" data-sig>Mola</h1><div class="bi"><span><b>10 dk</b></span><span>Sonra ${esc(adOf(b.ders)[0])}</span></div><button class="sivi" data-a="mola">Molayı başlat ${ic("oynat")}</button></section>
<div class="yan"><button class="d" data-a="molasiz">Molasız devam et</button></div>`;
 else if(b){const[ad,ek]=adOf(b.ders),dk=dkOf(b);kap=`<section class="kap" ${dc(b.ders)}>${olcek(dk)}${biten?"":`<p class="niyet">${esc(p.ifthen)}</p>`}<h1 class="ad" data-sig>${ad.split(/\s*\/\s*/).map(esc).join("<br>")}${ek?`<small>${esc(ek)}</small>`:""}</h1><div class="bi"><span><b>${sure(dk)}</b></span><span>Bitiş ${saat(Date.now()+dk*6e4)}</span></div><button class="sivi" data-a="basla">Başla ${ic("oynat")}</button></section>
<div class="yan">${p.blocks.filter(x=>!x.done).length>1?'<button class="d" data-a="baska">Başka ders</button>':""}<button class="d" data-a="yaptim">Zaten yaptım</button></div>`}
 else kap=`<section class="kap" ${dc("Mola")}><div class="bitti"><h1 class="buyuk">Bugün<br>bitti.</h1><p class="k">${sure(biten)}, ${gsoru(lg||{items:[]})} soru.</p><p style="margin-top:22px;font-weight:600">Bugün nasıldı?</p><div class="enj">${[1,2,3,4,5].map(i=>`<button data-enj="${i}" aria-pressed="${lg?.enerji===i}">${i}</button>`).join("")}</div></div></section><div class="yan"><button class="d" data-a="planla" data-g="${BUGUN}">Ders ekle</button></div>`;
 const bugI=[...(lg?.items||[])];
 const bl=p.blocks.map(x=>{const[ad,ek]=adOf(x.ders),dk=dkOf(x);let it=null;if(x.done){const k=bugI.findIndex(i=>i._b?i._b===x.id:renk(i.d)===renk(x.ders));if(k>=0)it=bugI.splice(k,1)[0]}
  return `<button class="bl ${x.done?"ok":""} ${x===b&&!S.ara?"si":""} ${S.yeni===x.id?"yeni":""}" data-bl="${x.id}" data-d style="${dv(x.ders)};--h:${Math.round(dk*1.02)}px;flex-grow:${dk}"><div>${esc(ad)}${ek?`<em>${esc(ek)}</em>`:""}</div><span>${x.done?(it?(it.soru?it.soru+" soru · ":"")+sure(it.dk):"Bitti"):sure(dk)}</span></button>`}).join("");
 const ek=bugI.map(i=>`<div class="bl ok" data-d style="${dv(i.d)};--h:${i.dk}px;flex-grow:${i.dk}"><div>${esc(iad(i))}</div><span>${i.soru?i.soru+" soru · ":""}${sure(i.dk)}</span></div>`).join("");
 return `<div class="v bg"><div class="sol"><div class="gun-ust"><b>${fd(BUGUN)} ${GU[gd(BUGUN).getDay()]}</b><span class="k num">Sınava ${fark(SINAV)} gün</span></div>${kap}</div>
<aside class="sag"><div class="bas" style="margin-bottom:14px"><div style="flex:1"><h2>Gün</h2><p class="k num">${biten?sure(biten)+" bitti":""}${biten&&kalan?", ":""}${kalan?sure(kalan)+" kaldı":""}</p></div><button class="d" data-a="planla" data-g="${BUGUN}">Düzenle</button></div>
<div class="gs">${bl}${ek}${due?`<button class="bl" data-git="defter" data-d style="${dv("Defter")};--h:54px;flex-grow:12"><div>Yanlış tekrarı</div><span>${due} soru</span></button>`:""}</div></aside></div>`};
S._bugun=()=>{const e=$("[data-sig]");if(!e)return;const cs=getComputedStyle(e),mx=e.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);let f=parseFloat(cs.fontSize);const r=document.createRange();r.selectNodeContents(e);while(f>40&&r.getBoundingClientRect().width>mx+1){f-=3;e.style.fontSize=f+"px"}
 // satıra sığmayan tek kelime ölçümü
 while(f>40&&e.scrollWidth>e.clientWidth){f-=3;e.style.fontSize=f+"px"}};

/* ---------- SEANS: ekran ders süresince dolar ---------- */
const gecen=s=>((s.dur||Date.now())-s.bas-s.ara)/6e4;
let tk,wl;
function seansAc(o,el){S.seans={bas:Date.now(),ara:0,dur:0,...o};kaydetS();const r=el?.getBoundingClientRect();
 if(r&&!matchMedia("(prefers-reduced-motion:reduce)").matches){const u=document.createElement("div");u.id="ucus";u.style.cssText=`background:var(--${renk(o.ders)});left:0;top:0`;document.body.append(u);const b0=innerWidth<700?124:148;
  u.animate([{transform:`translate(${r.left}px,${r.top}px)`,width:r.width+"px",height:r.height+"px",borderRadius:"0 0 30px 30px"},{transform:`translate(0,${innerHeight-b0}px)`,width:innerWidth+"px",height:b0+"px",borderRadius:"0"}],{duration:420,easing:"cubic-bezier(.22,.8,.24,1)",fill:"forwards"}).onfinish=()=>u.remove();setTimeout(()=>u.remove(),700);
  seansCiz();$("#seans").animate([{opacity:0},{opacity:1}],{duration:260,easing:"ease-out"})}else seansCiz();
 navigator.wakeLock?.request("screen").then(w=>wl=w,()=>{})}
const kaydetS=()=>{try{S.seans?localStorage.setItem("v2-odak-seans",JSON.stringify(S.seans)):localStorage.removeItem("v2-odak-seans")}catch(e){}};
function seansCiz(){const s=S.seans,E=$("#seans");if(!s){E.hidden=true;clearInterval(tk);return}
 const[ad,ek]=adOf(s.ders);E.style.cssText=dv(s.ders);E.dataset.d="";E.hidden=!!s.kucuk;E.classList.toggle("kis",!!S.kis);
 const kat=(c,gizli)=>`<div class="kat ${c}" ${gizli?'aria-hidden="true"':""}>${olcek(s.dk)}<div class="us">${esc(s.baslik||ad)}<p>${esc(ek||s.alt||"")}${ek||s.alt?" · ":""}<span data-bt></span></p></div><div class="sg"><button data-a="kis" aria-label="Ekranı karart" ${gizli?'tabindex="-1"':""}>${ic("ay")}</button><button data-a="kucult" aria-label="Küçült" ${gizli?'tabindex="-1"':""}>${ic("asagi")}</button></div><button class="say" data-a="yon" ${gizli?'tabindex="-1"':""}><span data-say></span><small data-sb></small></button></div>`;
 E.innerHTML=kat("")+kat("dolu",1)+`<div class="alt"><button class="bt" data-a="bitir">${s.tur==="mola"?"Molayı bitir":"Bitir"}</button><button class="du" data-a="dur">${s.dur?"Devam et":"Duraklat"}</button><button class="vz" data-a="vazgec">Vazgeç</button></div>`;
 vur();clearInterval(tk);tk=setInterval(vur,1000)}
function vur(){const s=S.seans;if(!s)return;const g=gecen(s),k=s.dk-g,p=Math.min(1,Math.max(0,g/s.dk));$("#seans").style.setProperty("--p",p.toFixed(5));
 let n,y;if(s.dur){n=Math.max(0,Math.ceil(k));y="dk kaldı, durdu"}else if(k<=0){n="+"+Math.floor(-k);y="dk fazladan"}else if(S.yon){n=Math.floor(g);y="dk geçti"}else if(k<=1){n=Math.ceil(k*60);y="saniye"}else{n=Math.ceil(k);y="dk kaldı"}
 $$("[data-say]").forEach(e=>{if(e.textContent!==String(n))e.textContent=n;e.parentNode.classList.toggle("u",String(n).length>2)});$$("[data-sb]").forEach(e=>e.textContent=y);$$("[data-bt]").forEach(e=>e.textContent=s.dur?"Durdu":k>0?"Bitiş "+saat(Date.now()+k*6e4):"Süre doldu");
 if(s.tur==="mola"&&k<=0){S.seans=null;S.ara=false;kaydetS();seansCiz();ciz();bildir("Mola bitti")}mini()}
function mini(){const m=$("#mini"),s=S.seans;m.classList.toggle("var",!!(s&&s.kucuk));if(!s)return;const k=s.dk-gecen(s);m.style.cssText=dv(s.ders)+`;--p:${Math.min(1,gecen(s)/s.dk)}`;m.innerHTML=`<i></i><b>${k>0?Math.ceil(k):"+"+Math.floor(-k)}</b><small>${s.dur?"durdu":"dk"}</small>`}

/* ---------- SONUÇ ---------- */
const tipik=ders=>{const r=renk(ders),L=DB.log.flatMap(l=>l.items).filter(i=>renk(i.d)===r&&i.soru).slice(-9).map(i=>i.soru).sort((a,b)=>a-b);return L.length?Math.round(L[L.length>>1]/5)*5:20};
let N;
function sonucAc(o){N={soru:o.fetih?12:tipik(o.ders),y:0,b:0,...o};sonucCiz()}
function sonucCiz(){const E=$("#sonuc"),[ad]=adOf(N.ders);if(!N){E.hidden=true;return}E.hidden=false;E.style.cssText=dv(N.ders);E.dataset.d="";
 const a=(k,l,st)=>`<div class="adim"><label for="n-${k}">${l}</label><button data-st="${k}|-${st}" aria-label="${l} azalt">${ic("eksi")}</button><input id="n-${k}" data-n="${k}" inputmode="numeric" value="${N[k]}"><button data-st="${k}|${st}" aria-label="${l} artır">${ic("arti")}</button></div>`;
 E.innerHTML=`<div class="ic1"><button class="geri" data-a="${N.sayac?"derseDon":"sonucKapat"}">${ic("sol")}${N.sayac?"Derse dön":"Kapat"}</button><h1>${esc(N.baslik||ad)}</h1><p class="k" style="margin-bottom:26px">${N.duzen?"Kaydı düzelt":N.konu?"Kaç dakika çalıştın?":"Kaç soru çözdün?"}</p>${N.konu?"":a("soru","Soru",5)+a("y","Yanlış",1)+a("b","Boş",1)}${a("dk","Dakika",5)}<div class="netrow num" id="nr"></div>${N.fetih?"":`<div style="margin-bottom:auto"><button class="d s" style="padding:0" data-a="konuCal">${N.konu?"Soru da çözdüm":"Yalnız konu çalıştım"}</button></div>`}</div><button class="sivi" data-a="kaydet"><span>Kaydet ${ic("tik")}</span></button>`;netYaz()}
const netYaz=()=>{const d=Math.max(0,N.soru-N.y-N.b);$("#nr").innerHTML=N.konu?"<span>Soru yok, süre yazılır.</span>":`<span><b>${d}</b> doğru</span><span><b>${nf(d-N.y/4)}</b> net</span>${N.dk&&N.soru?`<span><b>${nf(Math.round(N.dk/N.soru*10)/10).replace(/0$/,"")}</b> dk / soru</span>`:""}`};
function kaydet(){const n=N;N=null;$("#sonuc").hidden=true;const soru=n.konu?0:n.soru,sn=n.konu?"":[n.y&&n.y+"Y",n.b&&n.b+"B"].filter(Boolean).join(" ");S.seans=null;kaydetS();seansCiz();
 const dd=n.dersAd||({mat:"Matematik",geo:"Geometri",fiz:"Fizik",kim:"Kimya",bio:"Biyoloji",tur:"Paragraf",sos:"Sosyal"}[renk(n.ders)]||n.ders),s=/AYT/.test(n.ders)||n.sc==="AYT"?"AYT":/TYT|Türk/.test(n.ders)||n.sc==="TYT"?"TYT":"";
 if(n.fetih||!n.bid)S.yeni=null;else{S.yeni=n.bid;S.ara=!n.duzen}
 yap(n.fetih?"Fethedildi":soru?`${soru} soru, ${sure(n.dk)} kaydedildi`:`${sure(n.dk)} kaydedildi`,()=>{let l=logOf(BUGUN);if(!l)DB.log.push(l={date:BUGUN,lines:[],items:[],min:0,soruTop:null,videoTop:null,off:false,note:""});
  const raw=`${soru||""} ${s} ${dd} + ${n.dk}dk${sn?` (${sn})`:""}`.trim().replace(/\s+/g," "),it={raw,tur:soru?"soru":"konu",s,d:dd,soru,dk:n.dk,sure:0,brans:0,sonuc:sn,_b:n.bid};
  const old=n.bid?l.items.findIndex(i=>i._b===n.bid):-1;if(old>=0){l.min-=l.items[old].dk;l.items[old]=it}else l.items.push(it);l.lines.push(raw);l.min=(l.min||0)+n.dk;l.soruCalc=top(l.items,i=>i.soru);
  if(n.bid){const b=planOf(BUGUN).blocks.find(x=>x.id===n.bid);if(b)b.done=true;S.sec=null}
  if(n.fetih){const m=DB.exams.find(e=>e.id===n.fetih[0]).mistakes[n.fetih[1]];(m.testler??=[]).push({date:BUGUN,d:Math.max(0,n.soru-n.y-n.b),y:n.y,b:n.b});S.dolan=n.fetih.join("|");S.fsec=n.fetih.join("|")}
 });
 if(n.fetih&&yol()[0]!=="fetih")git("fetih")}

/* ---------- DENEMELER ---------- */
const listeD=()=>DB.exams.filter(e=>e.kind===S.dt).sort((a,b)=>b.date.localeCompare(a.date));
const ead=e=>(e.kind==="BRANS"?"":e.kind+" ")+e.name;
const segm=(a,L,v)=>`<div class="seg" role="group">${L.map(([k,l])=>`<button data-seg="${a}|${k}" aria-pressed="${k===v}">${l}</button>`).join("")}</div>`;
function denListe(sec){const L=listeD(),s=L[0],o=L[1];const tam=S.dt==="TYT"?120:S.dt==="AYT"?80:40;
 let oz="";if(!sec&&S.dt!=="BRANS"&&s){const f=enet(s)-enet(o),kk=[...s.scores].sort((a,b)=>(b.soru-net(b))-(a.soru-net(a)))[0];oz=`<div class="ozet"><div class="dev">${nf(enet(s))}</div><p><b>Son netin.</b> Öncekinden ${nf(Math.abs(f))} ${f>=0?"fazla":"az"}.<br><span class="k">En çok ${esc(kk.ders)} götürdü: ${nf(kk.soru-net(kk))} net.</span></p></div>`}
 return `<div class="bas"><h1>Denemeler</h1><button class="d a" data-a="denEkle">${ic("arti")}Ekle</button></div>${segm("dt",[["TYT","TYT"],["AYT","AYT"],["BRANS","Branş"]],S.dt)}<div style="height:28px"></div>${oz}
${DB.config.pending.length&&S.dt!=="BRANS"?`<div class="bek"><span>${esc(DB.config.pending[0].text)} <span class="k">sonucu bekliyor</span></span><button class="d" data-a="denEkle" data-b="1">Gir</button></div>`:""}
<div>${L.map(e=>`<button class="dn" data-git="denemeler/${e.id}" ${sec===e.id?'aria-current="true"':""}><div class="r"><b>${esc(e.name)}</b><span class="k">${fd(e.date)}</span><span class="n">${nf(enet(e))}</span></div><div class="yig" aria-hidden="true">${e.scores.map(x=>`<i style="${dv(x.ders)};width:${Math.max(0,net(x))/(S.dt==="BRANS"?top(e.scores,z=>z.soru):tam)*100}%"></i>`).join("")}</div></button>`).join("")}</div>`}
function denDers(){if(S.dt==="BRANS")return `<h2>Branş denemesi</h2><p class="k" style="margin-top:6px">Soldan birini aç.</p>`;const L=listeD().reverse(),son=L.at(-1);
 return `<h2 style="margin-bottom:10px">Ders ders</h2>${son.scores.map((x,i)=>{const v=L.map(e=>net(e.scores[i])),mx=x.soru,dip=Math.max(0,Math.min(...v)-mx*.12),W=200,pt=v.map((n,j)=>[v.length>1?j/(v.length-1)*W:W/2,32-Math.max(0,n-dip)/(mx-dip)*30]),f=v.at(-1)-(v.at(-2)??v.at(-1));
 return `<div class="dt" data-d style="${dv(x.ders)}"><span>${x.ders}</span><svg viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2H200" stroke="#2a2a2e" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M${pt.map(p=>p.map(n=>n.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="var(--c)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M${pt.at(-1).map(n=>n.toFixed(1)).join(" ")}h.01" stroke="var(--c)" stroke-width="10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><b>${nf(v.at(-1))}</b><span class="kk num">${f?(f>0?"+":"−")+nf(Math.abs(f)):"aynı"}</span></div>`}).join("")}<p class="kk" style="margin-top:14px">Üst çizgi tam net. Son sütun bir öncekine göre.</p>`}
function denDetay(e,geri){const y=top(e.scores,s=>s.y),b=top(e.scores,s=>s.b),d=top(e.scores,s=>s.d),kk=[...e.scores].sort((a,b)=>(b.soru-net(b))-(a.soru-net(a)))[0];const g=e.mistakes.map((m,i)=>[m,i]);
 return `${geri?`<button class="geri" data-git="denemeler">${ic("sol")}Denemeler</button>`:""}<div class="bas" style="margin-bottom:22px"><div style="flex:1"><h1 style="font-size:34px;line-height:40px">${esc(ead(e))}</h1><p class="k">${fd(e.date)}, ${esc(e.publisher)}</p></div></div>
<div class="ozet"><div class="dev">${nf(enet(e))}</div><p class="num">${d} doğru, ${y} yanlış, ${b} boş.<br><span class="k">En pahalı ders ${esc(kk.ders)}: ${nf(kk.soru-net(kk))} net.</span></p></div>
<div class="lej kk"><span><i></i>Doğru</span><span><i class="y"></i>Yanlış</span><span><i class="b"></i>Boş</span></div>
${e.scores.map(s=>`<div class="sr" data-d style="${dv(s.ders)}"><span>${s.ders}</span><div class="cz" role="img" aria-label="${s.d} doğru, ${s.y} yanlış, ${s.b} boş">${"<i></i>".repeat(s.d)+'<i class="y"></i>'.repeat(s.y)+'<i class="b"></i>'.repeat(s.b)}</div><span class="n">${nf(net(s))}</span></div>`).join("")}
<div class="bas" style="margin:34px 0 8px"><h2 style="flex:1">Kaçanlar</h2><span class="k num">${g.filter(([m])=>testli(m)).length} / ${g.length} fethedildi</span></div>
${g.sort((a,b)=>testli(a[0])-testli(b[0])).map(([m,i])=>`<button class="yl" data-kac="${e.id}|${i}" data-d style="${dv(m.ders)}">${hexS(testli(m),m.defter||bilir(e,m)===ST[0]?"x":"")}<span><b>${esc(m.konu)}</b><span class="k">${esc(m.ders)}${m.soruNo?", "+m.soruNo+". soru":""}, ${m.durum.toLocaleLowerCase("tr")}</span></span><span class="kk">${m.hk?HK.find(h=>h[0]===m.hk)[1]:""}</span><span class="ok2">${ic("sag")}</span></button>`).join("")}`}
const genis=()=>innerWidth>=1000;
V.denemeler=id=>{const e=DB.exams.find(x=>x.id===id);if(e&&e.kind!==S.dt)S.dt=e.kind;
 if(genis())return `<div class="v iki2"><div>${denListe(id)}</div><div>${e?denDetay(e):denDers()}</div></div>`;
 return `<div class="v">${e?denDetay(e,1):denListe()+(S.dt==="BRANS"?"":`<div style="height:40px"></div>`+denDers())}</div>`};
function kacanAc(k){const[id,i]=k.split("|"),e=DB.exams.find(x=>x.id===id),m=e.mistakes[i];
 sayfa(`<div ${dc(m.ders)}><h2>${esc(m.konu)}</h2><p class="k">${esc(ead(e))}, ${esc(m.ders)} ${m.soruNo}. soru, ${m.durum.toLocaleLowerCase("tr")}</p>
<p style="font-weight:600;margin-top:22px">Neden kaçtı?</p><div class="hk">${HK.map(([a,b])=>`<button data-hk="${k}|${a}" aria-pressed="${m.hk===a}">${b}</button>`).join("")}</div>
<div class="alt2">${m.defter?'<span class="k">Defterde. Tekrar günü gelince karşına çıkar.</span>':testli(m)?`<span class="k">${fd(m.testler[0].date)} günü fethedildi.</span>`:`<button class="d" style="background:var(--c);color:#000;flex:1 1 200px" data-a="testBasla" data-k="${k}">${ic("oynat")}20 dk test çöz</button>`}${m.defter?"":`<button class="d" data-a="deftere" data-k="${k}">Deftere al</button>`}</div></div>`)}
function denEkle(b){const p=b?DB.config.pending[0].text:"",k=/AYT/.test(p)||(!b&&S.dt==="AYT")?"AYT":"TYT";E2={kind:k,name:p.replace(/\s*(AYT|TYT)\s*/," ").trim(),b,v:Object.fromEntries(Object.keys(SORU[k]).map(d=>[d,[0,0]]))};ekCiz()}
let E2;function ekCiz(){const t=SORU[E2.kind],n=top(Object.keys(t),d=>t[d]-E2.v[d][0]-E2.v[d][1]-E2.v[d][0]/4);const st=(d,j)=>`<button data-ek="${d}|${j}|-1" aria-label="${d} ${j?"boş":"yanlış"} azalt">${ic("eksi")}</button><output>${E2.v[d][j]}</output><button data-ek="${d}|${j}|1" aria-label="${d} ${j?"boş":"yanlış"} artır">${ic("arti")}</button>`;
 sayfa(`<div style="display:flex;align-items:baseline;gap:12px"><h2 style="flex:1">${E2.kind} sonucu</h2><span class="num" style="font:700 34px/38px var(--fb)">${nf(n)}</span></div><p class="k" style="margin-bottom:14px">Yalnız yanlışları ve boşları gir.</p>
<input class="gir" data-ea placeholder="Deneme adı" value="${esc(E2.name)}" aria-label="Deneme adı">
<div class="kc c2 kk" style="min-height:36px;border:0;margin-top:8px"><span></span><span style="grid-column:2/5;text-align:center">Yanlış</span><span style="grid-column:6/9;text-align:center">Boş</span></div>
${Object.keys(t).map(d=>`<div class="kc c2"><span>${d} <span class="kk">${t[d]}</span></span>${st(d,0)}<span></span>${st(d,1)}</div>`).join("")}<div class="alt2"><button class="d a" data-a="denKaydet">Kaydet</button><button class="d" data-a="kapat">Vazgeç</button></div>`)}

/* ---------- KONULAR ---------- */
function konular(sc){const T={};for(const d in KONU[sc])for(const g of KONU[sc][d])T[d+"|"+g]={d,g,L:[],s:DB.config.topics[sc+"|"+d+"|"+g]?.s||""};
 DB.exams.forEach(e=>{if((e.kind==="AYT")===(sc==="AYT"))e.mistakes.forEach((m,i)=>T[m.ders+"|"+m.grup]?.L.push([e,m,i]))});return Object.values(T)}
V.konular=()=>{const A=konular(S.ks),L=A.filter(t=>!S.kd||t.d===S.kd).sort((a,b)=>b.L.length-a.L.length||a.g.localeCompare(b.g,"tr")),mx=Math.max(...A.map(t=>t.L.length)),kal=t=>t.L.filter(([e,m])=>!testli(m)).length;
 const o=[...L].filter(t=>t.s!==ST[3]&&t.s!==ST[4]).sort((a,b)=>kal(b)-kal(a))[0]||L[0];
 return `<div class="v"><div class="bas"><h1>Konular</h1>${segm("ks",[["TYT","TYT"],["AYT","AYT"]],S.ks)}</div><div class="kl"><div class="ders"><button data-kd="" ${dc("Defter")} aria-pressed="${!S.kd}">Hepsi <span>${top(A,t=>t.L.length)}</span></button>${Object.keys(KONU[S.ks]).map(d=>`<button data-kd="${d}" ${dc(d)} aria-pressed="${S.kd===d}">${d} <span>${top(A.filter(t=>t.d===d),t=>t.L.length)}</span></button>`).join("")}</div>
<div style="min-width:0">${o&&kal(o)?`<section class="once" ${dc(o.d)}><div><p class="k">Önce bu</p><h2>${esc(o.g)}</h2><p class="k">${o.L.length} soru kaçtı, ${kal(o)} tanesi duruyor.</p></div><button class="sivi" data-a="konuBasla" data-k="${o.d}|${o.g}">Başla ${ic("oynat")}</button></section>`:""}
${L.map(t=>`<button class="kn" data-konu="${t.d}|${t.g}" ${dc(t.d)}>${sev(t.s)}<span><b>${esc(t.g)}</b><span class="k">${S.kd?"":t.d+", "}${(S.kd?t.s||"Durum yok":(t.s||"durum yok").toLocaleLowerCase("tr"))}</span></span><span class="br" aria-hidden="true">${t.L.sort((a,b)=>testli(b[1])-testli(a[1])).map(([e,m])=>`<i class="${testli(m)?"ok":""}" style="max-width:${100/mx}%"></i>`).join("")}</span><span class="n">${t.L.length||"–"}</span></button>`).join("")}</div></div></div>`};
function konuAc(k){const[d,g]=k.split("|"),t=konular(S.ks).find(x=>x.d===d&&x.g===g);
 sayfa(`<div ${dc(d)}><h2>${esc(g)}</h2><p class="k">${S.ks} ${esc(d)}, ${t.L.length} soru kaçtı</p><div class="dsec">${ST.map(s=>`<button data-kst="${k}|${s}" aria-pressed="${s===t.s}">${sev(s)}${s}</button>`).join("")}</div>
${t.L.length?`<p class="k">${t.L.map(([e])=>ead(e)).filter((x,i,a)=>a.indexOf(x)===i).join(", ")}</p>`:""}<div class="alt2"><button class="d" style="background:var(--c);color:#000;flex:1 1 200px" data-a="konuBasla" data-k="${k}">${ic("oynat")}30 dk çalış</button><button class="d" data-a="kapat">Kapat</button></div></div>`)}

/* ---------- FETİH ---------- */
const HR=26,HW=HR*Math.sqrt(3),KOM=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],xy=(q,r)=>[HW*(q+r/2),HR*1.5*r];
function fetihL(){const L=[];DB.exams.forEach(e=>{if(e.date<DB.config.fetihStart)return;if(S.fs==="genel"&&e.kind==="BRANS"||S.fs==="brans"&&e.kind!=="BRANS")return;e.mistakes.forEach((m,i)=>{if(m.defter||(bilir(e,m)===ST[0]&&!testli(m)))return;L.push({e,m,id:e.id+"|"+i,d:m.ders,g:m.grup,ok:testli(m)})})});return L}
function yerles(L){const D={};L.forEach(x=>(D[x.d]??=[]).push(x));const dolu=new Set(),cells=[],reg=[];
 for(const[d,X]of Object.entries(D).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]))){let s=[...d].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0||1;const R=()=>(s=s*16807%2147483647)/2147483647;
  const T={};X.forEach(x=>(T[x.g]??=[]).push(x));const sira=Object.values(T).sort((a,b)=>b.length-a.length).flat();
  // ada: konu konu, birbirine bitişik büyür
  const B=new Map();const kom=(q,r)=>KOM.map(([a,b])=>(q+a)+","+(r+b));let gg=null,gc=[];
  sira.forEach(x=>{if(x.g!==gg){gg=x.g;gc=[]}let best=null,bs=1e9;const ad=new Set(B.size?(gc.length?gc.flatMap(c=>kom(...c)):[]):["0,0"]);let A=[...ad].filter(k=>!B.has(k));if(!A.length)A=[...new Set([...B.keys()].flatMap(k=>kom(...k.split(",").map(Number))))].filter(k=>!B.has(k));
   A.forEach(k=>{const[q,r]=k.split(",").map(Number),[a,b]=xy(q,r),n=kom(q,r).filter(z=>B.has(z)).length,v=Math.hypot(a,b*1.1)/HW-n*.42+R()*.7;if(v<bs){bs=v;best=k}});B.set(best,x);gc.push(best.split(",").map(Number))});
  const K=[...B.keys()].map(k=>k.split(",").map(Number)),mr=Math.min(...K.map(k=>k[1])),xs=K.map(k=>xy(...k)[0]),ust=K.filter(k=>k[1]===mr).map(k=>xy(...k)[0]),lx=(Math.min(...ust)+Math.max(...ust))/2;
  const lab=[];for(const rr of[mr-1])for(let q=-30;q<31;q++){const px=xy(q,rr)[0];if(Math.abs(px-lx)<HW*(d.length+6)*.165)lab.push([q,rr])}
  let bo=null,bv=1e9;for(let r=-22;r<=22;r++)for(let q=-30;q<=30;q++){const[a,b]=xy(q,r),v=Math.hypot(a*1.34,b*.86);if(v>=bv)continue;if(K.every(k=>!dolu.has((k[0]+q)+","+(k[1]+r)))&&lab.every(k=>!dolu.has((k[0]+q)+","+(k[1]+r)))){bv=v;bo=[q,r]}}
  B.forEach((x,k)=>{const[q,r]=k.split(",").map(Number).map((n,i)=>n+bo[i]);cells.push({...x,q,r})});K.forEach(k=>{const a=[k[0]+bo[0],k[1]+bo[1]];dolu.add(a+"");kom(...a).forEach(z=>dolu.add(z))});lab.forEach(k=>dolu.add([k[0]+bo[0],k[1]+bo[1]]+""));
  const[ox]=xy(...bo),oy=xy(0,mr+bo[1])[1];reg.push({d,x:lx+ox,y:oy-HR-9,n:X.length,ok:X.filter(x=>x.ok).length,cx:ox+(Math.min(...xs)+Math.max(...xs))/2})}
 return{cells,reg}}
const altig=(r)=>{const p=[];for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-90);p.push((r*Math.cos(a)).toFixed(1)+" "+(r*Math.sin(a)).toFixed(1))}return"M"+p.join("L")+"z"};
let FM;
V.fetih=()=>{const L=fetihL(),{cells,reg}=yerles(L),ok=L.filter(x=>x.ok).length,M=new Map(cells.map(c=>[c.q+","+c.r,c]));FM={cells,reg};
 const sc=cells.find(c=>c.id===S.fsec);const deniz=[];const Rr=cells.map(c=>xy(c.q,c.r)),bx=[Math.min(...Rr.map(p=>p[0])),Math.max(...Rr.map(p=>p[0]))],by=[Math.min(...Rr.map(p=>p[1])),Math.max(...Rr.map(p=>p[1]))];FM.bb=[bx[0]-HW,by[0]-HR*2.6,bx[1]+HW,by[1]+HR*1.4];
 for(let r=-34;r<=34;r++)for(let q=-44;q<=44;q++){const[x,y]=xy(q,r);if(Math.abs(x)<900&&!M.has(q+","+r))deniz.push(`M${x.toFixed(0)} ${y.toFixed(0)}h.1`)}
 // aynı bölgede konu sınırı
 let sin="";cells.forEach(c=>[[1,0,-30,30],[0,1,30,90],[-1,1,90,150]].forEach(([a,b,g1,g2])=>{const n=M.get((c.q+a)+","+(c.r+b));if(n&&n.d===c.d&&(n.g!==c.g||n.e.kind==="AYT"!==(c.e.kind==="AYT"))){const[x,y]=xy(c.q,c.r),p=g=>[(x+HR*Math.cos(g*Math.PI/180)).toFixed(1),(y+HR*Math.sin(g*Math.PI/180)).toFixed(1)].join(" ");sin+=`M${p(g1)}L${p(g2)}`}}));
 // her konu kümesinin adı, kümenin ortasındaki altıgende
 const kume={};cells.forEach(c=>(kume[c.d+"|"+c.g+"|"+(c.e.kind==="AYT")]??=[]).push(c));const ad=Object.values(kume).map(K=>{const P=K.map(c=>xy(c.q,c.r)),mx=top(P,p=>p[0])/P.length,my=top(P,p=>p[1])/P.length;let bi=0;P.forEach((p,i)=>{if(Math.hypot(p[0]-mx,p[1]-my)<Math.hypot(P[bi][0]-mx,P[bi][1]-my))bi=i});const w=K[0].g.split(" ").flatMap(t=>t.length>13?[t.slice(0,8)+"-",t.slice(8)]:t),s=[];w.forEach(t=>{if(s.length&&(s.at(-1)+t).length<9)s[s.length-1]+=" "+t;else s.push(t)});
  return `<g transform="translate(${P[bi].map(n=>n.toFixed(1))})">${s.map((t,i)=>`<text class="tl ${K[bi].ok?"ok":""}" y="0" dy="${(i-(s.length-1)/2)*1.12+.35}em">${esc(t)}</text>`).join("")}</g>`}).join("");
 return `<div class="ft ${S.fsec?"secili":""}"><svg class="hr" id="hr" role="application" aria-label="Fetih haritası, sürükle ve yakınlaştır"><g id="hg"><path d="${deniz.join("")}" stroke="#222226" stroke-width="3" stroke-linecap="round"/>
${cells.map(c=>{const[x,y]=xy(c.q,c.r);return `<g class="hc ${c.ok?"ok":""} ${S.fsec===c.id?"sec":""}" data-h="${c.id}" data-d style="${dv(c.d)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path class="g" d="${altig(HR-.9)}"${S.dolan===c.id?' style="fill:var(--k)"':""}/>${S.dolan===c.id?`<path class="su" d="${altig(HR-.9)}"/>`:""}</g>`}).join("")}<path class="sinir" d="${sin}"/><path id="hs" d="${altig(HR-1)}" style="${sc?"":"display:none"}" transform="translate(${sc?xy(sc.q,sc.r).join(" "):0})"/>${ad}
${reg.map(r=>`<text class="rl" x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}">${r.d} <tspan>${r.ok===r.n?"tamam":r.ok+"/"+r.n}</tspan></text>`).join("")}</g></svg>
<div class="fu"><h1 class="dev" aria-label="${L.length} yerden ${ok} fethedildi">${ok}<small>/ ${L.length}</small></h1><p class="k">${L.length-ok} yanlış test bekliyor</p></div><div class="fs">${segm("fs",[["hepsi","Hepsi"],["genel","Genel"],["brans","Branş"]],S.fs)}</div>
<div class="fsi"><button class="d a" data-a="fSira">Sıradaki yeri göster</button></div><div class="fz"><button class="d y yo" data-a="fz-" aria-label="Uzaklaş">${ic("eksi")}</button><button class="d y yo" data-a="fz+" aria-label="Yakınlaş">${ic("arti")}</button><button class="d y" data-a="fsig" aria-label="Haritayı sığdır">${ic("sigdir")}</button></div><div id="fpk">${fPanel()}</div></div>`};
function fPanel(){const c=FM.cells.find(x=>x.id===S.fsec);if(!c)return"";const K=FM.cells.filter(x=>x.d===c.d&&x.g===c.g&&(x.e.kind==="AYT")===(c.e.kind==="AYT")),t=c.m.testler?.[0];
 return `<section class="fp" ${dc(c.d)}><button class="d y x" data-a="fkapat" aria-label="Kapat">${ic("x")}</button><h2>${esc(c.g)}</h2><p class="k" style="margin-top:4px">${esc(ead(c.e))}, ${esc(c.d)} ${c.m.soruNo}. soru, ${c.m.durum.toLocaleLowerCase("tr")}</p><p class="k">Bu konuda ${K.length} yer, ${K.filter(x=>x.ok).length} fethedildi.</p>
<div class="yan">${c.ok?`<span style="flex:1;align-self:center;font-weight:600">${fd(t.date)} günü fethedildi${t.d!=null?`, ${t.d} doğru`:""}</span><button class="d" data-a="fgeri" data-k="${c.id}">Fethi geri al</button>`:`<button class="d c" data-a="testBasla" data-k="${c.id}">${ic("oynat")}20 dk test çöz</button><button class="d" data-a="fcoz" data-k="${c.id}">Çözdüm</button><button class="d" data-a="deftere" data-k="${c.id}">Deftere al</button>`}</div></section>`}
const uy=()=>{const z=S.z;$("#hg")?.setAttribute("transform",`translate(${z.x} ${z.y}) scale(${z.k})`);$("#hg")?.style.setProperty("--z",z.k);$("#hr")?.classList.toggle("yakin",z.k*HW>=72);$(".ft")?.classList.toggle("yk",z.k>sigdirZ().k*1.08)};
function sigdirZ(){const r=$("#hr").getBoundingClientRect(),[a,b,c,d]=FM.bb,dar=r.width<700,yat=r.width>r.height,ust=dar?176:yat?40:180,alt=dar?84:yat?40:100,yk=dar?8:yat?40:24,sol=yat&&!dar?200:0,k=Math.min((r.width-2*yk-sol)/(c-a),(r.height-ust-alt)/(d-b),1.5);return{k,x:sol+(r.width-sol)/2-(a+c)/2*k,y:ust+(r.height-ust-alt)/2-(b+d)/2*k}}
let anim;function uc(h){if(matchMedia("(prefers-reduced-motion:reduce)").matches){S.z=h;return uy()}const b={...S.z},t0=performance.now();cancelAnimationFrame(anim);const f=t=>{const p=Math.min(1,(t-t0)/380),e=1-(1-p)**3;S.z={k:b.k+(h.k-b.k)*e,x:b.x+(h.x-b.x)*e,y:b.y+(h.y-b.y)*e};uy();if(p<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
const odakla=(x,y,k,alt=0)=>{const r=$("#hr").getBoundingClientRect();uc({k,x:r.width/2-x*k,y:(r.height-alt)/2-y*k})};
function fsecim(id,ucsun){S.fsec=id;{const c=FM.cells.find(x=>x.id===id),h=$("#hs");h.style.display=c?"":"none";if(c)h.setAttribute("transform",`translate(${xy(c.q,c.r).join(" ")})`)}$(".ft").classList.toggle("secili",!!id);$("#fpk").innerHTML=fPanel();$(".fsi").hidden=$(".fz").hidden=!!id;$(".fsi").style.display=$(".fz").style.display=id?"none":"";if(id&&ucsun){const c=FM.cells.find(x=>x.id===id);odakla(...xy(c.q,c.r),Math.max(S.z.k,1.75),260)}}
S._fetih=()=>{const v=$("#hr");if(!S.z||S.zw!==innerWidth){S.z=sigdirZ();S.zw=innerWidth}uy();if(S.fsec)$(".fsi").style.display=$(".fz").style.display="none";S.dolan=null;
 const pt=new Map();let mv=0,d0=null;const zum=(f,cx,cy)=>{const z=S.z,k=Math.min(3.4,Math.max(.28,z.k*f));S.z={k,x:cx-(cx-z.x)*k/z.k,y:cy-(cy-z.y)*k/z.k};uy()};FM.zum=zum;const yer=e=>{const r=v.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 v.onpointerdown=e=>{cancelAnimationFrame(anim);if(!pt.size)mv=0;pt.set(e.pointerId,yer(e));v.setPointerCapture(e.pointerId);d0=null};
 v.onpointermove=e=>{if(!pt.has(e.pointerId))return;const o=pt.get(e.pointerId),n=yer(e);if(pt.size===1){mv+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(mv>7){S.z.x+=n[0]-o[0];S.z.y+=n[1]-o[1];uy()}pt.set(e.pointerId,n)}else{pt.set(e.pointerId,n);mv=99;const[a,b]=[...pt.values()],D=Math.hypot(a[0]-b[0],a[1]-b[1]),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;if(d0){S.z.x+=cx-d0[1];S.z.y+=cy-d0[2];zum(D/d0[0],cx,cy)}d0=[D,cx,cy]}};
 v.onpointercancel=e=>{pt.delete(e.pointerId);d0=null};
 v.onpointerup=e=>{if(!pt.delete(e.pointerId))return;d0=null;if(mv>7||pt.size)return;const g=document.elementFromPoint(e.clientX,e.clientY)?.closest(".hc");if(!g){if(S.fsec)fsecim(null);return}
  // küçükken dokunuş bölgeyi yaklaştırır, altıgen 44 noktayı geçince seçer
  const c=FM.cells.find(x=>x.id===g.dataset.h);if(HW*S.z.k<43){const K=FM.cells.filter(x=>x.d===c.d).map(x=>xy(x.q,x.r)),xs=K.map(p=>p[0]),ys=K.map(p=>p[1]),[tx,ty]=xy(c.q,c.r),r=v.getBoundingClientRect(),w=Math.max(...xs)-Math.min(...xs)+HW*2,h=Math.max(...ys)-Math.min(...ys)+HR*5,k=Math.max(1.66,Math.min(2.2,(r.width-40)/w,(r.height-300)/h));const tas=w*k>r.width||h*k>r.height;odakla(tas?tx:(Math.max(...xs)+Math.min(...xs))/2,tas?ty:(Math.max(...ys)+Math.min(...ys))/2,k)}else fsecim(c.id)};
 v.onwheel=e=>{e.preventDefault();const[x,y]=yer(e);if(e.ctrlKey||!e.deltaX)zum(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),x,y);else{S.z.x-=e.deltaX;S.z.y-=e.deltaY;uy()}}};
const fsiradaki=()=>{const K={};FM.cells.filter(c=>!c.ok).forEach(c=>(K[c.d+c.g+(c.e.kind==="AYT")]??=[]).push(c));return Object.values(K).sort((a,b)=>b.length-a.length)[0]?.[0]};

/* ---------- AJANDA ---------- */
const hbas=n=>{const w=(gd(BUGUN).getDay()+6)%7;return ekle(BUGUN,-w+n*7)};
V.ajanda=()=>{const b=hbas(S.hafta),G=[0,1,2,3,4,5,6].map(i=>ekle(b,i)),lg=G.map(logOf).filter(Boolean),tm=top(lg,l=>l.min),ts=top(lg,gsoru);
 const gun=ds=>{const l=logOf(ds),p=planOf(ds),R=[];if(l){const t=top(l.items,i=>i.soru||i.dk)||1;l.items.forEach(i=>R.push([renk(i.d),(i.soru||i.dk)/t*l.min,1]))}if(p&&ds>=BUGUN)p.blocks.filter(x=>!x.done).forEach(x=>R.push([renk(x.ders),dkOf(x),0]));return R};
 const mx=Math.max(480,...G.map(d=>top(gun(d),x=>x[1])))*1.04,l=logOf(S.gun),p=planOf(S.gun),pk=p&&S.gun>=BUGUN?p.blocks.filter(x=>!x.done):[];
 const eski=[...Array(8)].map((_,i)=>{const h=hbas(-i),L=DB.log.filter(x=>x.date>=h&&x.date<ekle(h,7));return[i,h,top(L,x=>x.min),top(L,gsoru)]}),em=Math.max(...eski.map(x=>x[2]));
 const ust=S.hafta===0?"Bu hafta":S.hafta>0?"Gelecek hafta":`${gd(G[0]).getMonth()===gd(G[6]).getMonth()?gd(G[0]).getDate():fd(G[0])} – ${fd(G[6])}`;
 return `<div class="v"><div class="bas"><h1>${ust}</h1><div class="hf"><button class="d y" data-hf="-1" aria-label="Önceki hafta">${ic("sol")}</button><button class="d y" data-hf="1" aria-label="Sonraki hafta" ${S.hafta>0?"disabled":""}>${ic("sag")}</button><button class="d" data-a="kopya">Koça kopyala</button></div></div>
<div class="aj"><div><p class="num" style="font-size:20px;line-height:28px;margin-top:-12px"><b style="font-weight:600">${tm?sure(tm):"Kayıt yok"}</b>${ts?` <span style="color:var(--mr2)">ve ${ts.toLocaleString("tr-TR")} soru</span>`:""}</p>
<div class="sut">${[2,4,6,8].filter(h=>h*60<mx).map(h=>`<div class="cg kk num" style="bottom:calc(52px + (100% - 52px)*${(h*60/mx).toFixed(3)})"><span>${h}<em> sa</em></span></div>`).join("")}${G.map(d=>`<button class="g" data-gun="${d}" aria-pressed="${d===S.gun}" aria-label="${fd(d)}">${gun(d).reverse().map(([c,m,ok])=>`<i data-d class="${ok?"":"p"}" style="--c:var(--${c});height:calc((100% - 0px)*${(m/mx).toFixed(4)} - 2px)"></i>`).join("")}<span class="t">${GK[gd(d).getDay()]}<b class="num">${gd(d).getDate()}</b></span></button>`).join("")}</div></div>
<div><div class="bas ajb"><div style="flex:1"><h2>${S.gun===BUGUN?"Bugün":fd(S.gun)+" "+GU[gd(S.gun).getDay()]}</h2><p class="k num">${l?.min?sure(l.min)+", "+gsoru(l)+" soru":""}${l&&pk.length?". ":""}${pk.length?sure(top(pk,dkOf))+" planlı":""}${!l&&!pk.length?(S.gun>BUGUN?"Plan yok":"Kayıt yok"):""}</p></div>${S.gun>=BUGUN?`<button class="d ${S.gun>BUGUN&&!pk.length?"a":""}" data-a="planla" data-g="${S.gun}">${pk.length?"Düzenle":"Planla"}</button>`:""}</div>
${(l?.items||[]).map(i=>`<div class="gr" ${dc(i.d)}><i></i><div>${esc(iad(i))}</div><span>${i.soru?i.soru+" soru":sure(i.dk)}${i.sonuc?", "+esc(i.sonuc):""}</span></div>`).join("")}${pk.map(x=>`<div class="gr" ${dc(x.ders)}><i class="p"></i><div style="color:var(--mr2)">${esc(x.ders)}</div><span>${sure(dkOf(x))}</span></div>`).join("")}</div></div>
<h2 style="margin:40px 0 8px">Haftalar</h2>${eski.map(([i,h,m,s])=>`<button class="hl" data-hft="${-i}"><b style="font-weight:${-i===S.hafta?700:500}">${i?`${fd(h).replace(/(\S{3})\S*$/,"$1")} – ${fd(ekle(h,6)).replace(/(\S{3})\S*$/,"$1")}`:"Bu hafta"}</b><u style="width:${m/em*100}%${-i===S.hafta?";background:var(--mr)":""}"></u><span>${Math.round(m/60)} saat</span><span class="k">${s.toLocaleString("tr-TR")} soru</span></button>`).join("")}</div>`};
const PD=["TYT Matematik","AYT Matematik","Geometri","TYT Fizik","AYT Fizik","TYT Kimya","AYT Kimya","TYT Biyoloji","AYT Biyoloji","Türkçe / Paragraf"];
let PL;function planCiz(){const y=$("#dlg").scrollTop;sayfa(`<h2>${PL.date===BUGUN?"Bugünün planı":fd(PL.date)+" planı"}</h2><p class="k num" style="margin-bottom:10px">${PL.blocks.length?PL.blocks.length+" ders, "+sure(top(PL.blocks,dkOf)):"Ders seç, süresini ayarla."}</p>
${PL.blocks.map((b,i)=>`<div class="kc pl" data-d style="${dv(b.ders)}"><i style="width:10px;height:22px;border-radius:4px;background:var(--${b.done?"c":"k"})"></i><span>${esc(b.ders)}</span>${b.done?'<span class="k" style="grid-column:3/7;text-align:right;padding-right:12px">Bitti</span>':`<button data-pl="${i}|-10" aria-label="Süreyi azalt">${ic("eksi")}</button><output>${sure(dkOf(b))}</output><button data-pl="${i}|10" aria-label="Süreyi artır">${ic("arti")}</button><button data-pl="${i}|x" aria-label="${esc(b.ders)} çıkar" style="background:none;color:var(--mr3)">${ic("x")}</button>`}</div>`).join("")}
<div class="sec" style="margin-top:20px">${PD.map(d=>`<button data-pa="${d}" ${dc(d)}>${d}</button>`).join("")}</div><div class="alt2"><button class="d a" data-a="planKaydet">Kaydet</button><button class="d" data-a="kapat">Vazgeç</button></div>`);$("#dlg").scrollTop=y}

/* ---------- DEFTER ---------- */
const T_=(x,y,t,s=30,o="")=>`<text x="${x}" y="${y}" font-size="${s}" ${o}>${t}</text>`,SQ=(L)=>L.map((t,i)=>T_(52+i*146,556,"ABCDE"[i]+") "+t,30)).join("");
const Q={"Üçgende Benzerlik":T_(52,72,"ABC üçgeninde DE // BC, |AD| = 4 cm,")+T_(52,114,"|DB| = 6 cm ve |DE| = 6 cm’dir.")+T_(52,484,"Buna göre |BC| kaç cm’dir?",30,'font-weight="700"')+'<path d="M420 150L250 420H610zM352 258H492" class="cc"/>'+T_(410,140,"A",26)+T_(222,430,"B",26)+T_(620,430,"C",26)+T_(318,262,"D",26)+T_(504,262,"E",26)+T_(410,246,"6",24)+T_(358,206,"4",24)+T_(270,340,"6",24)+SQ([9,12,15,18,20]),
"Trigonometri":T_(52,110,"sin x + cos x = ½ olduğuna göre,",34)+T_(52,220,"sin 2x",44,'font-style="italic"')+T_(52,320,"ifadesinin değeri kaçtır?",34,'font-weight="700"')+SQ(["−¾","−½","−¼","¼","¾"]),
"Hız Problemleri":T_(52,90,"Aralarında 360 km olan A ve B kentlerinden")+T_(52,134,"iki araç aynı anda birbirine doğru yola")+T_(52,178,"çıkıyor. Hızları 70 ve 50 km/sa’tir.")+'<path d="M80 320H730M80 306V334M730 306V334M130 286h70l-14-10m14 10l-14 10M680 286h-70l14-10m-14 10l14 10" class="cc"/>'+T_(68,374,"A",28)+T_(720,374,"B",28)+T_(120,262,"70 km/sa",24)+T_(590,262,"50 km/sa",24)+T_(366,360,"360 km",24)+T_(52,470,"Kaç saat sonra karşılaşırlar?",30,'font-weight="700"')+SQ([2,"2,5",3,"3,5",4]),
"Optik":T_(52,86,"Odak uzaklığı f olan ince kenarlı merceğin")+T_(52,128,"2f uzağına bir cisim konuluyor.")+'<path d="M70 300H740M405 190Q440 300 405 410Q370 300 405 190M165 300V226l-9 14m9-14l9 14" class="cc"/>'+[165,285,525,645].map((x,i)=>`<circle cx="${x}" cy="300" r="5"/>`+T_(x-10,338,["2F","F","F","2F"][i],24)).join("")+T_(52,484,"Görüntünün boyu cismin kaç katıdır?",30,'font-weight="700"')+SQ(["¼","½",1,2,4])};
const soruS=q=>`<svg class="q" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Soru fotoğrafı"><rect width="800" height="600" fill="#e9e9ec"/><g fill="#141416" font-family="Inter,-apple-system,sans-serif"><style>.cc{fill:none;stroke:#141416;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}</style>${Q[q.konu]||T_(52,96,q.konu,40,'font-weight="700"')+T_(52,150,"Soru fotoğrafı burada görünür.",30)+SQ([1,2,3,4,5])}</g></svg>`;
const kutu=q=>`<span class="kutu" role="img" aria-label="4 tekrardan ${q.box} tamam">${[0,1,2,3].map(i=>`<i class="${i<q.box?"ok":""}"></i>`).join("")}</span>`;
V.defter=()=>{const A=DB.defter.filter(q=>!q.done),due=A.filter(q=>q.next<=BUGUN).sort((a,b)=>a.next.localeCompare(b.next)),q=due[0],S2=A.filter(x=>x!==q).sort((a,b)=>a.next.localeCompare(b.next)),ar=[1,3,7,21];
 const satir=x=>`<div class="df"><span class="tn ${x.img?"":"yok"}">${x.img?soruS(x):""}</span><span><b>${esc(x.konu)}</b><span class="k">${esc(x.sinav)} ${esc(x.ders)}</span></span><span style="text-align:right"><span class="k" style="display:block;margin-bottom:6px;color:${x.next<=BUGUN?"var(--mr)":""}">${yakin(x.next)}</span>${kutu(x)}</span></div>`;
 return `<div class="v"><div class="bas"><h1>${due.length?due.length+" soru bekliyor":"Tekrar bitti"}</h1><button class="d dar" data-a="dfEkle" aria-label="Soru ekle">${ic("arti")}Soru ekle</button></div><div class="dfg"><div>${q?`<div class="krt" id="krt">${q.img?soruS(q):`<div style="padding:40px;color:#141416">Fotoğraf yok</div>`}<canvas></canvas></div>
<div class="kb"><div><h2>${esc(q.konu)}</h2><p class="k">${esc(q.kaynak)}, ${q.soruNo}. soru</p></div><div style="flex:none;text-align:right">${kutu(q)}<p class="kk" style="margin-top:6px">${q.box<3?`Doğruysa ${ar[q.box+1]??21} gün sonra`:"Doğruysa öğrenildi"}</p></div></div>
<div class="iki"><button class="d" data-a="kalem" aria-label="Kalemle çöz" aria-pressed="false">${ic("kalem")}</button><button class="d" data-a="ksil" aria-label="Çizimi sil" hidden>${ic("x")}</button><button class="d" data-df="${q.id}|0">Yine yanlış</button><button class="d a" data-df="${q.id}|1">Doğru çözdüm</button></div>`:`<p style="max-width:26em;color:var(--mr2)">Sıradaki soru ${S2[0]?yakin(S2[0].next)+" gelecek":"yok"}.</p>`}</div>
<div><h2 style="margin:${genis()?0:36}px 0 8px">Sırada</h2>${S2.map(satir).join("")}</div></div></div>`};
S._defter=()=>{const k=$("#krt");if(!k)return;const c=$("canvas",k),r=k.getBoundingClientRect(),o=devicePixelRatio||1;c.width=r.width*o;c.height=r.height*o;const x=c.getContext("2d");x.scale(o,o);x.lineWidth=3;x.lineCap=x.lineJoin="round";x.strokeStyle="#0061d6";let on=0;const y=e=>[e.offsetX,e.offsetY];
 c.onpointerdown=e=>{on=1;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...y(e));$('[data-a="ksil"]').hidden=false};c.onpointermove=e=>{if(!on)return;x.lineWidth=e.pointerType==="pen"?1.5+e.pressure*3:3;x.lineTo(...y(e));x.stroke();x.beginPath();x.moveTo(...y(e))};c.onpointerup=()=>on=0};

/* ---------- sayfa (alttan ya da ortadan açılan) ---------- */
function sayfa(h){const d=$("#dlg");d.innerHTML=`<div class="sy">${h}</div>`;if(!d.open)d.showModal()}
const kapat=()=>$("#dlg").open&&$("#dlg").close();

/* ---------- eylemler ---------- */
const kbul=k=>{const[id,i]=k.split("|");const e=DB.exams.find(x=>x.id===id);return[e,e.mistakes[i],+i]};
const A={basla(el){const b=siradaki();seansAc({ders:b.ders,dk:dkOf(b),bid:b.id},el)},
 mola(el){seansAc({ders:"Mola",dk:10,tur:"mola"},el)},molasiz(){S.ara=false;ciz()},
 baska(){const L=planOf(BUGUN).blocks.filter(b=>!b.done),i=L.indexOf(siradaki());S.sec=L[(i+1)%L.length].id;ciz()},
 yaptim(){const b=siradaki();sonucAc({ders:b.ders,dk:dkOf(b),bid:b.id})},
 kis(){S.kis=!S.kis;$("#seans").classList.toggle("kis",S.kis)},yon(){S.yon=!S.yon;vur()},
 kucult(){S.seans.kucuk=1;$("#seans").hidden=true;ciz()},
 dur(){const s=S.seans;if(s.dur){s.ara+=Date.now()-s.dur;s.dur=0}else s.dur=Date.now();kaydetS();$("#seans .du").textContent=s.dur?"Devam et":"Duraklat";vur()},
 vazgec(){const o=S.seans;S.seans=null;kaydetS();seansCiz();if(o.tur==="mola")S.ara=false;ciz();bildir(o.tur==="mola"?"Mola geçildi":"Ders kaydedilmedi",()=>{S.seans=o;kaydetS();seansCiz()})},
 bitir(){const s=S.seans;if(s.tur==="mola"){S.seans=null;S.ara=false;kaydetS();seansCiz();return ciz()}if(!s.dur)s.dur=Date.now();s.oto=1;kaydetS();sonucAc({...s,dk:Math.max(1,Math.round(gecen(s))),sayac:1})},
 derseDon(){N=null;$("#sonuc").hidden=true;const s=S.seans;if(s.dur){s.ara+=Date.now()-s.dur;s.dur=0}kaydetS();seansCiz()},sonucKapat(){N=null;$("#sonuc").hidden=true},
 konuCal(){N.konu=!N.konu;sonucCiz()},kaydet,
 kapat,planla(el){const p=planOf(el.dataset.g);PL=structuredClone(p||{date:el.dataset.g,blocks:[],ifthen:""});planCiz()},
 planKaydet(){kapat();yap("Plan kaydedildi",()=>{DB.plan=DB.plan.filter(p=>p.date!==PL.date);DB.plan.push(PL)})},
 denEkle(el){denEkle(el.dataset.b)},
 denKaydet(){const t=SORU[E2.kind],id="n"+Date.now().toString(36);const mistakes=[];Object.keys(t).forEach(d=>[["Yanlış",0],["Boş",1]].forEach(([durum,j])=>{for(let i=0;i<E2.v[d][j];i++)mistakes.push({ders:d,grup:"Konu seç",konu:"Konu seç",tip:"",durum,adet:1,calisma:"Tekrar / Çalışma Bekliyor",soruNo:""})}));kapat();S.dt=E2.kind;yap("Deneme kaydedildi",()=>{DB.exams.push({id,kind:E2.kind,name:E2.name||"Deneme",date:BUGUN,series:"",publisher:"",note:"",scores:Object.keys(t).map(d=>({ders:d,soru:t[d],d:t[d]-E2.v[d][0]-E2.v[d][1],y:E2.v[d][0],b:E2.v[d][1]})),mistakes});if(E2.b)DB.config.pending.shift()})},
 testBasla(el){const[e,m,i]=kbul(el.dataset.k),r=el.getBoundingClientRect();kapat();seansAc({ders:m.ders,dersAd:m.ders,sc:e.kind==="AYT"?"AYT":"TYT",baslik:m.konu,alt:m.ders,dk:20,fetih:[e.id,i]},{getBoundingClientRect:()=>r})},
 konuBasla(el){const[d,g]=el.dataset.k.split("|"),r=el.getBoundingClientRect();kapat();seansAc({ders:d,dersAd:d,sc:S.ks,baslik:g,alt:S.ks+" "+d,dk:30},{getBoundingClientRect:()=>r})},
 deftere(el){const[e,m,i]=kbul(el.dataset.k);kapat();S.fsec=null;yap("Deftere alındı",()=>{const mm=DB.exams.find(x=>x.id===e.id).mistakes[i];mm.defter="d"+Date.now();DB.defter.push({id:mm.defter,img:"",soruNo:String(m.soruNo),sinav:e.kind==="AYT"?"AYT":"TYT",ders:m.ders,unite:m.grup,konu:m.konu,sinif:"",grup:m.grup,durum:m.durum,kaynak:ead(e),not:"",hk:m.hk||"",created:BUGUN,box:0,next:ekle(BUGUN,1),reviews:[],done:false,from:el.dataset.k})})},
 fcoz(el){const k=el.dataset.k;S.dolan=k;yap("Fethedildi",()=>{const[,m]=kbul(k);(m.testler??=[]).push({date:BUGUN,d:null,y:null,b:null})})},
 fgeri(el){yap("Fetih geri alındı",()=>{kbul(el.dataset.k)[1].testler.pop()})},
 fkapat(){fsecim(null)},fSira(){const c=fsiradaki();if(c)fsecim(c.id,1)},fsig(){uc(sigdirZ())},"fz+"(){const r=$("#hr").getBoundingClientRect();FM.zum(1.35,r.width/2,r.height/2)},"fz-"(){const r=$("#hr").getBoundingClientRect();FM.zum(1/1.35,r.width/2,r.height/2)},
 kopya(){const b=hbas(S.hafta),L=DB.log.filter(l=>l.date>=b&&l.date<ekle(b,7));const t=L.map(l=>`${fd(l.date)}:\n${l.items.map(i=>`${i.soru||""} ${iad(i)}${i.sonuc?` (${i.sonuc})`:""}`.trim()).join("\n")}\n${sure(l.min)}`).join("\n\n");navigator.clipboard?.writeText(t).then(()=>bildir("Hafta kopyalandı"),()=>bildir("Kopyalanamadı"))},
 kalem(el){const k=$("#krt");k.classList.toggle("kalem");const on=k.classList.contains("kalem");el.setAttribute("aria-pressed",on)},ksil(el){const c=$("#krt canvas");c.getContext("2d").clearRect(0,0,c.width,c.height);el.hidden=true},
 dfEkle(){sayfa(`<h2>Soru ekle</h2><p class="k" style="margin-bottom:16px">Fotoğraf çek ya da seç.</p><label class="d b" style="min-height:120px;border-radius:22px;background:var(--y3)">${ic("arti")}Fotoğraf<input type="file" accept="image/*" hidden></label><input class="gir" id="dk" placeholder="Konu" aria-label="Konu" style="margin-top:12px"><div class="sec" id="dd">${["Türkçe","Matematik","Geometri","Fizik","Kimya","Biyoloji"].map(d=>`<button data-dd="${d}" ${dc(d)} aria-pressed="false">${d}</button>`).join("")}</div><div class="alt2"><button class="d a" data-a="dfKaydet">Kaydet</button><button class="d" data-a="kapat">Vazgeç</button></div>`)},
 dfKaydet(){const k=$("#dk").value.trim(),d=$("#dd [aria-pressed=true]")?.dataset.dd;if(!k||!d)return bildir("Konu ve ders seç");kapat();yap("Yarın karşına çıkacak",()=>DB.defter.push({id:"d"+Date.now(),img:"",soruNo:"",sinav:"TYT",ders:d,unite:"",konu:k,sinif:"",grup:k,durum:"Yanlış",kaynak:"Elle eklendi",not:"",hk:"",created:BUGUN,box:0,next:ekle(BUGUN,1),reviews:[],done:false}))}};
document.addEventListener("click",ev=>{const t=ev.target.closest("[data-a],[data-git],[data-seg],[data-bl],[data-st],[data-enj],[data-kac],[data-hk],[data-ek],[data-kd],[data-konu],[data-kst],[data-gun],[data-hf],[data-hft],[data-df],[data-pl],[data-pa],[data-dd]");
 if(!t){if(ev.target===$("#dlg"))kapat();return}const D=t.dataset;
 if(D.a)A[D.a]?.(t);else if(D.git)git(D.git);
 else if(D.seg){const[k,v]=D.seg.split("|");S[k]=v;if(k==="ks")S.kd="";if(k==="fs"){S.z=null;S.fsec=null}if(k==="dt"&&yol()[1])return git("denemeler");ciz()}
 else if(D.bl){const b=planOf(BUGUN).blocks.find(x=>x.id===D.bl);if(b.done){const i=logOf(BUGUN)?.items.find(x=>x._b?x._b===b.id:renk(x.d)===renk(b.ders));if(i&&!i._b)i._b=b.id;const yb=k=>+(i?.sonuc.match(new RegExp("(\\d+)"+k))?.[1]||0);sonucAc({ders:b.ders,bid:b.id,dk:i?.dk??dkOf(b),soru:i?.soru??0,y:yb("Y"),b:yb("B"),duzen:1})}else{S.sec=b.id;S.ara=false;ciz();$("#main").scrollTo({top:0,behavior:"smooth"})}}
 else if(D.st){const[k,n]=D.st.split("|");N[k]=Math.max(k==="dk"?1:0,Math.min(k==="y"||k==="b"?N.soru-(k==="y"?N.b:N.y):400,N[k]+ +n));$("#n-"+k).value=N[k];netYaz()}
 else if(D.enj){(logOf(BUGUN)||{}).enerji=+D.enj;ciz()}
 else if(D.kac)kacanAc(D.kac);
 else if(D.hk){const[a,i,h]=D.hk.split("|"),[,m]=kbul(a+"|"+i);m.hk===h?delete m.hk:m.hk=h;ciz();kacanAc(a+"|"+i)}
 else if(D.ek){const[d,j,n]=D.ek.split("|"),v=E2.v[d],mx=SORU[E2.kind][d]-v[1-j];v[j]=Math.max(0,Math.min(mx,v[j]+ +n));const y=$("#dlg").scrollTop;ekCiz();$("#dlg").scrollTop=y}
 else if(D.kd!=null){S.kd=D.kd;const x=$(".ders").scrollLeft;ciz();$(".ders").scrollLeft=x}
 else if(D.konu)konuAc(D.konu);else if(D.kst){const[d,g,s]=D.kst.split("|");kapat();yap(`${g}: ${s.toLocaleLowerCase("tr")}`,()=>{DB.config.topics[S.ks+"|"+d+"|"+g]={s,u:BUGUN}})}
 else if(D.gun){S.gun=D.gun;ciz()}else if(D.hf||D.hft){S.hafta=D.hft!=null?+D.hft:Math.min(1,S.hafta+ +D.hf);S.gun=S.hafta===0?BUGUN:S.hafta>0?hbas(1):ekle(hbas(S.hafta),6);ciz();if(D.hft)$("#main").scrollTo({top:0,behavior:"smooth"})}
 else if(D.df){const[id,ok]=D.df.split("|"),q=DB.defter.find(x=>x.id===id),n=+ok?Math.min(4,q.box+1):0;yap(+ok?(n>3?"Öğrenildi":"Sonraki tekrar "+yakin(ekle(BUGUN,[1,3,7,21][n]))):"Yarın yeniden gelecek",()=>{const c=DB.defter.find(x=>x.id===id);c.reviews.push({date:BUGUN,ok:!!+ok});c.box=n;c.done=n>3;c.next=ekle(BUGUN,[1,3,7,21][n]||21)})}
 else if(D.pl){const[i,n]=D.pl.split("|"),b=PL.blocks[i];if(n==="x"){PL.blocks.splice(i,1);planCiz();bildir(b.ders+" çıktı",()=>{PL.blocks.splice(i,0,b);planCiz()})}else{const m=Math.max(10,Math.min(240,dkOf(b)+ +n));b.is=(b.is.replace(/\s*\([^)]*\)/,"")+` (${m} dk)`).trim();planCiz()}}
 else if(D.pa){PL.blocks.push({id:"bl"+Date.now().toString(36)+PL.blocks.length,ders:D.pa,is:"(1 sa)",done:false});planCiz()}
 else if(D.dd)$$("#dd button").forEach(b=>b.setAttribute("aria-pressed",b===t))});
document.addEventListener("input",ev=>{const t=ev.target;if(t.dataset.n){N[t.dataset.n]=Math.max(0,parseInt(t.value)||0);netYaz()}else if("ea"in t.dataset)E2.name=t.value});
document.addEventListener("focusin",ev=>{if(ev.target.dataset?.n)ev.target.select()});
addEventListener("hashchange",()=>{S.fsec=S.dolan?S.fsec:null;ciz()});let rw=innerWidth;addEventListener("resize",()=>{if(rw!==innerWidth){rw=innerWidth;S.z=null;ciz()}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.seans){vur();if(!S.seans.kucuk)navigator.wakeLock?.request("screen").catch(()=>{})}});
$("#nav").insertAdjacentHTML("afterbegin",NAV.map(([k,l])=>`<a href="#/${k}" data-v="${k}">${ic(k)}<span>${l}</span></a>`).join(""));
$("#mini").onclick=()=>{S.seans.kucuk=0;seansCiz();mini()};
try{S.seans=JSON.parse(localStorage.getItem("v2-odak-seans"))}catch(e){}
ciz();if(S.seans)seansCiz();
