/* ---------- IB MODU (meta/config alan "ib") ----------
   Dersler, teslimler ve TOK/EE/CAS: meta/config.ib = {dersler:[{id,ad,sv,hedef,tahmin}],teslim:[{id,ad,ders,tarih,bitti}],tok,ee,cas}.
   Sınavlar: exams içinde kind "IB": {ibDers,ders,sv,name,date,not,scores:[{ders:"Paper 1",soru:en çok,d:puan,y:0,b:0,w}],mistakes:[{ders,grup,adet:giden puan}]}.
   Yüklenince S.ibS'ye ayrılır, YKS ekranları görmez. Geçme koşulları ve çekirdek puan tablosu: ibo.org, DP passing criteria. */
S.ibS=S.ibS||[];
const ibC=()=>({dersler:[],teslim:[],...(S.cfg.ib||{})});
const ibYaz=(ad_,p,msg="Kaydedildi")=>islem(ad_,()=>cfgYaz({ib:{...ibC(),...p}}),msg);
const IBTAR="2027-04-23";// Mayıs 2027 dönemi ilk sınav günü
const IBKURS=["Turkish A: Literature","Turkish A: Language and Literature","English A: Literature","English A: Language and Literature","English B","French B","German B","Spanish B","Spanish ab initio","Business Management","Digital Society","Economics","Geography","Global Politics","History","Philosophy","Psychology","Biology","Chemistry","Computer Science","Design Technology","Environmental Systems and Societies","Physics","Sports, Exercise and Health Science","Mathematics: Analysis and Approaches","Mathematics: Applications and Interpretation","Visual Arts","Music","Theatre","Film"];
const IBRENK=["#5cb8ff","#ff9f45","#30d158","#c49bff","#ff6b8b","#ffd93d","#3fc4b1","#d9a679"];
const IBEK=["TOK","EE","CAS","IA"];
const ibKisa=a=>({"Mathematics: Analysis and Approaches":"Math AA","Mathematics: Applications and Interpretation":"Math AI","Environmental Systems and Societies":"ESS"})[a]||a.replace("Language and Literature","Lang & Lit");
const ibRenk=ad=>{const i=ibC().dersler.findIndex(d=>ibKisa(d.ad)===ad||d.ad===ad);return i<0?(IBEK.includes(ad)?"#97a1ff":""):IBRENK[i%IBRENK.length]};
const ibDers=id=>ibC().dersler.find(d=>d.id===id);
const ibBu=id=>S.ibS.filter(x=>x.ibDers===id).sort(byDate);
function ibYuz(x){const L=(x.scores||[]).filter(s=>+s.soru>0);if(!L.length)return null;return L.every(s=>+s.w>0)?L.reduce((a,s)=>a+s.d/s.soru*s.w,0)/L.reduce((a,s)=>a+ +s.w,0):L.reduce((a,s)=>a+ +s.d,0)/L.reduce((a,s)=>a+ +s.soru,0)}
const yuzde=v=>v==null?"":"%"+Math.round(v*100);
const ibNot=d=>+d.tahmin||+([...ibBu(d.id)].reverse().find(x=>x.not)?.not)||0;
const IBTAB={A:{A:3,B:3,C:2,D:2},B:{A:3,B:2,C:2,D:1},C:{A:2,B:2,C:1,D:0},D:{A:2,B:1,C:0,D:0}};
const ibCek=c=>c.tok&&c.ee?IBTAB[c.ee]?.[c.tok]??0:null;
function ibDurum(){const c=ibC(),D=c.dersler.map(d=>({...d,n:ibNot(d)})),V=D.filter(d=>d.n),cek=ibCek(c),ders=V.reduce((a,d)=>a+d.n,0),top=ders+(cek||0),tam=D.length===6&&V.length===6,E=[];
  if(c.tok==="E"||c.ee==="E")E.push("TOK ya da EE'de E var");if(V.some(d=>d.n===1))E.push("1 alınan ders var");
  if(V.filter(d=>d.n===2).length>2)E.push("İkiden çok 2 var");if(V.filter(d=>d.n<=3).length>3)E.push("Üçten çok 3 ve altı var");
  if(tam){const H=D.filter(d=>d.sv==="HL").map(d=>d.n).sort((a,b)=>b-a),L=D.filter(d=>d.sv!=="HL").map(d=>d.n),t=x=>x.reduce((a,b)=>a+b,0);
    if(H.length<3)E.push("En az üç HL ders gerekir");else if(t(H.slice(0,3))<12)E.push(`HL toplamı 12'nin altında (${t(H.slice(0,3))})`);const g=L.length===2?5:9;if(L.length>=2&&t(L)<g)E.push(`SL toplamı ${g}'${g===5?"in":"un"} altında (${t(L)})`);if(cek!=null&&top<24)E.push("Toplam 24'ün altında")}
  return{c,D,V,cek,ders,top,tam,E,hedef:c.dersler.reduce((a,d)=>a+(+d.hedef||0),0)}}
const ibTes=()=>[...ibC().teslim].sort((a,b)=>(a.bitti?1:0)-(b.bitti?1:0)||(a.tarih||"9").localeCompare(b.tarih||"9"));
const ibKac=t=>{if(!t)return"Tarih yok";const n=gunF(t);return n===0?"Bugün":n===1?"Yarın":n>0?`${n} gün kaldı`:`${-n} gün geçti`};
const ibBos='<p class="empty">Önce derslerini ekle.</p><button class="btn pri" data-ib="kur">Derslerimi seç</button>';

/* --- parçalar --- */
const ibTesSat=t=>`<div class="sr ibt${t.bitti?" ok":!t.bitti&&t.tarih&&gunF(t.tarih)<0?" gec":""}"><label class="onay"><input type="checkbox" data-ibb="${esc(t.id)}" ${t.bitti?"checked":""}><span><b>${esc(t.ad)}</b><span class="note">${esc([t.ders,t.tarih&&fd(t.tarih),!t.bitti&&ibKac(t.tarih)].filter(Boolean).join(" · "))}</span></span></label><button class="btn sm ghost" data-ibt="${esc(t.id)}">Düzenle</button></div>`;
function ibOzet(){const r=ibDurum();return `<a class="k2n" href="#brans"><div><span>Tahmini toplam${r.hedef?` · hedef ${r.hedef} + çekirdek`:""}</span><b>${r.V.length?r.top:"—"}</b><em style="color:var(--mut);font-weight:400">${r.V.length<6?`${r.V.length}/6 ders`:"/ 45"}</em></div><svg class="rg" viewBox="0 0 56 56" role="img" aria-label="45 üzerinden ${r.top}"><circle cx="28" cy="28" r="23" fill="none" stroke="var(--bg3)" stroke-width="7"/>${r.top?`<circle cx="28" cy="28" r="23" fill="none" stroke="var(--link,var(--acc))" stroke-width="7" stroke-linecap="round" stroke-dasharray="${144.5*r.top/45} 145" transform="rotate(-90 28 28)"/>`:""}</svg></a>`}
function ibYan(){const L=[...S.ibS].sort(byDate).at(-1);return ibOzet()+(L?`<a class="k2n" href="#tyt"><div><span>Son sınav · ${esc(ibKisa(L.ders))}</span><b>${L.not||yuzde(ibYuz(L))||"—"}</b><em style="color:var(--mut);font-weight:400">${esc(L.name)}</em></div></a>`:"")}
function ibPanel(m){const T=ibTes().filter(t=>!t.bitti).slice(0,3);
  m.innerHTML=`<h1>Bugün</h1><p class="sub">${esc(new Date().toLocaleDateString("tr-TR",{weekday:"long",day:"numeric",month:"long"}))}${sayac()?" · "+sayac():""}</p>${planCard()}${k2On()?"":`<div class="card">${ibYan()}</div>`}
${ibC().dersler.length||ilkVar()?"":`<section class="card"><h3>IB derslerini seç</h3><p class="note">Altı dersini, seviyesini ve hedef notunu yaz.</p><button class="btn pri" data-ib="kur">Derslerimi seç</button></section>`}
${T.length?`<section class="card"><div class="hdb"><h3>Yaklaşan teslimler</h3><a href="#ayt">Hepsi</a></div>${T.map(ibTesSat).join("")}</section>`:""}${kocPanel()}${yedekKart()}${remCard()}`}

/* --- Dersler --- */
function ibDersler(m){const r=ibDurum(),c=r.c;
  m.innerHTML=`<h1>Dersler</h1><p class="sub">Not, son sınavından ya da öğretmeninin tahmininden gelir.</p>${!c.dersler.length?ibBos:`
<section class="card ibz"><div><span class="note">Tahmini toplam</span><b class="ibb">${r.top}<i> / 45</i></b><p class="note">Dersler ${r.ders}/42${r.V.length<c.dersler.length?` (${c.dersler.length-r.V.length} dersin notu yok)`:""} · TOK ve EE ${r.cek==null?"girilmedi":r.cek+"/3"}</p></div>
<div>${r.E.length?`<div class="warn"><b>Diploma için dikkat</b><ul>${r.E.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:r.tam&&r.cek!=null?`<p class="krk">Not koşulları tamam.${c.cas?"":" CAS'i de bitirmen gerekir."}</p>`:`<p class="note">Altı dersin, TOK ve EE'nin notunu girince diploma koşullarına bakılır.</p>`}</div></section>
<div class="ibg">${r.D.map(d=>{const L=ibBu(d.id),s=L.at(-1);return `<section class="card" style="--d:${ibRenk(d.ad)}"><div class="hdb"><h3>${esc(ibKisa(d.ad))} <span class="ibs">${esc(d.sv)}</span></h3><button class="btn sm ghost" data-ibd="${esc(d.id)}">Düzenle</button></div>
<div class="ibn"><b>${d.n||"–"}</b><div><div class="ibk" role="img" aria-label="Not ${d.n||"yok"}, hedef ${d.hedef||"yok"}">${[1,2,3,4,5,6,7].map(i=>`<i class="${i<=d.n?"on":""}${i===+d.hedef?" hd":""}"></i>`).join("")}</div><span class="note">${d.hedef?(d.n?d.n>=d.hedef?`Hedefte (${d.hedef})`:`Hedefe ${d.hedef-d.n} not`:`Hedef ${d.hedef}`):"Hedef yok"}${+d.tahmin?" · tahmin":""}</span></div></div>
<p class="note">${s?`${L.length} sınav · son: ${esc(s.name)} ${yuzde(ibYuz(s))}`:"Sınav yok"}</p></section>`}).join("")}</div>
${c.dersler.length<8?'<button class="btn ghost" data-ib="ders">+ Ders ekle</button>':""}
<h2>TOK, EE ve CAS</h2><section class="card"><div class="fg">${[["tok","TOK"],["ee","EE"]].map(([k,l])=>`<label class="f">${l} notu<select data-ibc="${k}"><option value="">Henüz yok</option>${secenek(["A","B","C","D","E"],c[k])}</select></label>`).join("")}</div><label class="onay"><input type="checkbox" data-ibc="cas" ${c.cas?"checked":""}> CAS tamam</label><p class="note">TOK ve EE birlikte en çok 3 puan verir. Birinde E varsa diploma verilmez. Bu hesap yol göstermek içindir, resmî sonuç değildir.</p></section>`}`}
function ibDersAc(id){const d=id?ibDers(id):{ad:"",sv:"SL",hedef:"",tahmin:""},n=id?ibBu(id).length:0;
  pencere(id?ibKisa(d.ad):"Yeni ders",`<datalist id="ibK">${IBKURS.map(k=>`<option value="${k}">`).join("")}</datalist><label class="f">Ders<input id="ibA" list="ibK" value="${esc(d.ad)}" placeholder="ör. Physics"></label><div class="fg" style="margin-top:12px"><label class="f">Seviye<select id="ibS">${secenek(["HL","SL"],d.sv)}</select></label><label class="f">Hedef not<select id="ibH"><option value="">–</option>${secenek(["7","6","5","4","3","2","1"],String(d.hedef||""))}</select></label><label class="f">Öğretmen tahmini<select id="ibT"><option value="">Son sınavdan al</option>${secenek(["7","6","5","4","3","2","1"],String(d.tahmin||""))}</select></label></div>${n?`<p class="note">Bu derste ${n} sınav var, dersi silmek için önce onları sil.</p>`:""}`,
  {kaydet:()=>{const a=$("ibA").value.trim(),c=ibC();if(!a){toast("Ders adı gerekli");return false}if(c.dersler.some(x=>x.id!==id&&x.ad.toLocaleLowerCase("tr")===a.toLocaleLowerCase("tr"))){toast("Bu ders zaten var");return false}
    const y={id:id||uid(),ad:a,sv:$("ibS").value,hedef:+$("ibH").value||"",tahmin:+$("ibT").value||""},L=S.ibS.filter(x=>x.ibDers===id&&(x.ders!==a||x.sv!==y.sv));
    return islem("Ders",async()=>{for(const x of L){const{id:e,...v}=structuredClone(x);await yaz("exams/"+e,{...v,id:e,ders:a,sv:y.sv,mistakes:v.mistakes.map(k=>({...k,ders:a}))})}
      const T={...(S.cfg.topics||{})};if(id&&d.ad!==a)for(const k of Object.keys(T))if(k.startsWith(`IB|${d.ad}|`)){T[`IB|${a}|`+k.split("|").slice(2).join("|")]=T[k];delete T[k]}
      await cfgYaz({topics:T,ib:{...c,dersler:id?c.dersler.map(x=>x.id===id?y:x):[...c.dersler,y],teslim:c.teslim.map(t=>id&&t.ders===ibKisa(d.ad)?{...t,ders:ibKisa(a)}:t)}})},"Kaydedildi")},
   sil:id&&!n?()=>ibYaz("Ders silme",{dersler:ibC().dersler.filter(x=>x.id!==id)},"Silindi"):null})}
/* altı ders birden: ilk kurulum ve giriş turu */
const ibKurForm=()=>{const D=ibC().dersler;return `<datalist id="ibK">${IBKURS.map(k=>`<option value="${k}">`).join("")}</datalist><div class="ibf">${Array.from({length:Math.max(6,D.length)},(_,i)=>{const d=D[i]||{ad:"",sv:i<3?"HL":"SL",hedef:""};return `<div class="ibr" data-ibr="${esc(d.id||"")}"><input list="ibK" value="${esc(d.ad)}" placeholder="${i+1}. ders" aria-label="${i+1}. ders"><select aria-label="Seviye">${secenek(["HL","SL"],d.sv)}</select><select aria-label="Hedef not"><option value="">Hedef</option>${secenek(["7","6","5","4","3","2","1"],String(d.hedef||""))}</select></div>`}).join("")}</div><p class="note">Listede yoksa adını yaz. Boş satır atlanır. Hepsi sonra değişir.</p>`};
function ibKurOku(){const c=ibC(),L=[];for(const r of document.querySelectorAll("#dbody .ibr")){const[a,s,h]=[...r.querySelectorAll("input,select")].map(x=>x.value.trim()),e=ibDers(r.dataset.ibr);if(!a){if(e&&ibBu(e.id).length){toast(`${ibKisa(e.ad)} dersinde sınav var, adı boş kalamaz`);return null}continue}
    if(e&&e.ad!==a&&ibBu(e.id).length){toast(`${ibKisa(e.ad)} adını Dersler'den değiştir, sınavları var`);return null}
    if(L.some(x=>x.ad.toLocaleLowerCase("tr")===a.toLocaleLowerCase("tr"))){toast(`${a} iki kez yazılmış`);return null}L.push({id:e?.id||uid(),ad:a,sv:s,hedef:+h||"",tahmin:e?.tahmin||""})}
  return{ib:{...c,dersler:L}}}
function ibKur(){pencere("Derslerin",ibKurForm(),{kaydet:()=>{const y=ibKurOku();if(!y)return false;if(!y.ib.dersler.length){toast("En az bir ders yaz");return false}return islem("Dersler",()=>cfgYaz(y),"Kaydedildi")}})}

/* --- Sınavlar --- */
const ibSinL=(f=()=>true)=>[...S.ibS].sort(byDate).reverse().filter(f).map(x=>satirB(`data-ibs="${esc(x.id)}"`,`${esc(ibKisa(x.ders))} · ${esc(x.name)}`,[x.date&&fd(x.date),yuzde(ibYuz(x)),x.not?`not ${x.not}`:"not girilmedi"].filter(Boolean).join(" · ")));
function ibSinavlar(m){const D=ibC().dersler;if(S.ibF&&!D.some(d=>d.id===S.ibF))S.ibF="";
  m.innerHTML=`<h1>Sınavlar</h1><p class="sub">Mock, deneme ve okul sınavların. Açmak için dokun.</p>${!D.length?ibBos:`<div class="ybas" style="margin-top:14px"><button class="btn pri" data-ib="sinav">+ Sınav ekle</button></div>${S.ibS.length?`<div class="chips"><button class="chip" data-ibf="" aria-pressed="${!S.ibF}">Hepsi</button>${D.filter(d=>ibBu(d.id).length).map(d=>`<button class="chip" data-ibf="${esc(d.id)}" aria-pressed="${S.ibF===d.id}">${esc(ibKisa(d.ad))}</button>`).join("")}</div>`:""}${satirL(ibSinL(x=>!S.ibF||x.ibDers===S.ibF),"Henüz sınav yok.")}`}`}
function ibSinavAc(id){const D=ibC().dersler;if(!D.length){toast("Önce derslerini seç");ibKur();return}
  const x=id?structuredClone(S.ibS.find(s=>s.id===id)):{ibDers:S.ibF||D[0].id,name:"",date:todayS(),not:"",scores:[],mistakes:[],note:""};if(!x)return;
  const kagit=did=>{const s=ibBu(did).filter(q=>q.id!==id).at(-1),d=ibDers(did);return s?s.scores.map(k=>({ders:k.ders,soru:k.soru,d:"",w:k.w||""})):["Paper 1","Paper 2",...(/math/i.test(d?.ad||"")&&d.sv==="HL"?["Paper 3"]:[])].map(n=>({ders:n,soru:"",d:"",w:""}))};
  let K=id?x.scores.map(k=>({...k})):kagit(x.ibDers),M=x.mistakes.map(k=>({...k}));
  const gr=()=>{const a=ibDers($("ibsD").value)?.ad;return[...new Set([...S.ibS.flatMap(s=>s.mistakes),...M].filter(k=>k.ders===a||!k.ders).map(k=>k.grup).concat(Object.keys(S.cfg.topics||{}).filter(k=>k.startsWith(`IB|${a}|`)).map(k=>k.split("|").slice(2).join("|"))).filter(Boolean))]};
  const ozet=()=>{const e=$("ibsY");if(e)e.textContent=K.some(k=>+k.soru>0&&k.d!=="")?`Toplam ${yuzde(ibYuz({scores:K.filter(k=>k.d!=="").map(k=>({...k,d:+k.d,soru:+k.soru}))}))}`:"Puanları girince yüzde çıkar."};
  const ciz=()=>{$("ibsK").innerHTML=`<div class="ibp ibh"><span>Kağıt</span><span>Puan</span><span>En çok</span><span>Ağırlık %</span><span></span></div>`+K.map((k,i)=>`<div class="ibp"><input data-ik="${i}|ders" value="${esc(k.ders)}" aria-label="Kağıt"><input data-ik="${i}|d" inputmode="decimal" value="${esc(String(k.d??"").replace(".",","))}" aria-label="Puan"><input data-ik="${i}|soru" inputmode="numeric" value="${esc(k.soru||"")}" aria-label="En çok"><input data-ik="${i}|w" inputmode="decimal" value="${esc(String(k.w||"").replace(".",","))}" placeholder="–" aria-label="Ağırlık"><button type="button" class="sil" data-ikx="${i}" aria-label="Kağıdı çıkar">×</button></div>`).join("");
    $("ibsM").innerHTML=`<datalist id="ibG">${gr().map(g=>`<option value="${esc(g)}">`).join("")}</datalist>`+(M.map((k,i)=>`<div class="ibm"><input data-im="${i}|grup" list="ibG" value="${esc(k.grup)}" placeholder="Konu" aria-label="Konu"><input data-im="${i}|adet" inputmode="decimal" value="${esc(String(k.adet??"").replace(".",","))}" placeholder="Giden puan" aria-label="Giden puan"><button type="button" class="sil" data-imx="${i}" aria-label="Konuyu çıkar">×</button></div>`).join("")||'<p class="note">Puan kaybettiğin konuları yaz, Konular ekranında toplanır.</p>');ozet()};
  pencere(id?`${ibKisa(x.ders)} · ${x.name}`:"Yeni sınav",`<div class="fg"><label class="f">Ders<select id="ibsD">${D.map(d=>`<option value="${esc(d.id)}" ${d.id===x.ibDers?"selected":""}>${esc(ibKisa(d.ad))} ${esc(d.sv)}</option>`).join("")}</select></label><label class="f">Sınav adı<input id="ibsA" value="${esc(x.name)}" placeholder="ör. Mock 1"></label><label class="f">Tarih<input type="date" id="ibsT" value="${esc(x.date||"")}"></label><label class="f">Aldığın not<select id="ibsN"><option value="">Belli değil</option>${secenek(["7","6","5","4","3","2","1"],String(x.not||""))}</select></label></div>
<h3 style="margin-top:18px">Kağıtlar ve IA <span class="note" id="ibsY"></span></h3><div id="ibsK"></div><button type="button" class="btn ghost sm" id="ibsKe">+ Satır</button><p class="note">Ağırlık isteğe bağlı. Hepsine yazarsan yüzde ağırlıklı hesaplanır. Not sınırları her sınavda değişir, o yüzden notu sen girersin.</p>
<h3 style="margin-top:18px">Puan kaybettiğin konular</h3><div id="ibsM"></div><button type="button" class="btn ghost sm" id="ibsMe">+ Konu</button><label class="f" style="margin-top:14px">Not<textarea id="ibsO" rows="2">${esc(x.note||"")}</textarea></label>`,
  {kaydet:()=>{const d=ibDers($("ibsD").value),n=$("ibsA").value.trim(),h=t=>{toast(t);return false};if(!n)return h("Sınav adı gerekli");const s=v=>+String(v??"").replace(",","."),dol=k=>k.d!==""&&k.d!=null;
    const KK=K.filter(k=>(k.ders||"").trim()&&(dol(k)||+k.soru>0));for(const k of KK){if(!(s(k.soru)>0))return h(`${k.ders}: en çok puanı yaz`);if(!dol(k))return h(`${k.ders}: puanını yaz ya da satırı çıkar`);if(!(s(k.d)>=0&&s(k.d)<=s(k.soru)))return h(`${k.ders}: puan 0 ile ${k.soru} arası olmalı`);if(k.w&&!(s(k.w)>0&&s(k.w)<=100))return h(`${k.ders}: ağırlık 0 ile 100 arası olmalı`)}
    const MM=M.filter(k=>(k.grup||"").trim());if(MM.some(k=>k.adet!==""&&!(s(k.adet)>0)))return h("Giden puan sıfırdan büyük bir sayı olmalı");const nt=+$("ibsN").value||null;if(!KK.length&&!nt)return h("Puan ya da not gir");
    const yid=id||"ib-"+uid()+uid(),{id:_,...eski}=x;return islem("IB sınavı",()=>yaz("exams/"+yid,{...eski,id:yid,kind:"IB",series:"",publisher:"",ibDers:d.id,ders:d.ad,sv:d.sv,name:n,date:$("ibsT").value,not:nt,note:$("ibsO").value.trim(),scores:KK.map(k=>({ders:k.ders.trim(),soru:s(k.soru),d:s(k.d),y:0,b:0,...(k.w?{w:s(k.w)}:{})})),mistakes:MM.map(k=>({tip:"",durum:"Yanlış",calisma:CAL[0],...k,ders:d.ad,grup:k.grup.trim().replace(/\|/g,"/"),konu:k.konu||k.grup.trim(),adet:s(k.adet)||1}))}),"Kaydedildi")},
   sil:id?()=>islem("Sınav silme",()=>S.db.doc("exams/"+id).delete(),"Silindi"):null});ciz();
  $("ibsKe").onclick=()=>{K.push({ders:K.some(k=>k.ders==="IA")?"":"IA",soru:"",d:"",w:""});ciz()};$("ibsMe").onclick=()=>{M.push({grup:"",adet:""});ciz();[...document.querySelectorAll('[data-im$="|grup"]')].at(-1)?.focus()};
  $("ibsD").onchange=()=>{if(!K.some(k=>k.d!==""&&k.d!=null))K=kagit($("ibsD").value);ciz()};
  $("ibsK").oninput=ev=>{const[i,k]=(ev.target.dataset.ik||"").split("|");if(!k)return;K[i][k]=k==="ders"?ev.target.value:ev.target.value.trim().replace(",",".");ozet()};
  $("ibsM").oninput=ev=>{const[i,k]=(ev.target.dataset.im||"").split("|");if(k)M[i][k]=k==="grup"?ev.target.value:ev.target.value.trim().replace(",",".")};
  $("ibsK").onclick=ev=>{const i=ev.target.closest("[data-ikx]")?.dataset.ikx;if(i!=null){K.splice(+i,1);ciz()}};$("ibsM").onclick=ev=>{const i=ev.target.closest("[data-imx]")?.dataset.imx;if(i!=null){M.splice(+i,1);ciz()}}}

/* --- Teslimler --- */
function ibTeslimler(m){const T=ibTes(),a=T.filter(t=>!t.bitti),b=T.filter(t=>t.bitti);
  m.innerHTML=`<h1>Teslimler</h1><p class="sub">IA, EE, TOK ve CAS işlerin. Okulunun verdiği tarihi yaz.</p><div class="ybas" style="margin-top:14px"><button class="btn pri" data-ib="teslim">+ Teslim ekle</button></div>${a.length?`<div class="card">${a.map(ibTesSat).join("")}</div>`:'<p class="empty">Bekleyen teslim yok.</p>'}${b.length?`<details class="ek"><summary>Bitenler (${b.length})</summary><div class="card">${b.map(ibTesSat).join("")}</div></details>`:""}`}
function ibTesAc(id){const t=id?ibC().teslim.find(x=>x.id===id):{ad:"",ders:"",tarih:"",bitti:false};if(!t)return;
  pencere(id?t.ad:"Yeni teslim",`<datalist id="ibTL">${["IA ilk taslak","IA son teslim","EE ilk taslak","EE son teslim","TOK exhibition","TOK essay","CAS yansıması"].map(x=>`<option value="${x}">`).join("")}</datalist><label class="f">Ne teslim edilecek?<input id="ibtA" list="ibTL" value="${esc(t.ad)}" placeholder="ör. IA ilk taslak"></label><div class="fg" style="margin-top:12px"><label class="f">Ders<select id="ibtD"><option value="">Yok</option>${secenek([...new Set([...ibC().dersler.map(d=>ibKisa(d.ad)),"TOK","EE","CAS",t.ders].filter(Boolean))],t.ders)}</select></label><label class="f">Tarih<input type="date" id="ibtT" value="${esc(t.tarih||"")}"></label></div>`,
  {kaydet:()=>{const a=$("ibtA").value.trim();if(!a){toast("Ne teslim edileceğini yaz");return false}const y={...t,id:id||uid(),ad:a,ders:$("ibtD").value,tarih:$("ibtT").value},L=ibC().teslim;return ibYaz("Teslim",{teslim:id?L.map(x=>x.id===id?y:x):[...L,y]})},
   sil:id?()=>ibYaz("Teslim silme",{teslim:ibC().teslim.filter(x=>x.id!==id)},"Silindi"):null})}

/* --- Konular --- */
function ibKonular(m){const G=new Map();for(const x of S.ibS)for(const k of x.mistakes){const a=x.ders+"|"+k.grup;if(!G.has(a))G.set(a,{ders:x.ders,grup:k.grup,p:0,n:0});const g=G.get(a);g.p+=+k.adet||0;g.n++}
  for(const k of Object.keys(S.cfg.topics||{}))if(k.startsWith("IB|")){const[,d,...g]=k.split("|"),a=d+"|"+g.join("|");if(!G.has(a))G.set(a,{ders:d,grup:g.join("|"),p:0,n:0})}
  const B={};[...G.values()].sort((a,b)=>b.p-a.p).forEach(g=>(B[g.ders]=B[g.ders]||[]).push(g));const T=L=>L.reduce((a,g)=>a+g.p,0),F=v=>v.toLocaleString("tr-TR",{maximumFractionDigits:1});
  m.innerHTML=`<h1>Konular</h1><p class="sub">Sınavlarda puan kaybettiğin konular. En çok kaybettiren üstte.</p>${Object.keys(B).length?`<div class="tmap" style="margin-top:14px">${Object.entries(B).sort((a,b)=>T(b[1])-T(a[1])).map(([d,L])=>`<div class="card"><h3>${esc(ibKisa(d))} <span class="note">· ${F(T(L))} puan gitti</span></h3>${L.map(g=>{const k=`IB|${d}|${g.grup}`,i=sidx((S.cfg.topics||{})[k]);return `<div class="trow"><div><div class="tn">${esc(g.grup)}</div><div class="tc">${g.p?`${F(g.p)} puan, ${g.n} sınavda`:"kayıp yok"}</div></div><select class="stsel ${i<0?"st-x":"st-"+i}" data-tst="${esc(k)}" aria-label="Konu durumu"><option value="">Durum yok</option>${ST.map((x,j)=>`<option ${j===i?"selected":""}>${x}</option>`).join("")}</select></div>`}).join("")}</div>`).join("")}</div>`:'<p class="empty">Henüz konu yok. Sınav eklerken puan kaybettiğin konuları yaz.</p>'}`}

/* --- ajanda satırından ders bulma --- */
const IBAD=[[/fizik/,"physics"],[/kimya/,"chemistry"],[/biyoloji|\bbio\b|\bbiyo\b/,"biology"],[/matematik|\bmat\b/,"mathematics"],[/ekonomi/,"economics"],[/tarih/,"history"],[/coğrafya/,"geography"],[/psikoloji/,"psychology"],[/felsefe/,"philosophy"],[/işletme/,"business"],[/bilgisayar/,"computer"],[/ingilizce/,"english"],[/türkçe|edebiyat/,"turkish"],[/almanca/,"german"],[/fransızca/,"french"],[/ispanyolca/,"spanish"]];
function ibDersBul(b){const u=[...b.matchAll(/[a-zçğıöşü]+/g)].map(x=>x[0]);IBAD.forEach(([r,k])=>{if(r.test(b))u.push(k)});const ek=IBEK.find(k=>u.includes(k.toLowerCase())&&k!=="IA"||k==="IA"&&u.length<=2&&u.includes("ia"));
  let iyi="",p=0;for(const d of ibC().dersler){const W=(d.ad+" "+ibKisa(d.ad)).toLowerCase().match(/[a-zçğıöşü]+/g)||[];let n=0;for(const x of new Set(u))if(W.some(w=>x.length>3?w.startsWith(x.slice(0,Math.max(4,x.length-1))):w===x&&!["and","the","lit"].includes(x)))n++;if(n>p){p=n;iyi=ibKisa(d.ad)}}
  return iyi||ek||""}

/* --- olaylar --- */
document.addEventListener("click",ev=>{const t=ev.target.closest("button");if(!t)return;const d=t.dataset;
  if(d.ib)({kur:ibKur,ders:()=>ibDersAc(""),sinav:()=>ibSinavAc(""),teslim:()=>ibTesAc("")})[d.ib]?.();else if(d.ibd)ibDersAc(d.ibd);else if(d.ibs)ibSinavAc(d.ibs);else if(d.ibt)ibTesAc(d.ibt);else if(d.ibf!=null){S.ibF=d.ibf;render()}});
document.addEventListener("change",ev=>{const t=ev.target,d=t.dataset||{};
  if(d.ibb)ibYaz("Teslim",{teslim:ibC().teslim.map(x=>x.id===d.ibb?{...x,bitti:t.checked}:x)},t.checked?"Bitti":"Geri açıldı");
  else if(d.ibc)ibYaz("TOK, EE, CAS",{[d.ibc]:d.ibc==="cas"?t.checked:t.value});
  else if(d.al!=null)document.querySelectorAll("#dbody [data-alg]").forEach(e=>{e.hidden=(e.dataset.alg==="ib")!==(t.value==="ib")})});
