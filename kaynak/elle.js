/* ---------- ELLE DÜZENLEME (CORPUS Solo) ----------
   Uygulamadaki her kaydın elle eklenip değiştirildiği, silindiği ekranlar. */
const simdi=()=>new Date().toISOString();
const kapat=()=>{$("dlg").close();$("dfoot").onclick=null};
const yaz=(p,d)=>S.db.doc(p).set({...d,updatedAt:simdi(),updatedBy:"solo"});
const cfgYaz=patch=>S.db.doc("meta/config").set({...S.cfg,...patch,updatedAt:simdi()});
async function islem(ad,fn,mesaj){try{const r=await solo.grup(ad,fn);if(mesaj)toast(mesaj);return r!==false}catch(e){console.error(e);toast("Kaydedilemedi: "+(e?.message||"hata"));return false}}
// Ortak pencere. kaydet() false dönerse açık kalır.
function pencere(baslik,govde,{kaydet,sil,etiket="Kaydet",silEtiket="Sil",vazEtiket="",vazgec}={}){
  $("dtitle").textContent=baslik;$("dbody").innerHTML=govde;
  $("dfoot").innerHTML=`${sil?`<button type="button" class="btn danger" id="pnSil">${silEtiket}</button>`:""}<span style="flex:1"></span><button type="button" class="btn ghost" id="pnVaz">${vazEtiket||(kaydet?"Vazgeç":"Kapat")}</button>${kaydet?`<button type="button" class="btn pri" id="pnKay">${etiket}</button>`:""}`;
  $("dfoot").onclick=async ev=>{const t=ev.target.closest("button");if(!t)return;
    if(t.id==="pnVaz"){kapat();vazgec?.();return}
    if(t.id==="pnSil"){if(!t.dataset.sure){t.dataset.sure=1;t.textContent="Emin misin?";return}t.disabled=true;if(await sil()!==false)kapat();else t.disabled=false;return}
    if(t.id==="pnKay"){t.disabled=true;const r=await kaydet();t.disabled=false;if(r!==false)kapat()}};
  if(!$("dlg").open)$("dlg").showModal();$("dbody").scrollTop=0;
}
async function geriAl(g,sonra){
  const yap=async()=>{try{await solo.geriAl(g);if(sonra)await sonra();$("toast").style.display="none";solo.son=null;toast("Geri alındı");render()}catch(e){toast("Geri alınamadı: "+(e?.message||""));return false}};
  if(!solo.cakisir(g))return yap();
  pencere("Bu kayıt sonra yine değişti",`<p>Geri alırsan, bu işlemden sonra aynı kayıtta yaptığın değişiklikler de silinir.</p>`,{kaydet:yap,etiket:"Yine de geri al"});
}
const secenek=(L,v)=>L.map(x=>`<option ${x===v?"selected":""}>${esc(x)}</option>`).join("");
const dersler=(...ek)=>ib()?[...new Set([...ibC().dersler.map(d=>ibKisa(d.ad)),"TOK","EE",...ek].filter(Boolean))]:[...new Set([...Object.keys(DCOL).filter(d=>!["Problemler","Sosyal"].includes(d)),...S.exams.flatMap(e=>e.mistakes.map(m=>m.ders)),...ek].filter(Boolean))];
async function fotoYukle(f){const a=await claude.use("assets");if(!a)throw new Error("Fotoğraf yüklenemiyor");return(await a.upload(f)).id}

/* --- deneme penceresindeki yanlış kartları --- */
function ykart(x,i){
  const al=(k,l,ek="")=>`<label class="f">${l}<input data-m="${i}" data-k="${k}" value="${esc(x[k]??"")}" ${ek}></label>`;
  return `<details class="yk" data-yi="${i}" ${x._ac?"open":""}><summary><div><b>${esc(x.konu||x.grup||"Yeni yanlış")}</b><span class="note">${esc([x.ders,x.soruNo&&"Soru "+x.soruNo,x.durum,+x.adet>1&&"×"+x.adet,x.defter&&"defterde"].filter(Boolean).join(" · "))}</span></div>${hkB(x.hk)}</summary>
<div class="fg">${al("ders","Ders",'list="dlD"')}<label class="f">Konu grubu<input list="dlG${i}" data-m="${i}" data-k="grup" value="${esc(x.grup)}"><datalist id="dlG${i}">${groupsFor(x.ders).map(g=>`<option value="${esc(g)}">`).join("")}</datalist></label>${al("konu","Konu")}${al("soruNo","Soru no",'inputmode="numeric"')}
<label class="f">Durum<select data-m="${i}" data-k="durum">${secenek(["Yanlış","Boş"],x.durum)}</select></label>
<label class="f">Adet<input type="number" min="1" data-m="${i}" data-k="adet" value="${esc(x.adet)}"></label>
<label class="f">Hata kodu ${hkSel(`data-m="${i}" data-k="hk"`,x.hk)}</label>
<label class="f">Hata tipi<select data-m="${i}" data-k="tip"><option value="">Yok</option>${secenek(TIPS,x.tip)}</select></label>
<label class="f">Çalışma<select data-m="${i}" data-k="calisma">${secenek(CAL,x.calisma||CAL[0])}</select></label></div>
<p style="margin:0 0 6px"><b>Çözülen testler</b> <span class="note">Fetihte bir kare = bir test</span></p>
${(x.testler||[]).map((t,j)=>`<div class="yt"><input type="date" data-yt="${i}|${j}|date" value="${esc(t.date||"")}" aria-label="Test tarihi">${[["d","Doğru"],["y","Yanlış"],["b","Boş"]].map(([k,l])=>`<input type="number" min="0" data-yt="${i}|${j}|${k}" value="${esc(t[k]??"")}" placeholder="${l[0]}" aria-label="${l}">`).join("")}<button type="button" class="sil" data-yts="${i}|${j}" aria-label="Testi sil">×</button></div>`).join("")}
<button type="button" class="btn ghost sm" data-yte="${i}">+ Test ekle</button>
<div class="ykb"><button type="button" class="btn ghost sm" data-yy="${i}|-1" ${i?"":"disabled"}>Yukarı</button><button type="button" class="btn ghost sm" data-yy="${i}|1" ${i<ED.mistakes.length-1?"":"disabled"}>Aşağı</button>${x.defter?`<button type="button" class="btn ghost sm" data-ydf="${i}">Defterden Fetihe geri al</button>`:""}<span style="flex:1"></span><button type="button" class="btn danger sm" data-mdel="${i}">Sil</button></div></details>`}
function ykTik(t){const M=ED.mistakes,d=t.dataset;const ciz=()=>{readEd();drawEd()};
  if(d.yfs!=null){delete M[+d.yfs].img;ciz();return true}
  if(d.yte!=null){const m=M[+d.yte];(m.testler=m.testler||[]).push({date:todayS(),d:null,y:null,b:null});ciz();return true}
  if(d.yts!=null){const[i,j]=d.yts.split("|");M[+i].testler.splice(+j,1);ciz();return true}
  if(d.ydf!=null){delete M[+d.ydf].defter;ciz();return true}
  if(d.yy!=null){const[i,y]=d.yy.split("|").map(Number);const[m]=M.splice(i,1);M.splice(i+y,0,m);ciz();$("dbody").querySelector(`[data-yi="${i+y}"]`)?.scrollIntoView({block:"nearest"});return true}
  return false}
$("dlg").addEventListener("toggle",ev=>{const k=ev.target.dataset?.yi;if(k==null||!ED)return;const m=ED.mistakes[+k];if(m)m._ac=ev.target.open?1:0;const im=ev.target.querySelector("img[data-ysrc]");if(ev.target.open&&im){const y=document.createElement("img");y.alt=im.alt;y.src="/_blob/"+im.dataset.ysrc;im.replaceWith(y)}},true);
$("dlg").addEventListener("input",ev=>{const v=ev.target.dataset.yt;if(!v||!ED)return;const[i,j,k]=v.split("|");ED.mistakes[+i].testler[+j][k]=k==="date"?ev.target.value:ev.target.value===""?null:+ev.target.value});
$("dlg").addEventListener("change",async ev=>{const t=ev.target;if(!ED||t.type!=="file"||!t.files.length)return;const ed=ED,F=[...t.files],k=t.dataset.yf;if(k==null&&t.id!=="yToplu")return;
  let n=0;for(const f of F){toast(F.length>1?`${++n}/${F.length} yükleniyor…`:"Yükleniyor…");
    try{const id=await fotoYukle(f);if(ED!==ed)return;if(k!=null){const m=ed.mistakes[+k];if(m){m.img=id;delete m.cozum;delete m.cozumAt;delete m.czid}}else{const s=ed.mistakes.at(-1);ed.mistakes.push({ders:s?.ders||ed.scores[0]?.ders||"",grup:"",konu:"",soruNo:"",tip:"",durum:"Yanlış",adet:1,calisma:CAL[0],img:id,_ac:1})}}
    catch(e){toast("Yüklenemedi: "+(e?.message||""));if(ED!==ed)return}}
  readEd();drawEd();toast(F.length>1?F.length+" fotoğraf eklendi":"Fotoğraf eklendi")});
function yanlisAc(eid,i){if(!S.exams.some(e=>e.id===eid))return;openExam(eid);const m=ED.mistakes[+i];if(!m)return;m._ac=1;drawEd();requestAnimationFrame(()=>$("dbody").querySelector(`[data-yi="${+i}"]`)?.scrollIntoView({block:"start"}))}

/* --- defter --- */
function dfEkHTML(q,var_){return `${var_?`<div class="fg"><label class="f">Sıradaki tekrar<input type="date" data-dfx="next" value="${esc(q.next||"")}"></label><label class="f">Doğru tekrar sayısı<select data-dfx="box">${[0,1,2,3,4].map(n=>`<option ${n===(q.box||0)?"selected":""}>${n}</option>`).join("")}</select></label></div><label class="onay"><input type="checkbox" data-dfx="done" ${q.done?"checked":""}> Öğrenildi, tekrar sorma</label>`:""}`}
function dfEkOku(el,q,var_){if(el.dataset.img!=null){const y=el.dataset.img;if(y!==(q.img||"")){q.img=y;if(var_){delete var_.cozum;delete var_.cozumAt}delete q.cozum;delete q.cozumAt}}
  if(!var_)return;const v=k=>el.querySelector(`[data-dfx="${k}"]`);q.done=v("done").checked;q.box=+v("box").value;q.next=q.done?null:v("next").value||addDays(todayS(),1)}
$("dlg").addEventListener("change",async ev=>{const t=ev.target;if(t.dataset.dff==null||!t.files?.length)return;const el=t.closest(".dfe"),st=el.querySelector("[data-dfst]");st.textContent="Yükleniyor…";
  try{const id=await fotoYukle(t.files[0]);el.dataset.img=id;el.querySelector(":scope>img")?.remove();const im=document.createElement("img");im.alt="Soru görseli";im.src="/_blob/"+id;el.prepend(im);st.textContent="Kaydet'e basınca değişir"}catch(e){st.textContent="Yüklenemedi: "+(e?.message||"")}});
$("dlg").addEventListener("click",ev=>{const t=ev.target.closest("[data-dffs]");if(!t)return;const el=t.closest(".dfe");el.dataset.img="";el.querySelector(":scope>img")?.remove();el.querySelector("[data-dfst]").textContent="Kaydet'e basınca kalkar"});
// Defterden silinen soru denemedeyse Fetihte yeniden görünür
async function dfSil(id){await solo.grup("Defterden silme",async()=>{for(const e of S.exams)if(e.mistakes.some(m=>m.defter===id)){const c=structuredClone(e);c.mistakes.forEach(m=>{if(m.defter===id)delete m.defter});await yaz("exams/"+e.id,c)}await S.db.doc("defter/"+id).delete()})}

/* --- ajanda günü: okunan değerleri elle düzeltme --- */
const AJE=[["min","Toplam süre (dk)"],["soruTop","Toplam soru"],["videoTop","Konu / video (dk)"]];
function ajElleHTML(d){let e=d?.elle;
  if(d&&!e){const o=parseAgenda(`${fmtHead(d.date)}\n${(d.lines||[]).join("\n")}`,+d.date.slice(0,4))[0]||{};e={};AJE.forEach(([k])=>{if(d[k]!=null&&d[k]!==(o[k]??null))e[k]=d[k]});if((d.note||"")!==(o.note||""))e.note=d.note||"";if(!!d.off!==!!o.off)e.off=!!d.off}
  e=e||{};return `<details class="ek" ${Object.keys(e).length?"open":""}><summary>Elle düzelt</summary><p class="note">Boş bıraktığın alan yukarıdaki satırlardan hesaplanır.</p><div class="fg">${AJE.map(([k,l])=>`<label class="f">${l}<input type="number" min="0" id="aje-${k}" value="${esc(e[k]??"")}"></label>`).join("")}
<label class="f">Enerji<select id="aje-en"><option value="">Girilmedi</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${d?.enerji===n?"selected":""}>${n} · ${ENL[n]}</option>`).join("")}</select></label>
<label class="f">Çalışılmayan gün<select id="aje-off"><option value="">Satırlardan</option><option value="1" ${e.off===true?"selected":""}>Evet</option><option value="0" ${e.off===false?"selected":""}>Hayır</option></select></label>
<label class="f">Gün notu<input id="aje-note" value="${esc(e.note||"")}"></label></div></details>`}
function ajElleUygula(x,e){for(const k in e)x[k]=e[k];x.elle=e}
function ajElleOku(x){const e={};AJE.forEach(([k])=>{const v=$("aje-"+k).value;if(v!=="")e[k]=+v});const n=$("aje-note").value.trim(),o=$("aje-off").value;if(n)e.note=n;if(o)e.off=o==="1";if(Object.keys(e).length)ajElleUygula(x,e);const en=+$("aje-en").value;if(en)x.enerji=en;else delete x.enerji}

/* --- konu: ad, durum, not, gizleme, birleştirme --- */
function konuAc(key){
  const[sc,ders,grup]=key?key.split("|"):[S.kScope,"",""];const t=key?tget(sc,ders,grup)||{}:{};
  const ilgili=(d,g)=>S.exams.filter(e=>(e.kind==="AYT")===(sc==="AYT")&&e.mistakes.some(m=>m.ders===d&&m.grup===g));
  const L=key?ilgili(ders,grup):[],n=L.reduce((a,e)=>a+e.mistakes.filter(m=>m.ders===ders&&m.grup===grup).length,0);
  const temiz=()=>{const T={...(S.cfg.topics||{})};delete T[key];return{topics:T,gizli:(S.cfg.gizli||[]).filter(x=>x!==key)}};
  pencere(key?grup:"Yeni konu",`<datalist id="kdG">${groupsFor(ders).map(g=>`<option value="${esc(g)}">`).join("")}</datalist><div class="fg">
<label class="f">Ders<select id="kdD">${key?"":'<option value="">Seç</option>'}${secenek(dersler(ders),ders)}</select></label><label class="f">Konu adı<input id="kdA" list="kdG" value="${esc(grup)}"></label>
<label class="f">Durum<select id="kdS"><option value="">Durum yok</option>${secenek(ST,t.s)}</select></label></div><label class="f">Not<input id="kdN" value="${esc(t.n||"")}"></label>
<label class="onay"><input type="checkbox" id="kdH" ${(S.cfg.gizli||[]).includes(key)?"checked":""}> Fetihte ve panoda gösterme</label>
${key?`<p class="note">${n?`${n} yanlış bu konuda. Adı değişince hepsi taşınır. Var olan bir konunun adını yazarsan ikisi birleşir.`:"Bu konuda kayıtlı yanlış yok."}</p>`:""}`,
  {kaydet:()=>{const d=$("kdD").value,g=$("kdA").value.trim().replace(/\|/g,"/");if(!d||!g){toast("Ders ve konu adı gerekli");return false}
    const y=tk(sc,d,g),c=temiz(),eski=y!==key?(S.cfg.topics||{})[y]:null;const s=$("kdS").value||eski?.s,no=$("kdN").value.trim()||eski?.n;if(s||no)c.topics[y]={...(s?{s}:{}),...(no?{n:no}:{}),u:todayS()};else if(!key)c.topics[y]={s:"Bilmiyorum",u:todayS()};
    c.gizli=c.gizli.filter(x=>x!==y);if($("kdH").checked)c.gizli.push(y);
    return islem("Konu düzenleme",async()=>{if(key&&y!==key){for(const e of L){const k=structuredClone(e);k.mistakes.forEach(m=>{if(m.ders===ders&&m.grup===grup){m.ders=d;m.grup=g}});await yaz("exams/"+e.id,k)}
        for(const q of S.defter.filter(q=>q.ders===ders&&q.grup===grup&&(q.sinav==="AYT")===(sc==="AYT")))await yaz("defter/"+q.id,{...structuredClone(q),ders:d,grup:g})}await cfgYaz(c)},"Kaydedildi")},
   sil:key&&!n?()=>islem("Konu silme",()=>cfgYaz(temiz()),"Silindi"):null});
}

/* --- plan --- */
const ONERI=[["Geometri",""],["Defter tekrarı",""],["AYT Matematik",""],["Problem",""],["TYT Fizik",""],["AYT Fizik",""],["AYT Kimya",""],["Coğrafya",""],["AYT Biyoloji",""],["TYT Matematik",""],["Fetih testi",""],["Türkçe / Paragraf",""]];
const ONERI_EA=ONERI.map(([d,w])=>[{"AYT Fizik":"AYT Edebiyat","AYT Kimya":"AYT Tarih","AYT Biyoloji":"AYT Coğrafya"}[d]||d,w]);
const oneriL=()=>ib()?[...ibC().dersler.map(d=>[ibKisa(d.ad),""]),["Defter tekrarı",""],["Past paper",""]]:S.cfg.oneri?S.cfg.oneri.map(o=>[o.d,o.w||""]):ea()?ONERI_EA:ONERI;
/* Alan değişince elle düzenlenmiş çalışma listesindeki AYT dersleri de değişir. Diğer satırlar ve kayıtlar kalır. */
function alanYama(a){const y={alan:a},son=ib()?S.cfg.alanYks||"say":ea()?"ea":"say";if(a==="ib"){y.alanYks=son;return y}if(a===son)return y;const[cik,gir]=a==="ea"?[AYTFEN,AYTEA]:[AYTEA,AYTFEN];
  if(S.cfg.planDers)y.planDers=[...new Set([...S.cfg.planDers.filter(d=>!cik.includes(d)),...gir])];
  if(S.cfg.oneri)y.oneri=[...S.cfg.oneri.filter(o=>!cik.includes(o.d)&&!gir.includes(o.d)),...gir.map(d=>({d,w:""}))];return y}
const alanSec=()=>`<label class="f">Alanın<select data-al><option value="say">Sayısal</option><option value="ea" ${ea()?"selected":""}>Eşit Ağırlık</option><option value="ib" ${ib()?"selected":""}>IB Diploma</option></select></label>`;
const pDers=(...ek)=>ib()?[...new Set([...ibC().dersler.map(d=>ibKisa(d.ad)),...IBEK,"Past paper","Defter tekrarı","Diğer",...ek].filter(Boolean))]:[...new Set([...(S.cfg.planDers||(ea()?PDERS_EA:PDERS)),...ek].filter(Boolean))];
function planEdit(ds){
  const kayit=S.plans.find(p=>p.date===ds),p=structuredClone(planOf(ds)||{date:ds,blocks:[],ifthen:""});let B=p.blocks||[];
  const satir=(b,i)=>`<div class="sr"><div class="al"><select data-pb="${i}|ders" aria-label="Ders">${secenek(pDers(b.ders),b.ders)}</select><input data-pb="${i}|is" value="${esc(b.is||"")}" placeholder="Ne? ör. s. 40–60" aria-label="Yapılacak iş"><label class="onay"><input type="checkbox" data-pb="${i}|done" ${b.done?"checked":""}> Bitti</label></div><div class="dg"><button type="button" class="sil" data-pv="${i}|-1" ${i?"":"disabled"} aria-label="Yukarı al">↑</button><button type="button" class="sil" data-pv="${i}|1" ${i<B.length-1?"":"disabled"} aria-label="Aşağı al">↓</button><button type="button" class="sil" data-pv="${i}|0" aria-label="Dersi çıkar">×</button></div></div>`;
  const ciz=()=>{$("plRows").innerHTML=B.map(satir).join("")||'<p class="empty">Henüz ders yok.</p>'};
  pencere("Plan",`<label class="f">Gün<input type="date" id="plG" value="${esc(ds)}"></label><div id="plRows"></div><button type="button" class="btn ghost sm" id="plAdd" style="margin-top:10px">+ Ders</button>
<label class="f" style="margin-top:14px">Eğer–o zaman<input id="plIf" value="${esc(p.ifthen||"")}" placeholder="ör. Kahvaltıdan sonra önce geometri kitabını açarım"></label>${kayit?"":p.auto?'<p class="note">Bu günün planı yok. Son planın kopyası gösteriliyor.</p>':""}`,
  {kaydet:()=>{const y=$("plG").value;if(!y){toast("Gün seç");return false}if(y!==ds&&S.plans.some(x=>x.date===y)&&!planEdit.emin){planEdit.emin=1;toast("O günün planı var. Üzerine yazmak için yine Kaydet'e bas");return false}planEdit.emin=0;const{auto,...k}=p;
    return islem("Plan",()=>S.db.doc("plan/"+y).set({...k,date:y,blocks:B.map(b=>({...b,id:b.id||uid(),is:(b.is||"").trim(),done:!!b.done})),ifthen:$("plIf").value.trim(),updatedAt:simdi()}),"Plan kaydedildi")},
   sil:kayit?()=>islem("Plan silme",()=>S.db.doc("plan/"+ds).delete(),"Plan silindi"):null});
  planEdit.emin=0;ciz();
  $("plAdd").onclick=()=>{B.push({id:uid(),ders:pDers().find(d=>!B.some(b=>b.ders===d))||pDers()[0],is:"",done:false});ciz()};
  $("plRows").oninput=ev=>{const v=ev.target.dataset.pb;if(!v)return;const[i,k]=v.split("|");B[+i][k]=k==="done"?ev.target.checked:ev.target.value};
  $("plRows").onclick=ev=>{const v=ev.target.closest("[data-pv]")?.dataset.pv;if(!v)return;const[i,y]=v.split("|").map(Number);const[b]=B.splice(i,1);if(y)B.splice(i+y,0,b);ciz()};
}

/* --- YÖNETİM --- */
const YON={alan:["Alan","Sayısal, Eşit Ağırlık ya da IB"],tema:["Tema","Orman, Okyanus, Peri Tozu, Apple Koyu"],sorun:["Sorun bildir","Bozuk bir şey ya da önerin varsa yaz"],hedef:["Hedef ve sınav tarihi","Ders ders hedef net, kalan gün"],tur:["Giriş turu","Paneller ne işe yarar"],denemeler:["Denemeler","Netler, yanlışlar"],ajanda:["Ajanda günleri","Satırlar, süre, enerji"],planlar:["Planlar","Her günün dersleri"],defter:["Defter soruları","Tekrar tarihi, yazılı hali, not"],tipler:["Soru tipleri","Neden, ipucu, örnek sorular"],
seriler:["Branş serileri","Ekle, sırala, sil"],hatirlatma:["Hatırlatmalar","Ekle, düzenle, takvime aktar"],bildirim:["Bildirimler","Sabah, akşam, deneme günü, koç"],bekleyen:["Eklenecek denemeler","Çözdüğün, henüz girmediğin"],liste:["Çalışma listesi","Plandaki dersler ve öneriler"],fetih:["Fetih ayarı","Başlangıç tarihi, gizli konular"],yz:["Yapay zekâ bağlantısı","Claude ya da benzerini bağla"],
gecmis:["Son işlemler","Geri al"],yedek:["Yedek","İndir, geri yükle"],ham:["Ham kayıtlar","Verinin kendisini düzenle"],hesap:["Hesap ve gizlilik","Şifre, metinler, hesap silme"]};
const satirL=(L,bos)=>L.length?`<div class="yl">${L.join("")}</div>`:`<p class="empty">${bos}</p>`;
const satirB=(attr,b,s)=>`<button type="button" ${attr}><div><b>${b}</b><span>${s}</span></div></button>`;
const YCOL={exams:"Denemeler",log:"Ajanda",plan:"Planlar",defter:"Defter",tipler:"Soru tipleri",meta:"Ayarlar"};
const ad=(c,id,v)=>c==="exams"?(v?label({...v,id}):id):c==="log"?"Ajanda "+fd(id):c==="plan"?"Plan "+fd(id):c==="defter"?"Defter: "+(v?.konu||"soru"):c==="tipler"?"Soru tipi: "+(v?.tip||""):id==="config"?"Ayarlar":c+"/"+id;
function vYonet(m){
  const y=YON[S.yon]&&!(ib()&&["liste","tipler","seriler","fetih","bekleyen"].includes(S.yon))?S.yon:"";const ara=S.yAra||"";const uy=t=>!ara||t.toLocaleLowerCase("tr").includes(ara.toLocaleLowerCase("tr"));
  if(!y){const g=(b,L)=>`<h2>${b}</h2><div class="yl">${b==="Kayıtlar"&&ib()?[["brans","IB dersleri","Seviye, hedef, TOK, EE, CAS"],["ayt","Teslimler","IA, EE, TOK, CAS tarihleri"]].map(([k,a,s])=>`<a class="ylb" href="#${k}"><div><b>${a}</b><span>${s}</span></div></a>`).join(""):""}${L.filter(k=>!ib()||!["liste","tipler","seriler","fetih","bekleyen"].includes(k)).map(k=>`<a class="ylb" href="#yonet/${k}"><div><b>${YON[k][0]}</b><span>${YON[k][1]}</span></div></a>`).join("")}</div>`;
    m.innerHTML=`<h1>Yönetim</h1><p class="sub">Buradaki her şeyi elle ekleyebilir, değiştirebilir, silebilirsin.</p>${g("Kayıtlar",["denemeler","ajanda","planlar","defter","tipler"])}${g("Ayarlar",["alan","tema","hedef","hatirlatma","bildirim","bekleyen","liste","seriler","fetih","yz","tur"])}${g("Güvenlik",["gecmis","yedek","hesap","sorun"])}<details class="ek" id="yGel"><summary>Gelişmiş</summary><p class="note">Emin değilsen buraya dokunma. Önce yedek al.</p><div class="yl"><a class="ylb" href="#yonet/ham"><div><b>${YON.ham[0]}</b><span>${YON.ham[1]}</span></div></a></div></details>`;return}
  let h="",bas="";const arama=`<input type="search" id="yAra" value="${esc(ara)}" placeholder="Ara" aria-label="Ara">`;
  if(y==="denemeler"&&ib()){bas=`<button class="btn pri" data-ib="sinav">+ Sınav ekle</button>${arama}`;h=satirL(ibSinL(x=>uy(ibKisa(x.ders)+" "+x.name)),"Sınav yok.")}else if(y==="denemeler"){bas=`<button class="btn pri" id="yYeni">+ Deneme ekle</button><button class="btn ghost" id="yKarne">Karneden ekle</button>${arama}`;h=satirL([...S.exams].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).filter(e=>uy(label(e)+" "+(e.publisher||""))).map(e=>satirB(`data-open="${esc(e.id)}"`,esc(label(e)),`${f2(exNet(e))} net · ${e.mistakes.length} yanlış kaydı`)),"Deneme yok.")}
  if(y==="ajanda"){bas=`<button class="btn pri" id="yYeni">+ Gün ekle</button><button class="btn ghost" id="yToplu2">Metin yapıştır</button>${arama}`;h=satirL([...S.log].sort((a,b)=>b.date.localeCompare(a.date)).filter(d=>uy(fd(d.date)+" "+(d.lines||[]).join(" "))).map(d=>satirB(`data-yaj="${esc(d.date)}"`,`${fd(d.date)} ${dayName(d.date)}`,`${daySoru(d)} soru · ${hm(d.min)}${d.enerji?" · enerji "+d.enerji:""}`)),"Gün yok.")}
  if(y==="planlar"){bas=`<button class="btn pri" id="yYeni">+ Plan ekle</button>`;h=satirL([...S.plans].sort((a,b)=>b.date.localeCompare(a.date)).map(p=>satirB(`data-ypl="${esc(p.date)}"`,`${fd(p.date)} ${dayName(p.date)}`,`${(p.blocks||[]).length} ders, ${(p.blocks||[]).filter(b=>b.done).length} bitti`)),"Kayıtlı plan yok.")}
  if(y==="defter"){bas=`<button class="btn pri" id="yYeni">+ Soru ekle</button>${arama}`;h=satirL([...S.defter].sort((a,b)=>(b.created||"").localeCompare(a.created||"")).filter(q=>uy([q.konu,q.ders,q.kaynak,q.not].join(" "))).map(q=>satirB(`data-ydq="${esc(q.id)}"`,esc(q.konu||"Konu yok"),esc([q.ders,q.done?"öğrenildi":q.next?"tekrar "+fd(q.next):"",q.kaynak].filter(Boolean).join(" · ")))),"Defterde soru yok.")}
  if(y==="tipler"){bas=`<button class="btn pri" id="yYeni">+ Soru tipi ekle</button>${arama}`;h=satirL([...S.tipler].filter(t=>uy(t.tip+" "+t.ders)).map(t=>satirB(`data-ytp="${esc(t.id)}"`,esc(t.tip),esc([t.sinav,t.ders].join(" ")+` · ${(t.ornekler||[]).length} soru`+(t.durum==="tamam"?" · artık yapıyorum":"")))),"Soru tipi yok.")}
  if(y==="seriler"){const L=S.cfg.series||[];bas=`<button class="btn pri" id="yYeni">+ Seri ekle</button>`;h=L.length?`<div class="card">${L.map((s,i)=>`<div class="sr"><div><b>${esc(s.label)}</b><div class="note">${esc(s.publisher||"")} · ${brOf(s.id).length} deneme · ${s.soru} soru</div></div><div class="dg"><button class="sil" data-ysr="${i}|-1" ${i?"":"disabled"} aria-label="Yukarı al">↑</button><button class="sil" data-ysr="${i}|1" ${i<L.length-1?"":"disabled"} aria-label="Aşağı al">↓</button><button class="btn sm ghost" data-yse="${esc(s.id)}">Düzenle</button></div></div>`).join("")}</div>`:'<p class="empty">Seri yok.</p>'}
  if(y==="hatirlatma"){const L=(S.cfg.reminders||[]).map((r,i)=>({r,i})).sort((a,b)=>(a.r.done?1:0)-(b.r.done?1:0)||(a.r.at||"").localeCompare(b.r.at||""));bas=`<button class="btn pri" id="yYeni">+ Hatırlatma ekle</button>`;
    h=`<p class="note">Bugün ekranında görünür. ${solo.yerel?"Zamanı gelince telefonun bildirim gönderir.":"Bildirim gelsin istersen Yönetim > Bildirimler'den aç."}</p>`+satirL(L.map(({r,i})=>satirB(`data-yh="${i}"`,esc(r.text),`${r.at?fd(new Date(r.at).toLocaleDateString("sv"))+" "+new Date(r.at).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):"Zaman yok"}${r.done?" · tamamlandı":""}`)),"Hatırlatma yok.")}
  if(y==="bekleyen")h=pendCard().replace(/^<h2>.*?<\/h2>/,"");
  if(y==="liste"){const O=new Map(oneriL().map(([d,w])=>[d,w])),L=[...O.keys(),...pDers().filter(d=>!O.has(d))];S.yListe=S.yListe||L.map(d=>({d,w:O.get(d)||"",o:O.has(d)}));
    h=`<p class="note">Plan yaparken bu dersler çıkar. İşaretli olanlar, plan yokken "Ne çalışayım?" sorusunda bu sırayla önerilir.</p><div class="card" id="yListe">${S.yListe.map((x,i)=>`<div class="sr"><div class="al"><input data-yl="${i}|d" value="${esc(x.d)}" placeholder="Ders" aria-label="Ders"><input data-yl="${i}|w" value="${esc(x.w)}" placeholder="Not: ör. optikten devam" aria-label="Not"><label class="onay"><input type="checkbox" data-yl="${i}|o" ${x.o?"checked":""}> Öner</label></div><div class="dg"><button class="sil" data-ylv="${i}|-1" ${i?"":"disabled"} aria-label="Yukarı al">↑</button><button class="sil" data-ylv="${i}|1" ${i<S.yListe.length-1?"":"disabled"} aria-label="Aşağı al">↓</button><button class="sil" data-ylv="${i}|0" aria-label="Sil">×</button></div></div>`).join("")}<div class="ykb"><button class="btn ghost" id="ylEkle">+ Ders</button><button class="btn pri" id="ylKaydet">Kaydet</button></div></div>`}
  if(y==="fetih"){const G=S.cfg.gizli||[];h=`<div class="card"><label class="f">Fetih hangi tarihten sonraki denemeleri saysın?<input type="date" id="yFs" value="${esc(S.cfg.fetihStart||"")}"></label><p class="note">Boş bırakırsan tarihi olan bütün denemeler girer.</p></div><h2>Gizli konular</h2><p class="note">Fetihte ve panoda görünmezler. Kayıtları durur. Gizlemek için Konular > Konu durumu'nda konuyu aç.</p>${G.length?`<div class="card">${G.map((k,i)=>`<div class="sr"><div>${esc(k.split("|").join(" · "))}</div><button class="btn sm ghost" data-ygz="${i}">Göster</button></div>`).join("")}</div>`:'<p class="empty">Gizli konu yok.</p>'}`}
  if(y==="gecmis"){const L=solo.gecmis();h=`<p class="note">Bu cihazda yaptığın son işlemler.</p>${L.length?`<div class="card">${L.map((g,i)=>{const k=g.L[0],v=k.yeni??k.eski,ne=g.L.every(x=>x.yeni==null)?"silindi":g.L.every(x=>x.eski==null)?"eklendi":"değişti";return `<div class="sr"><div><b>${esc(ad(k.c,k.id,v))}${g.L.length>1?` ve ${g.L.length-1} kayıt daha`:""}</b><div class="note">${ne} · ${new Date(g.t).toLocaleString("tr-TR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</div></div><button class="btn sm ghost" data-ygr="${i}">Geri al</button></div>`}).join("")}</div>`:'<p class="empty">Henüz işlem yok.</p>'}`}
  if(y==="yedek"){h=`<div class="card"><h3>Yedek al</h3><p>Bütün kayıtlar tek dosyada iner. Dosyayı iCloud Drive gibi güvenli bir yere koy.</p><div class="ykb"><button class="btn pri" id="yBal">Yedeği hazırla</button></div><p class="note" id="yBs">${S.cfg.sonYedek?"Son yedek: "+fd(S.cfg.sonYedek):""}</p></div>
<div class="card" style="margin-top:16px"><h3>Yedekten geri yükle</h3><p>Dosyayı seç. Yazmadan önce içinde ne olduğunu görürsün.</p><label class="btn ghost">Dosya seç<input type="file" id="yGf" accept=".json,application/json" hidden></label></div>`}
  if(y==="ham"){const c=S.yCol||"exams";const L=solo.kayitlar().filter(k=>k.coll===c).sort((a,b)=>b.id.localeCompare(a.id)).filter(k=>uy(k.id+" "+ad(c,k.id,k.data)));bas=`<button class="btn pri" id="yYeni">+ Kayıt ekle</button>${arama}`;
    h=`<p class="note">Verinin veritabanındaki hali. Diğer ekranlarda bulamadığın bir alanı buradan değiştir.</p><div class="chips">${Object.entries(YCOL).map(([k,l])=>`<button class="chip" data-yc="${k}" aria-pressed="${k===c}">${l}</button>`).join("")}</div>`+satirL(L.map(k=>satirB(`data-yham="${esc(k.coll+"/"+k.id)}"`,esc(ad(c,k.id,k.data)),esc(k.id))),"Kayıt yok.")}
  if(y==="yz"){bas=solo.ornek?"":`<button class="btn pri" id="yYeni">+ Bağlantı ekle</button>`;h=solo.ornek?'<p class="empty">Bağlantı için hesap açman gerekir.</p>':'<div id="yzL"><p class="note">Yükleniyor…</p></div>';if(!solo.ornek)yzCiz()}
  if(y==="tema")h=temaSayfa();if(y==="bildirim")h=bilSayfa();
  if(y==="alan")h=`<div class="card" id="alF">${alanSec()}<p class="note">AYT dersleri buna göre değişir: deneme girişi, hedef net, plan ve ajanda. Sayısal: Matematik, Geometri, Fizik, Kimya, Biyoloji. Eşit Ağırlık: Matematik, Geometri, Edebiyat, Tarih-1, Coğrafya-1. TYT aynı kalır.</p><p class="note"><b>IB Diploma:</b> Ekranlar IB'ye döner: 1-7 notlar, HL/SL dersler, kağıt puanları, TOK, EE, CAS ve teslimler. YKS kayıtların silinmez, alanı geri alınca yine görünür.</p><div class="ykb"><button class="btn pri" id="alK">Kaydet</button></div></div>`;
  if(y==="sorun")h=`<div class="card"><label class="f">Ne oldu?<textarea id="srM" rows="5" maxlength="1500" placeholder="Ne yapıyordun, ne oldu, ne olmasını bekliyordun?">${esc(S.srM||"")}</textarea></label><p class="note">Mesajına şu satır eklenir: ${esc(cihaz())}. Kayıtların gönderilmez.</p><div class="ykb"><button class="btn pri" id="srG">E-postayla gönder</button><button class="btn ghost" id="srK">Kopyala</button></div><p class="note">E-posta uygulaman açılmazsa Kopyala'ya dokun, ${esc(solo.iletisim)} adresine yapıştır. Şifreni ya da bağlantı adresini yazma.</p></div>`;
  if(y==="hedef")h=`<div id="hdF">${sinavForm()}${ib()?'<p class="note">Ders hedeflerin Sınavlar > Dersler\'de.</p>':hedefForm()}<div class="ykb"><button class="btn pri" id="hdK">Kaydet</button></div></div>`;
  if(y==="tur")h=`<p>Sınav tarihini ve hedeflerini kurar, sonra panelleri tek tek anlatır. Var olan kayıtların değişmez.</p><div class="ykb"><button class="btn pri" id="turAc">Turu başlat</button><button class="btn ghost" id="turGz">Yalnız panelleri gez</button></div>`;
  if(y==="hesap"){h=`<div class="card"><h3>Hesap</h3><p id="yEp">${solo.ornek?"Hesapsız deniyorsun. Hiçbir şey kaydedilmez.":""}</p><div class="ykb">${solo.ornek?"":`<button class="btn ghost" id="ySif">Şifre değiştir</button>`}<button class="btn ghost" id="yCik">${solo.ornek?"Hesap aç ya da giriş yap":"Çıkış yap"}</button></div></div>
<h2>Metinler</h2><div class="yl"><button type="button" data-metin="kosullar"><div><b>Kullanım koşulları</b></div></button><button type="button" data-metin="gizlilik"><div><b>Gizlilik ve aydınlatma</b></div></button></div>
${solo.ornek?"":`<div class="card"><h3>Hesabı sil</h3><p>Hesabın ve bütün kayıtların kalıcı olarak silinir. Geri alınamaz. Saklamak istersen önce Yedek'ten indir.</p><button class="btn danger" id="yHs">Hesabımı sil</button></div>`}`;
    if(!solo.ornek)solo.eposta().then(e=>{const p=$("yEp");if(p)p.textContent=e}).catch(()=>{})}
  m.innerHTML=`<a class="ygeri" href="#yonet">‹ Yönetim</a><h1>${YON[y][0]}</h1>${bas?`<div class="ybas" style="margin-top:14px">${bas}</div>`:""}${h}`;
}
function hatirAc(i){const L=S.cfg.reminders||[],r=i==null?{id:uid(),text:"",at:"",done:false}:L[i];const yerel=r.at?new Date(new Date(r.at)-new Date(r.at).getTimezoneOffset()*6e4).toISOString().slice(0,16):todayS()+"T20:00";
  pencere(i==null?"Yeni hatırlatma":"Hatırlatma",`<label class="f">Ne hatırlatılsın?<input id="hT" value="${esc(r.text)}"></label><label class="f" style="margin-top:12px">Zaman<input type="datetime-local" id="hZ" value="${yerel}"></label><label class="onay"><input type="checkbox" id="hD" ${r.done?"checked":""}> Tamamlandı</label><button type="button" class="btn ghost sm" id="hTk">Takvime ekle</button>`,
  {kaydet:()=>{const t=$("hT").value.trim(),z=$("hZ").value;if(!t||!z){toast("Metin ve zaman gerekli");return false}const y={...r,text:t,at:new Date(z).toISOString(),done:$("hD").checked};if(!y.done)solo.yerel?.bildirimIzni();return islem("Hatırlatma",()=>cfgYaz({reminders:i==null?[...L,y]:L.map((x,j)=>j===i?y:x)}),"Kaydedildi")},
   sil:i==null?null:()=>islem("Hatırlatma silme",()=>cfgYaz({reminders:L.filter((_,j)=>j!==i)}),"Silindi")});
  $("hTk").onclick=()=>{const t=$("hT").value.trim(),z=$("hZ").value;if(!t||!z){toast("Önce metin ve zaman yaz");return}const f=d=>d.toISOString().replace(/[-:]|\.\d+/g,""),b=new Date(z);const k=t.replace(/[\\;,]/g,x=>"\\"+x).replace(/\n/g,"\\n");
    dosyaVer(new File([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//CORPUS Solo//TR","BEGIN:VEVENT","UID:"+r.id+"@corpus-solo","DTSTAMP:"+f(new Date()),"DTSTART:"+f(b),"DTEND:"+f(new Date(+b+15*6e4)),"SUMMARY:"+k,"BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:PT0M","DESCRIPTION:"+k,"END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n")],"hatirlatma.ics",{type:"text/calendar"}))}}
async function dosyaVer(f){if(solo.yerel){try{return await solo.yerel.dosya(f)}catch(e){toast("Dosya verilemedi");return false}}if(matchMedia("(pointer:coarse)").matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name==="AbortError")return false}}const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return true}

/* --- yama notları --- */
// Kullanıcının göreceği her yenilik ya da düzeltme yayınlanırken en üste yeni kayıt olarak yazılır. no bir artar, eski kayıt değişmez.
const YAMA=[
{no:11,t:"2027-01-01",ad:"Çalışma odası",yeni:["<b>Kronometre:</b> Bugün ekranında Başlat'a dokun. Uygulamayı kapatsan da sayar, bitirince günün toplam süresine eklenir.","<b>Çalışma odası:</b> Daha > Çalışma odası. Masaya otur, kimin ne kadar süredir çalıştığını gör. Arkadaşlarına özel oda kurabilirsin.","<b>Bildirimler:</b> Yönetim > Bildirimler. Sabah planın, akşam ajandan, deneme günün ve koçunun programı için."],duzelt:[]},
{no:10,t:"2026-12-31",ad:"Kolay başlangıç",yeni:["<b>Hızlı deneme:</b> + Ekle > Hızlı deneme. Ders başına yalnız doğru ve yanlışı yaz, boşu ve neti uygulama hesaplar.","<b>İlk adımlar:</b> Yeni başlayanlar Bugün ekranında ne yapacağını sırayla görür. İstersen gizlersin."],duzelt:["Telefonda deneme formunun Boş ve Net sütunları ekran dışında kalıyordu."]},
{no:9,t:"2026-12-31",ad:"Koçluk ve rehber",yeni:["<b>Rehber:</b> Daha > Rehber. Ana ekrana ekleme, yapay zekâ bağlama ve günlük kullanım adım adım. Her konunun linkini arkadaşına atabilirsin.","<b>Koçuna bağlan:</b> Daha > Koçluk'ta koçunun kodunu gir. Neyi paylaştığını görüp onaylarsın, istediğin an ayrılırsın.","<b>Koçlar için:</b> Tek kodla bütün öğrencilerin bağlanır. Denemelerini, planını ve çalışma saatlerini görürsün.","<b>Program gönderme:</b> Koçun program yollar, sen kabul edince planına girer."],duzelt:[]},
{no:8,t:"2026-12-31",ad:"IB dersleri",yeni:["<b>Ders ekranı kendiliğinden açılır:</b> Yönetim > Alan'dan IB'yi seçince altı dersini hemen girersin.","<b>Yapay zekâ:</b> Yazdığın sınavın dersi listende yoksa önce dersi ekler."],duzelt:[]},
{no:7,t:"2026-12-31",ad:"IB modu",yeni:["<b>IB Diploma:</b> Yönetim > Alan'dan seç. Altı dersini HL ya da SL olarak yaz, hedef notunu gir.","<b>Sınavlar:</b> Paper ve IA puanlarını gir, yüzdeni ve notunu izle. 45 üzerinden toplamını, TOK ve EE puanını ve diploma koşullarını gösterir.","<b>Teslimler:</b> IA, EE, TOK ve CAS tarihlerin. Yaklaşanlar Bugün ekranında.","<b>Geri dönüş:</b> YKS kayıtların silinmez, alanı değiştirince yine görünür."],duzelt:[]},
{no:6,t:"2026-12-31",ad:"Eşit Ağırlık",yeni:["<b>Eşit Ağırlık alanı:</b> AYT dersleri Matematik, Geometri, Edebiyat, Tarih-1 ve Coğrafya-1 olur. Değiştirmek için: Yönetim > Alan.","<b>Her yerde geçerli:</b> Deneme girişi, hedef net, konular, plan, ajanda, Fetih ve Karneden ekle alanına uyar. Eski kayıtların değişmez."],duzelt:[]},
{no:5,t:"2026-12-31",ad:"Osman’ın Speciali",yeni:["<b>Yeni tema:</b> Tam güneş tutulması, çölde bir gitarcı ve beş pedal. Seçmek için: Yönetim > Tema.","<b>Pedallar çalıyor:</b> Sayfanın sonuna in, pedallara dokun. İlk dördü akor çalar, beşinci distorsiyonu açar kapatır."],duzelt:[]},
{no:4,t:"2026-12-30",ad:"Canlı temalar",yeni:["<b>13 canlı tema:</b> Orman, Okyanus, Peri Tozu, Çöl, Kar, Sakura, Galaksi, Volkan, Sahne, Şehir, Kapadokya, Kahve ve Laboratuvar. Arka plan hareketli, sayfanın sonunda da küçük bir manzara var. Seçmek için: Yönetim > Tema.","<b>Ders bitince kutlama:</b> Yeni temalarda Bitti'ye basınca temana göre yaprak, kar, nota ya da kıvılcım saçılır.","<b>Hareketli arka plan anahtarı:</b> Dikkatini dağıtırsa Tema sayfasından kapat, renkler kalır."],duzelt:["Klasik, Terminal, Kokpit, Brutal ve Vapor kaldırıldı. Bunları kullanıyorsan Apple Koyu açılır."]},
{no:3,t:"2026-12-30",ad:"Karneden ekle",yeni:["<b>Karneden ekle:</b> Okulizyon sonuç sayfanın PDF'ini seç, netlerin, yanlışların ve kazanımların kendiliğinden dolsun. iPhone, iPad, Android ve bilgisayarda çalışır. Yeri: + Ekle.","<b>Yama notları:</b> Yenilikler artık bu sekmede. Okumadığın not varsa Daha'nın yanında küçük bir nokta çıkar."],duzelt:["+ Ekle'den açılan deneme penceresinde Kaydet çalışmıyordu. Düzeldi."]},
{no:2,t:"2026-12-30",ad:"Tur, yedek ve sorun bildirme",yeni:["<b>Giriş turu:</b> Her panelin ne işe yaradığını anlatır. Yönetim'den yeniden açılır.","<b>Yedek hatırlatması:</b> Son yedeğinden bir hafta sonra Bugün ekranında çıkar.","<b>Sorun bildir:</b> Yönetim'in altında. Bozuk bir şey görürsen buradan yaz."],duzelt:[]},
{no:1,t:"2026-12-30",ad:"Hedefler ve yapay zekâ",yeni:["<b>Hedef net:</b> Ders ders hedef yaz, ne kadar kaldığını gör.","<b>Sınava kalan gün:</b> Bugün ekranında.","<b>Yapay zekâ bağlantısı:</b> Claude, Grok ya da benzerini kendi hesabına bağla."],duzelt:["Ham kayıtlar, yanlışlıkla bozulmasın diye Gelişmiş'in altına indi."]}];
let yamaOk=0;try{yamaOk=+localStorage.getItem("ogrenci-yama")||0}catch(e){}
function yamaYeni(){return YAMA[0].no>yamaOk}
function vRehber(m){window.rehberCiz(m,S.yon,k=>{location.hash="rehber"+(k?"/"+k:"")},ib())}
function vNotlar(m){const eski=yamaOk,L=(b,x)=>x.length?`<h3>${b}</h3><ul>${x.map(y=>`<li>${y}</li>`).join("")}</ul>`:"";
  if(yamaYeni()){S.yamaEski=eski;yamaOk=YAMA[0].no;try{localStorage.setItem("ogrenci-yama",yamaOk)}catch(e){}}
  m.innerHTML=`<h1>Yama notları</h1><p class="sub">Uygulamaya eklenenler ve düzeltilenler. En yenisi üstte.</p>${YAMA.map(y=>`<section class="card yma"><p class="note">${fd(y.t)}${y.no>(S.yamaEski??eski)?' · <b class="ynb">Yeni</b>':""}</p><h2>${y.ad}</h2>${L("Yeni",y.yeni)}${L("Düzeltilen",y.duzelt)}</section>`).join("")}`}

/* --- karneden deneme ekleme (Okulizyon) --- */
function karneAc(){pencere("Karneden ekle",`<p>Okulizyon'da denemenin sonuç sayfasını aç, sayfanın PDF'ini al ve buradan seç.</p><label class="btn pri">PDF seç<input type="file" id="krF" accept="application/pdf,.pdf" hidden></label><p class="note" id="krD" role="status">Dosya cihazında okunur, hiçbir yere gönderilmez.</p>
<details class="ek"><summary>PDF nasıl alınır?</summary><div class="rh">${window.karnePdf()}</div></details>
<details class="ek"><summary>PDF yerine metin yapıştır</summary><label class="f">Sonuç sayfasında hepsini seç, kopyala, buraya yapıştır<textarea id="krM" rows="5" autocapitalize="none" spellcheck="false"></textarea></label><div class="ykb"><button type="button" class="btn ghost" id="krO">Metni oku</button></div></details>`);
  const de=(t,h)=>{const d=$("krD");if(d){d.textContent=t;d.style.color=h?"var(--bad)":""}};
  $("krF").onchange=async ev=>{const f=ev.target.files[0];ev.target.value="";if(!f)return;if(f.size>3e7){de("Dosya çok büyük.",1);return}de("Okunuyor…");let t;try{t=await soloKarne.pdf(f)}catch(e){console.warn(e);de(/password/i.test(e?.name||"")?"PDF şifreli, açılamadı.":"PDF okunamadı. Metin yapıştırmayı dene.",1);return}
    if(!$("krF"))return;if(t.trim().length<50){de("Bu PDF fotoğraf gibi, içinde yazı yok. Tam Sayfa PDF al ya da metni yapıştır.",1);return}karneAktar(t,de)};
  $("krO").onclick=()=>karneAktar($("krM").value,de)}
function karneAktar(t,de){let r;try{r=soloKarne.oku(t,(k,d)=>[...new Set([...groupsFor(d),...Object.keys(S.cfg.topics||{}).filter(x=>x.startsWith(k+"|"+d+"|")).map(x=>x.split("|").slice(2).join("|"))])],ea()?"ea":"say")}catch(e){console.warn(e)}
  if(!r){de("Bunda soru listesi bulamadım. Kazanımların göründüğü sonuç sayfasını seç.",1);return}
  const T=r.toplam,ayni=r.karne&&!r.uyari.length,var_=S.exams.some(e=>e.kind===r.kind&&e.name&&e.name.toLocaleLowerCase("tr")===r.ad.toLocaleLowerCase("tr"));
  const n=[...r.uyari,...(var_?["Bu adda bir denemen zaten var"]:[])];
  kapat();openExam(null,{kind:r.kind,name:r.ad,scores:r.scores,mistakes:r.mistakes,_kn:`<div class="${n.length?"warn":"krk"}"><b>${T.d} doğru, ${T.y} yanlış, ${T.b} boş okundu.</b> ${ayni?"Karnedeki toplamla aynı.":""}${n.map(x=>`<br>${esc(x)}.`).join("")}<br>Karnede tarih yazmıyor, <b>tarihi sen seç</b>. Konulara göz at, sonra Kaydet.</div>`})}

/* --- yedek hatırlatması ve sorun bildirme --- */
// Kaydı olan kullanıcıya son yedekten 7 gün sonra çıkar. "Sonra" 7 gün erteler.
function yedekKart(){if(solo.ornek||solo.salt)return"";const son=S.cfg.sonYedek,ert=S.cfg.yedekErt,n=S.exams.length+S.ibS.length+(S.log?.length||0)+(S.defter?.length||0);if(n<3||son&&gunF(son)>-7||ert&&gunF(ert)>-7)return"";
  return `<section class="card ydk"><div><b>Yedeğini indir</b><span class="note">${son?`Son yedeğin ${-gunF(son)} gün önce.`:"Henüz hiç yedek almadın."}</span></div><button class="btn sm ghost" id="ydS">Sonra</button><a class="btn sm pri" href="#yonet/yedek">Yedek al</a></section>`}
document.addEventListener("click",ev=>{if(ev.target.closest("#ydS"))cfgYaz({yedekErt:todayS()}).then(()=>{solo.son=null;toast("Bir hafta sonra hatırlatırım")}).catch(()=>toast("Kaydedilemedi"))});
document.addEventListener("input",ev=>{if(ev.target.id==="srM")S.srM=ev.target.value});
const cihaz=()=>{const u=navigator.userAgent,c=/iPad|Macintosh.*Mobile/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?"iPad":/iPhone/.test(u)?"iPhone":/Android/.test(u)?"Android":/Windows/.test(u)?"Windows":/Mac/.test(u)?"Mac":"Diğer";return `Cihaz: ${c}, ekran ${innerWidth}×${innerHeight}, görünüm ${$("skin").value}${matchMedia("(display-mode: standalone)").matches||navigator.standalone?", ana ekrandan":""}`};

/* --- hedef net ve sınav tarihi --- */
const SINAV={t:"2027-06-19",a:"2027-06-20"};// ÖSYM 2027 takvimi
const sinavG=k=>S.cfg.sinav?.[k]??SINAV[k];
const gunF=ds=>Math.round((new Date(ds+"T12:00:00")-new Date(todayS()+"T12:00:00"))/864e5);
function sayac(){if(S.cfg.sinav?.gizli)return"";if(ib()){const n=gunF(S.cfg.sinav?.i||IBTAR);return n>0?`IB sınavlarına ${n} gün`:n===0?"IB sınavları bugün":""}for(const[k,l]of[["t","TYT'ye"],["a","AYT'ye"]]){const d=sinavG(k);if(!d)continue;const n=gunF(d);if(n===0)return l.slice(0,3)+" bugün";if(n>0)return`${l} ${n} gün`}return""}
const hedefler=k=>TPL[k].map(([d,n])=>[d,n,S.cfg.hedef?.[k]?.[d]]).filter(x=>x[2]!=null);
// Son en çok 3 genel denemenin ders ortalaması
function hedefHal(k){const L=(k==="TYT"?tytG():aytG()).slice(-3),ort=d=>{const v=L.map(e=>e.scores.find(s=>s.ders===d)).filter(Boolean).map(s=>NET(s.d,s.y));return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};return{n:L.length,D:hedefler(k).map(([d,soru,h])=>({d,soru,h,o:ort(d)}))}}
function hedefKart(k,az){const{n,D}=hedefHal(k);if(!D.length)return"";const F=v=>v.toLocaleString("tr-TR",{maximumFractionDigits:1});
  const top=D.reduce((a,x)=>a+x.h,0),V=D.filter(x=>x.o!=null),kal=V.reduce((a,x)=>a+Math.max(0,x.h-x.o),0);
  let L=[...D];if(az)L=V.filter(x=>x.h-x.o>.049).sort((a,b)=>(b.h-b.o)-(a.h-a.o)).slice(0,az);
  return `<section class="card hdk"><div class="hdb"><h3>${k} hedefi ${F(top)} net${D.length<TPL[k].length?` <span class="note">${D.length} ders</span>`:""}</h3><a href="#yonet/hedef">Düzenle</a></div><p class="note">${!n?`İlk ${k} denemeni girince karşılaştırma çıkar.`:kal>.049?`Derslerde toplam ${F(kal)} net kaldı. ${n>1?`Son ${n} denemenin ortalamasına`:"Son denemeye"} göre.`:"Bütün derslerde hedeftesin."}</p>${n?L.map(x=>`<div class="hdr"><b>${esc(x.d)}</b><span>${x.o==null?"kayıt yok":x.h-x.o>.049?`${F(x.h-x.o)} net kaldı`:"hedefte"}</span><div class="hdt" role="img" aria-label="${esc(x.d)}: ${x.o==null?"kayıt yok":F(x.o)+" net"}, hedef ${F(x.h)}"><i style="width:${Math.max(0,Math.min(100,(x.o||0)/(x.h||1)*100))}%;background:${DCOL[x.d]||"var(--acc)"}"></i></div><em>${x.o==null?"–":F(x.o)} / ${F(x.h)}</em></div>`).join(""):""}</section>`}
const sinavForm=()=>`<div class="card"><h3>Sınav tarihi</h3><div class="fg" data-alg="ib" ${ib()?"":"hidden"}><label class="f">İlk IB sınavın<input type="date" data-sn="i" value="${esc(S.cfg.sinav?.i||IBTAR)}"></label></div><div class="fg" data-alg="yks" ${ib()?"hidden":""}><label class="f">TYT<input type="date" data-sn="t" value="${esc(sinavG("t"))}"></label><label class="f">AYT<input type="date" data-sn="a" value="${esc(sinavG("a"))}"></label></div><label class="onay"><input type="checkbox" data-sn="g" ${S.cfg.sinav?.gizli?"":"checked"}> Kalan günü Bugün ekranında göster</label></div>`;
const hedefForm=()=>["TYT","AYT"].map(k=>{const H=hedefHal(k);return `<div class="card hdf"><h3>${k} hedef netlerin</h3><p class="note">Boş bıraktığın ders karşılaştırmaya girmez.${k==="AYT"?` Alanın: ${alanAd()}. Yönetim > Alan'dan değişir.`:""}</p><div class="hdg">${TPL[k].map(([d,n])=>`<label class="f">${esc(d)} <span class="note">${n} soru</span><input inputmode="decimal" data-hd="${k}|${esc(d)}" value="${S.cfg.hedef?.[k]?.[d]!=null?String(S.cfg.hedef[k][d]).replace(".",","):""}" placeholder="–"></label>`).join("")}</div></div>`}).join("");
// Formdaki alanları okur. Hatalı değerde uyarır, null döner.
function hedefOku(kok){const y={};const sn=k=>kok.querySelector(`[data-sn=${k}]`);
  if(sn("t")){const t=sn("t").value,a=sn("a").value;if(t&&a&&a<t){toast("AYT tarihi TYT'den önce olamaz");return null}y.sinav={...S.cfg.sinav,t,a,i:sn("i").value,gizli:!sn("g").checked}}
  const al=kok.querySelector("[data-al]");if(al)Object.assign(y,alanYama(al.value));
  const I=[...kok.querySelectorAll("[data-hd]")];if(I.length){const h={TYT:{},AYT:{}};/* öbür alanın hedefleri durur */for(const k in h)for(const[d,v]of Object.entries(S.cfg.hedef?.[k]||{}))if(!TPL[k].some(x=>x[0]===d))h[k][d]=v;for(const i of I){const v=i.value.trim().replace(",",".");if(!v)continue;const[k,d]=i.dataset.hd.split("|"),max=TPL[k].find(x=>x[0]===d)[1];if(!/^\d+(\.\d+)?$/.test(v)||+v>max){toast(`${k} ${d}: 0 ile ${max} arası yaz`);i.focus();return null}h[k][d]=+v}y.hedef=h}
  return y}

/* --- giriş turu --- */
const turBitir=()=>{if(!S.cfg.turBitti||!S.cfg.turPanel)cfgYaz({turBitti:true,duyuru:DUYURU.no,turPanel:true}).then(()=>{solo.son=null}).catch(()=>{})};
function tur1(){pencere(S.exams.length?"Kısa bir tur":"Hoş geldin",`<p class="note">Ayar 1 / 2</p><p>${S.exams.length?"İki kısa ayar. Kayıtların değişmez.":"CORPUS Solo denemelerini, yanlışlarını ve günlük planını tek yerde tutar. İki kısa ayardan sonra ilk kaydını girersin."}</p><div class="card">${alanSec()}</div>${sinavForm()}`,{etiket:"Devam",vazEtiket:"Turu geç",vazgec:turBitir,kaydet:async()=>{const k=hedefOku($("dbody"));if(!k)return false;if(await islem("Alan ve sınav tarihi",()=>cfgYaz(k)))ib()?turIb():tur2();return false}})}
function turIb(){pencere("Derslerin",`<p class="note">Ayar 2 / 2</p>${ibKurForm()}`,{etiket:"Devam",vazEtiket:"Turu geç",vazgec:turBitir,kaydet:async()=>{const k=ibKurOku();if(!k)return false;if(await islem("Dersler",()=>cfgYaz({...k,turBitti:true,duyuru:DUYURU.no}))){tur3()}return false}})}
function tur2(){pencere("Hedefin ne?",`<p class="note">Ayar 2 / 2 · Emin değilsen boş bırak, sonra Yönetim'den yazarsın.</p>${hedefForm()}`,{etiket:"Devam",vazEtiket:"Turu geç",vazgec:turBitir,kaydet:async()=>{const k=hedefOku($("dbody"));if(!k)return false;if(await islem("Hedef",()=>cfgYaz({...k,turBitti:true,duyuru:DUYURU.no}))){tur3()}return false}})}
// Panel gezisi: gerçek ekranı açar, altta anlatır. Alt menüden başka panele geçilirse kart da geçer.
const GEZI=[
["Bugün",["panel"],"Buradan başla. Sıradaki dersin, planın, son netlerin ve hatırlatmaların burada. Dersi bitirince <b>Bitti</b>'ye dokun."],
["Denemeler",["tyt","ayt","brans"],"Bütün denemelerin TYT, AYT ve branş olarak burada. Eklemek için üstteki <b>+ Ekle</b>'ye, açmak için denemenin adına dokun."],
["Konular",["konular","harita","tipler","kodla"],"Hangi konuda ne kadar soru kaçırdığını gösterir. <b>Konu durumu</b>'nda bildiğin ve bilmediğin konuları işaretle."],
["Fetih",["fetih"],"Denemedeki her yanlış ve boş bir altıgen olur. O konudan bir test çöz, altıgene dokun, senin olsun."],
["Ajanda",["ajanda"],"Gün gün ne çalıştığını yaz: kaç soru, kaç saat, nasıl hissettin. Geriye dönüp nerede aksattığını görürsün."],
["Yanlış defteri",["defter"],"Yanlış yaptığın soruyu buraya yaz. 1, 3, 7 ve 21 gün sonra yeniden karşına çıkar."],
["Yönetim",["yonet"],"Her kaydı buradan düzeltir ya da silersin. Hedef, yedek ve yapay zekâ bağlantısı da burada. Yanlış yaparsan <b>Son işlemler</b>'den geri al."]];
const GEZI_IB=[["Bugün",["panel"],"Buradan başla. Sıradaki dersin, tahmini toplamın ve yaklaşan teslimlerin burada. Dersi bitirince <b>Bitti</b>'ye dokun."],
["Sınavlar",["tyt"],"Mock ve okul sınavlarını kağıt kağıt gir. Eklemek için <b>+ Ekle</b>'ye dokun."],
["Dersler",["brans"],"Altı dersin, notların ve hedeflerin. 45 üzerinden toplamını ve diploma koşullarını burada görürsün."],
["Teslimler",["ayt"],"IA, EE, TOK ve CAS tarihlerini yaz. Yaklaşanlar Bugün ekranında çıkar."],
["Konular",["konular","harita","tipler"],"Hangi konuda kaç puan kaybettiğini gösterir."],
...GEZI.slice(4)];
const gzL=()=>ib()?GEZI_IB:GEZI;
let gz=null;
const geziYol=()=>location.hash.slice(1).split("/")[0]||"panel";
function gezi(i,son){gz={i,son};document.body.classList.add("gzn");if(!gzL()[i][1].includes(geziYol()))location.hash=gzL()[i][1][0];geziCiz()}
function geziCiz(){let k=$("gz");if(!k){k=document.createElement("section");k.id="gz";k.setAttribute("role","region");k.setAttribute("aria-label","Giriş turu");document.body.appendChild(k)}
  const{i}=gz,[a,,t]=gzL()[i];k.innerHTML=`<div class="gzb"><h2 tabindex="-1">${a}</h2><span class="note">${i+1} / ${gzL().length}</span></div><p>${t}</p><div class="gzd"><button type="button" class="btn ghost" data-gz="son">Turu geç</button><span style="flex:1"></span>${i?'<button type="button" class="btn ghost" data-gz="geri">Geri</button>':""}<button type="button" class="btn pri" data-gz="ileri">${i<gzL().length-1?"İleri":"Bitir"}</button></div>`;
  scrollTo(0,0);k.querySelector("h2").focus({preventScroll:true})}
function geziKapat(bitti){gz=null;$("gz")?.remove();document.body.classList.remove("gzn");turBitir();location.hash="panel";}
document.addEventListener("click",ev=>{const d=ev.target.closest("[data-gz]")?.dataset.gz;if(!d||!gz)return;if(d==="son")geziKapat();else if(d==="geri")gezi(gz.i-1,gz.son);else if(gz.i<gzL().length-1)gezi(gz.i+1,gz.son);else geziKapat(true)});
addEventListener("hashchange",()=>{if(!gz)return;const n=gzL().findIndex(x=>x[1].includes(geziYol()));if(n>=0&&n!==gz.i){gz.i=n;geziCiz()}});
/* --- İLK ADIMLAR: hiç denemesi ya da planı olmayan kişiye Bugün'ün en üstünde ne yapacağını gösterir --- */
const ilkUyg=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function ilkAdim(){const x=ib(),A=[];
  if(x)A.push({t:"ders",ok:ibC().dersler.length>0,ad:"Derslerini seç",alt:"Altı ders, seviye, hedef"});
  A.push({t:"deneme",ok:x?S.ibS.length>0:S.exams.length>0,ad:x?"İlk sınavını gir":"Son denemeni gir",alt:x?"Kağıt puanların yeter":"Yalnız doğru ve yanlış, bir dakika"},{t:"plan",ok:S.plans.length>0,ad:"Bugünü planla",alt:"Çalışacağın dersler"});
  return A}
const ilkVar=()=>S.ready&&!solo.salt&&!S.cfg.ilkKapat&&ilkAdim().some(a=>!a.ok);
function ilkKart(){if(!ilkVar())return"";const A=ilkAdim(),sira=A.find(a=>!a.ok);
  if(!ilkUyg())A.push({t:"rehber",ok:!!S.cfg.ilkEkran,ad:"Ana ekrana ekle",alt:"Uygulama gibi açılsın"});
  return `<section class="card ilk" aria-label="İlk adımlar"><div class="hdb"><h3>İlk adımlar</h3><span class="note">${A.filter(a=>a.ok).length} / ${A.length}</span></div><ol>${A.map((a,i)=>`<li class="${a.ok?"ok":a===sira?"sira":""}"><button type="button" data-tur="${a.t}" ${a.ok?"disabled":""}><i aria-hidden="true">${a.ok?"✓":i+1}</i><span><b>${a.ad}</b><span>${a.ok?"Tamam":a.alt}</span></span></button></li>`).join("")}</ol><button type="button" class="ilkg" data-tur="gizle">Gizle</button></section>`}
/* Hızlı deneme: ders başına yalnız doğru ve yanlış. Tam kayıtla aynı biçimde yazılır, yanlışların konusu sonra eklenir. */
function hizliDeneme(k="TYT"){const V={TYT:{},AYT:{}};let ad="";
  const oku=()=>TPL[k].map(([ders,soru])=>{const[d,y]=V[k][ders]||["",""];return{ders,soru,d:+d||0,y:+y||0,b:soru-(+d||0)-(+y||0),dolu:d!==""||y!==""}});
  const say=()=>{const L=oku();L.forEach((x,i)=>{const o=$("hzb"+i);if(o){o.textContent=x.b<0?`${-x.b} fazla`:x.dolu?`${x.b} boş`:"";o.classList.toggle("k",x.b<0)}});$("hzN").textContent=f2(L.reduce((a,x)=>a+NET(x.d,x.y),0))};
  const ciz=()=>{$("hzT").innerHTML=["TYT","AYT"].map(t=>`<button type="button" class="chip" data-hzk="${t}" aria-pressed="${t===k}">${t}</button>`).join("");
    $("hzR").innerHTML=`<div class="hzr hzh" aria-hidden="true"><span></span><span>Doğru</span><span>Yanlış</span></div>`+TPL[k].map(([d,q],i)=>`<div class="hzr"><div><b>${esc(d)}</b><span>${q} soru</span> <em id="hzb${i}"></em></div>${[0,1].map(n=>`<input type="number" inputmode="numeric" min="0" max="${q}" data-hz="${esc(d)}|${n}" value="${esc(V[k][d]?.[n]??"")}" aria-label="${esc(d)} ${n?"yanlış":"doğru"}">`).join("")}</div>`).join("");say()};
  pencere("Hızlı deneme",`<div class="chips" id="hzT" role="group" aria-label="Deneme türü"></div><div id="hzR"></div><div class="hzt"><span>Net</span><b id="hzN">0,00</b></div><div class="fg"><label class="f">Ad<input id="hzA" maxlength="60" placeholder="İsteğe bağlı, ör. Orijinal"></label><label class="f">Tarih<input type="date" id="hzG" value="${todayS()}"></label></div><p class="note">Boşları uygulama hesaplar.</p>`,
  {kaydet:async()=>{const L=oku();if(!L.some(x=>x.dolu)){toast("En az bir dersin sonucunu yaz");return false}const f=L.find(x=>x.b<0||x.d<0||x.y<0);if(f){toast(`${f.ders}: doğru ve yanlış toplamı ${f.soru} soruyu geçemez`);return false}
    const g=$("hzG").value;if(!g){toast("Tarih seç");return false}let n=S.exams.filter(e=>e.kind===k).length+1,a=$("hzA").value.trim();const kim=x=>`${k.toLowerCase()}-${x.toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi,"-")}-${g}`;
    if(!a){do a=`Deneme ${n++}`;while(S.exams.some(e=>e.id===kim(a)||e.kind===k&&e.name===a))}else if(S.exams.some(e=>e.id===kim(a))){toast("Bu deneme zaten var");return false}
    const id=kim(a),kay={id,kind:k,series:"",publisher:"",name:a,date:g,note:"",scores:L.map(({dolu,...x})=>x),mistakes:[],ignoreMissCheck:true,updatedBy:"konsol",updatedAt:simdi()};
    if(!await islem("Deneme",()=>S.db.doc("exams/"+id).set(kay)))return false;
    setTimeout(()=>hizliSon(id,kay),60)}});ciz();
  $("hzT").onclick=ev=>{const t=ev.target.closest("[data-hzk]")?.dataset.hzk;if(t&&t!==k){k=t;ciz();$("hzT").querySelector("[aria-pressed=true]").focus()}};
  $("hzR").oninput=ev=>{const v=ev.target.dataset.hz;if(!v)return;const[d,n]=v.split("|");(V[k][d]??=["",""])[+n]=ev.target.value;say()};
  $("hzR").onkeydown=ev=>{if(ev.key!=="Enter"||!ev.target.dataset.hz)return;ev.preventDefault();const L=[...$("hzR").querySelectorAll("input")];(L[L.indexOf(ev.target)+1]||$("hzA")).focus()}}
function hizliSon(id,x){const yb=x.scores.reduce((a,s)=>a+s.y+s.b,0);pencere(`Netin ${f2(exNet(x))}`,`<p>${esc(x.name)} kaydedildi.</p><div class="yl">${yb?`<button type="button" data-tur="yanlis|${esc(id)}"><div><b>Yanlışlarının konusunu ekle</b><span>Eksik konuların Konular'da birikir</span></div></button>`:""}${S.plans.length?"":'<button type="button" data-tur="plan"><div><b>Bugünü planla</b><span>Çalışacağın dersler</span></div></button>'}</div>`,{vazEtiket:"Bitti"})}
function tur3(){turBitir();const x=ib();pencere(x?"İlk sınavını girelim":"Son denemeni girelim",`<p>${x?"Bir sınavını girince tahmini notun ve eksik konuların görünmeye başlar.":"Bir deneme girince netin ve hedefine kalan görünmeye başlar. Doğru ve yanlış sayıların yeter."}</p><div class="yl">${x?"":'<button type="button" data-tur="karne"><div><b>Karneden ekle</b><span>Okulizyon PDF\'in varsa</span></div></button>'}<button type="button" data-tur="plan"><div><b>Denemem yok, bugünü planla</b><span>Çalışacağın dersler</span></div></button><button type="button" data-tur="gez"><div><b>Önce ekranları gez</b><span>Hangi panel ne işe yarar</span></div></button></div>`.replace("Denemem yok",x?"Sınavım yok":"Denemem yok"),{etiket:x?"Sınavımı gir":"Denememi gir",vazEtiket:"Sonra",kaydet:()=>{setTimeout(()=>x?ibSinavAc(""):hizliDeneme(),60)}})}
document.addEventListener("click",ev=>{const v=ev.target.closest("[data-tur]")?.dataset.tur;if(!v)return;const[t,a]=v.split("|");if($("dlg").open)kapat();
  if(t==="rehber"){if(!S.cfg.ilkEkran&&!solo.salt)cfgYaz({ilkEkran:true}).then(()=>{solo.son=null}).catch(()=>{});location.hash="rehber/ekran"}
  else if(t==="gizle")islem("İlk adımlar",()=>cfgYaz({ilkKapat:true}),"Gizlendi");
  else if(t==="ders")ibKur();else if(t==="deneme")ib()?ibSinavAc(""):hizliDeneme();else if(t==="karne")karneAc();else if(t==="gez")gezi(0);else if(t==="yanlis")openExam(a);else if(t==="plan")planEdit(todayS())});
// Turu görmemiş herkeste bir kez açılır. Ayarları daha önce yapmış olan yalnız panel gezisini görür.
function turKontrol(){if(solo.salt||S.turGor||!S.ready||solo.ornek&&!(window.SOLO_AYAR||{}).bosOrnek||S.view!=="panel"||S.cfg.turBitti&&S.cfg.turPanel||gz||$("dlg").open||document.getElementById("authGate"))return;S.turGor=true;S.cfg.turBitti?gezi(0):tur1()}

/* --- yapay zekâ bağlantısı --- */
const YZA=window.YZ_ADIM;/* adımlar kaynak/rehber.js içinde */
const YZS=["CORPUS bağlayıcısını kullan. Son 3 denememi karşılaştır, hangi derste düştüğümü söyle.","CORPUS bağlayıcısını kullan. Son denemelerimde en çok kaçırdığım 5 konuyu bul ve hangi sırayla çalışacağımı söyle.","CORPUS bağlayıcısını kullan. Ayarlardaki hedef netlerime bak, hedefe en uzak olduğum üç dersi ve nedenini söyle.","CORPUS bağlayıcısını kullan. Son 7 günlük ajandama bak, eksik bıraktığım dersleri söyle.","CORPUS bağlayıcısını kullan. Yanlışlarımdaki hata türlerine bak, en sık yaptığım hatayı ve nasıl azaltacağımı söyle."];
const YZS_IB=["Son IB sınavlarımı karşılaştır, hangi derste düştüğümü söyle.","IB derslerimin notlarına ve hedeflerime bak, hedefe en uzak olduğum üç dersi söyle.","Sınavlarda en çok puan kaybettiğim 5 konuyu bul ve hangi sırayla çalışacağımı söyle.","Teslim tarihlerime bak, önümüzdeki dört haftayı planla.","Son 7 günlük ajandama bak, eksik bıraktığım dersleri söyle."].map(x=>"CORPUS bağlayıcısını kullan. "+x);
const yzsL=()=>ib()?YZS_IB:YZS;
let yzG=[];
async function yzCiz(){let r;try{r=await solo.yzOku()}catch(e){const k=$("yzL");if(k)k.innerHTML=`<p class="empty">${e.message==="KURULU_DEGIL"?"Bu özellik sunucuda henüz açılmadı.":esc("Yüklenemedi: "+e.message)}</p>`;return}
  const k=$("yzL");if(!k)return;yzG=r.gecmis;const z=t=>new Date(t).toLocaleString("tr-TR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  k.innerHTML=`<p class="note">Bağladığın yapay zekâ yalnız senin verini görür. Verin o yapay zekânın şirketine gider. İstediğin an iptal edersin.</p>${r.anahtar.length?`<div class="card">${r.anahtar.map(a=>`<div class="sr"><div><b>${esc(a.ad)}</b><div class="note">${a.yaz?"Okur ve yazar":"Yalnız okur"} · ${a.son?"son kullanım "+z(a.son):"henüz kullanılmadı"}</div></div><button class="btn sm danger" data-yzi="${a.no}">İptal et</button></div>`).join("")}</div>`:'<p class="empty">Bağlantı yok.</p>'}
<h2>Yapay zekânın yaptıkları</h2>${r.gecmis.length?`<div class="card">${r.gecmis.map(x=>`<div class="sr"><div><b>${esc(ad(x.coll,x.id,x.yeni??x.eski))}</b><div class="note">${esc(x.ad)} · ${x.yeni==null?"sildi":x.eski==null?"ekledi":"değiştirdi"} · ${z(x.at)}</div></div><button class="btn sm ghost" data-yzg="${x.no}">Geri al</button></div>`).join("")}</div>`:'<p class="empty">Henüz bir şey yapmadı.</p>'}
<h2>Sorabileceklerin</h2><p class="note">Dokun, kopyalansın. Sonra yapay zekâna yapıştır.</p><div class="yl">${yzsL().map((x,i)=>`<button type="button" data-yzs="${i}"><div>${esc(x.replace("CORPUS bağlayıcısını kullan. ",""))}</div></button>`).join("")}</div>`}
function yzYeni(){pencere("Yeni bağlantı",`<label class="f">Hangi yapay zekâ?<select id="yzA">${Object.keys(YZA).map(k=>`<option>${k}</option>`).join("")}</select></label><label class="f" style="margin-top:12px">Ne yapabilsin?<select id="yzY"><option value="">Yalnız okusun</option><option value="1">Okusun ve yazsın</option></select></label><p class="note">Önce yalnız okuma ile dene. Her şirketin yaş sınırı ve koşulları farklıdır, bağlamadan önce bak.</p>`,{etiket:"Oluştur",kaydet:async()=>{let k;const n=$("yzA").value;try{k=await solo.yzAc(n==="Başka"?"Yapay zekâ":n,!!$("yzY").value)}catch(e){toast(e.message);return false}setTimeout(()=>yzGoster(solo.yzAdres(k),n),0)}})}
function yzGoster(u,n){pencere("Bağlantı adresin",`<p class="warn">Bu adres şifre gibidir, kimseyle paylaşma. Yalnız şimdi görünür.</p><textarea class="ham" id="yzU" rows="4" readonly style="white-space:pre-wrap;overflow-wrap:anywhere" aria-label="Bağlantı adresi">${esc(u)}</textarea><div class="ykb"><button type="button" class="btn pri" id="yzK">Kopyala</button></div>
<h3>${n==="Başka"?"Yapay zekâna":n+"'"+({Claude:"a",Grok:"a",Mistral:"e"})[n]} ekle</h3><ol>${YZA[n].map(x=>`<li>${x}</li>`).join("")}<li>Ad olarak CORPUS yaz, adresi yapıştır. Kimlik doğrulama sorarsa "yok" seç.</li><li>Yeni sohbette "CORPUS bağlayıcısını kullan, özetimi getir" yaz.</li></ol>`);
  $("yzK").onclick=async()=>{try{await navigator.clipboard.writeText(u);$("yzK").textContent="Kopyalandı"}catch(e){$("yzU").focus();$("yzU").select();toast("Seçili metni elle kopyala")}}}

/* --- yedek --- */
async function yedekHazirla(){const b=$("yBal"),st=t=>{const s=$("yBs");if(s)s.textContent=t};b.disabled=true;
  try{st("Kayıtlar okunuyor…");await solo.yenile();const docs=solo.kayitlar(),blobs=[];
    const par=[`{"tur":"corpus-yedek","surum":1,"tarih":${JSON.stringify(simdi())},"docs":${JSON.stringify(docs)},"blobs":[`];blobs.forEach((x,i)=>par.push((i?",":"")+JSON.stringify(x)));par.push("]}");
    S.yDosya=new File(par,`corpus-yedek-${todayS()}.json`,{type:"application/json"});const n=$("yBal");if(!n)return;n.disabled=false;n.textContent=`Dosyayı kaydet (${(S.yDosya.size/1048576).toFixed(1)} MB)`;st(`${docs.length} kayıt hazır.`)}
  catch(e){if($("yBal"))$("yBal").disabled=false;st("Yedek alınamadı: "+(e?.message||""))}}
const kontrol=(c,id,d)=>{if(!d||typeof d!=="object"||Array.isArray(d))return"Kayıt { } içinde olmalı";if(!YCOL[c])return"Bilinmeyen koleksiyon: "+c;
  if(c==="exams"&&(!["TYT","AYT","BRANS","IB"].includes(d.kind)||!Array.isArray(d.scores)||!Array.isArray(d.mistakes)))return"Denemede kind (TYT, AYT, BRANS, IB), scores ve mistakes olmalı";
  if((c==="log"||c==="plan")&&!/^\d{4}-\d\d-\d\d$/.test(id))return"Kimlik 2027-01-31 gibi bir tarih olmalı";if(c==="log"&&!Array.isArray(d.items))return"Ajanda gününde items listesi olmalı";if(c==="plan"&&!Array.isArray(d.blocks))return"Planda blocks listesi olmalı";if(id==="config"&&d.series&&!Array.isArray(d.series))return"series bir liste olmalı";return""};
async function yedekOku(f){let j;try{j=JSON.parse(await f.text())}catch(e){toast("Dosya okunamadı");return}
  if(j?.tur!=="corpus-yedek"||!Array.isArray(j.docs)){toast("Bu bir CORPUS yedeği değil");return}
  const at=x=>{["img","cozum","cozumAt","czid"].forEach(a=>delete x[a]);if(x.yazi)delete x.yazi.sekil};const iyi=j.docs.filter(d=>d?.coll&&d.id&&!kontrol(d.coll,d.id,d.data));iyi.forEach(d=>{at(d.data);(d.data.mistakes||[]).forEach(at)});const var_=new Map(solo.kayitlar().map(k=>[k.coll+"/"+k.id,k])),yeni=iyi.filter(d=>!var_.has(d.coll+"/"+d.id)).length,say=c=>iyi.filter(d=>d.coll===c).length;
  pencere("Yedekten geri yükle",`<p>${fd((j.tarih||"").slice(0,10))} tarihli yedek: ${say("exams")} deneme, ${say("log")} ajanda günü, ${say("plan")} plan, ${say("defter")} defter sorusu, ${say("tipler")} soru tipi.</p>${iyi.length<j.docs.length?`<p class="warn">${j.docs.length-iyi.length} bozuk kayıt atlanacak.</p>`:""}
<label class="onay"><input type="radio" name="yM" value="ek" checked> Yalnız eksikleri ekle (${yeni} yeni kayıt)</label><label class="onay"><input type="radio" name="yM" value="uz"> Hepsini yedekteki haliyle yaz (${iyi.length-yeni} kaydın üzerine yazar)</label><p class="note">Yedekte olmayan kayıtların silinmez.</p><p class="note" id="yGs"></p>`,
  {etiket:"Geri yükle",kaydet:async()=>{const uz=document.querySelector("[name=yM]:checked").value==="uz",st=t=>{$("yGs").textContent=t};
    return islem("Yedekten geri yükleme",async()=>{const L=iyi.filter(d=>uz||!var_.has(d.coll+"/"+d.id));let n=0;for(const d of L){if(n++%10===0)st(`Kayıtlar: ${n}/${L.length}`);await S.db.doc(d.coll+"/"+d.id).set(d.data)}},"Geri yüklendi")}})}

/* --- ham kayıt --- */
function hamAc(yol){const c=yol?yol.split("/")[0]:S.yCol||"exams",id=yol?yol.slice(c.length+1):"";const v=yol?solo.kayitlar().find(k=>k.coll===c&&k.id===id)?.data:{};
  pencere(yol?ad(c,id,v):"Yeni kayıt",`<div class="fg"><label class="f">Koleksiyon<select id="hmC" ${yol?"disabled":""}>${Object.keys(YCOL).map(k=>`<option ${k===c?"selected":""}>${k}</option>`).join("")}</select></label><label class="f">Kimlik<input id="hmI" value="${esc(id)}" ${yol?"disabled":""} autocapitalize="none" spellcheck="false"></label></div><textarea class="ham" id="hmV" rows="18" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="Kayıt içeriği">${esc(JSON.stringify(v,null,2))}</textarea><p class="note" id="hmH">Alan adlarını değiştirme, uygulama onları bu adlarla arar.</p>`,
  {kaydet:()=>{const k=$("hmC").value,i=$("hmI").value.trim();const hata=t=>{$("hmH").textContent=t;$("hmH").style.color="var(--bad)";return false};let d;
      // iPad klavyesinin kıvrık tırnakları yalnız metin böyle okunamıyorsa düzeltilir
      const m=$("hmV").value;try{d=JSON.parse(m)}catch(e){try{d=JSON.parse(m.replace(/[“”„]/g,'"'))}catch(_){return hata("Yazım hatası: "+e.message)}}
      if(!i||i.includes("/"))return hata("Kimlik gerekli, içinde / olamaz");const h=kontrol(k,i,d);if(h)return hata(h);if(!yol&&solo.kayitlar().some(x=>x.coll===k&&x.id===i))return hata("Bu kimlikte kayıt var");
      return islem("Ham kayıt",()=>S.db.doc(k+"/"+i).set(d),"Kaydedildi")},
   sil:yol&&yol!=="meta/config"?()=>islem("Ham silme",()=>S.db.doc(yol).delete(),"Silindi"):null})}

/* --- olaylar --- */
document.addEventListener("click",async ev=>{const t=ev.target.closest("button");if(!t||t.closest("dialog"))return;const d=t.dataset;
  if(d.yd){const k=d.yd.lastIndexOf("|");yanlisAc(d.yd.slice(0,k),d.yd.slice(k+1));return}
  if(d.kd){konuAc(d.kd);return}if(t.id==="kdYeni"){konuAc();return}
  if(S.view!=="yonet")return;const y=S.yon;
  if(t.id==="yYeni"){({denemeler:()=>{openExam(null)},ajanda:()=>ajOpen(null),planlar:()=>planEdit(todayS()),defter:()=>dfEdit([{id:uid()+uid(),img:"",soruNo:"",sinav:"",ders:"",unite:"",konu:"",sinif:"",grup:"",durum:"Yanlış",kaynak:"",not:""}]),tipler:()=>tpEdit(),seriler:()=>openSeries(),hatirlatma:()=>hatirAc(),yz:()=>yzYeni(),ham:()=>hamAc()})[y]?.();return}
  if(t.id==="yKarne"){karneAc();return}
  if(t.id==="yToplu2"){ajOpen(null,true);return}
  if(d.yaj)ajOpen(d.yaj);else if(d.ypl)planEdit(d.ypl);else if(d.ydq){const q=S.defter.find(x=>x.id===d.ydq);if(q)dfEdit([q],q)}else if(d.ytp){const q=S.tipler.find(x=>x.id===d.ytp);if(q)tpEdit(q)}else if(d.yse)openSeries(d.yse);
  else if(d.yh!=null)hatirAc(+d.yh);else if(d.yham)hamAc(d.yham);else if(d.yc){S.yCol=d.yc;render()}
  else if(d.ysr){const[i,k]=d.ysr.split("|").map(Number),L=[...S.cfg.series],[s]=L.splice(i,1);L.splice(i+k,0,s);islem("Seri sırası",()=>cfgYaz({series:L}),"Sıra değişti")}
  else if(d.ylv){const[i,k]=d.ylv.split("|").map(Number),L=S.yListe,[s]=L.splice(i,1);if(k)L.splice(i+k,0,s);render()}
  else if(t.id==="ylEkle"){S.yListe.push({d:"",w:"",o:false});render();[...document.querySelectorAll('[data-yl$="|d"]')].at(-1)?.focus()}
  else if(t.id==="ylKaydet"){const L=S.yListe.map(x=>({...x,d:x.d.trim(),w:x.w.trim()})).filter(x=>x.d);if(!L.length){toast("En az bir ders gerekli");return}if(await islem("Çalışma listesi",()=>cfgYaz({planDers:[...new Set(L.map(x=>x.d))],oneri:L.filter(x=>x.o).map(({d,w})=>({d,w}))}),"Kaydedildi")){S.yListe=null;render()}}
  else if(d.ygz!=null)islem("Konu gösterme",()=>cfgYaz({gizli:(S.cfg.gizli||[]).filter((_,i)=>i!==+d.ygz)}),"Yeniden görünür");
  else if(d.ygr!=null){const g=solo.gecmis()[+d.ygr];if(g)geriAl(g)}
  else if(t.id==="yBal"){if(S.yDosya){const f=S.yDosya;if(await dosyaVer(f)){S.yDosya=null;try{await cfgYaz({sonYedek:todayS()});solo.son=null}catch(e){}toast("Yedek dosyası verildi")}}else yedekHazirla()}
  else if(t.id==="ySif")pencere("Şifre değiştir",`<label class="f">Yeni şifre<input type="password" id="sfY" autocomplete="new-password" minlength="8"></label>`,{kaydet:async()=>{const v=$("sfY").value;if(v.length<8){toast("En az 8 karakter");return false}try{await solo.sifre(v);toast("Şifre değişti")}catch(e){toast("Değişmedi: "+e.message);return false}}});
  else if(d.yzi){if(!t.dataset.sure){t.dataset.sure=1;t.textContent="Emin misin?";return}t.disabled=true;try{await solo.yzSil("yz_anahtar",+d.yzi);toast("Bağlantı kapatıldı")}catch(e){toast("Kapatılamadı: "+e.message)}yzCiz()}
  else if(d.yzg){const x=yzG.find(k=>k.no===+d.yzg);if(!x)return;await solo.yenile().catch(()=>{});geriAl({no:"yz"+x.no,L:[{c:x.coll,id:x.id,eski:x.eski,yeni:x.yeni}]},()=>solo.yzSil("yz_gecmis",x.no))}
  else if(t.id==="srG"||t.id==="srK"){const m=$("srM").value.trim();if(!m){toast("Önce ne olduğunu yaz");$("srM").focus();return}const g=m+"\n\n"+cihaz();
    if(t.id==="srG")location.href=`mailto:${solo.iletisim}?subject=${encodeURIComponent("CORPUS Solo: sorun bildirimi")}&body=${encodeURIComponent(g)}`;else try{await navigator.clipboard.writeText(g);toast("Kopyalandı")}catch(e){$("srM").select();toast("Seçili metni elle kopyala")}}
  else if(t.id==="alK")islem("Alan",()=>cfgYaz(alanYama($("alF").querySelector("[data-al]").value)),"Kaydedildi").then(r=>{if(!r)return;S.yListe=null;/* IB derssiz çalışmaz, ders ekranı hemen açılır */if(ib()&&!ibC().dersler.length)ibKur()});
  else if(t.id==="hdK"){const k=hedefOku($("hdF"));if(k)islem("Hedef",()=>cfgYaz(k),"Kaydedildi")}
  else if(t.id==="turAc")tur1();else if(t.id==="turGz")gezi(0);
  else if(d.yzs){try{await navigator.clipboard.writeText(yzsL()[+d.yzs]);toast("Kopyalandı")}catch(e){toast("Kopyalanamadı. Metni basılı tutup seç")}}
  else if(t.id==="yCik")solo.cikis();
  else if(t.id==="yHs")pencere("Hesabını sil",`<p>Hesabın ve bütün kayıtların kalıcı olarak silinir. Bu işlem geri alınamaz.</p><label class="f">Onaylamak için SİL yaz<input id="hsO" autocomplete="off" autocapitalize="characters"></label>`,{etiket:"Kalıcı olarak sil",kaydet:async()=>{if($("hsO").value.trim().toLocaleUpperCase("tr")!=="SİL"&&$("hsO").value.trim().toUpperCase()!=="SIL"){toast("Onaylamak için SİL yaz");return false}try{await solo.hesapSil()}catch(e){toast("Silinemedi: "+e.message);return false}}});
});
document.addEventListener("input",ev=>{const t=ev.target;if(t.dataset.yl&&S.yListe){const[i,k]=t.dataset.yl.split("|");S.yListe[+i][k]=k==="o"?t.checked:t.value}
  if(t.id==="yAra"){S.yAra=t.value;const p=t.selectionStart;render();const n=$("yAra");n.focus();try{n.setSelectionRange(p,p)}catch(e){}}});
document.addEventListener("change",ev=>{const t=ev.target;if(t.id==="yFs")islem("Fetih başlangıcı",()=>cfgYaz({fetihStart:t.value}),"Kaydedildi");if(t.id==="yGf"&&t.files.length){yedekOku(t.files[0]);t.value=""}});
// Telefon uygulaması: hatırlatma bildirimleri ve Android geri tuşu
claude.use("db").then(()=>setTimeout(turKontrol,600)).catch(()=>{});
claude.use("db").then(db=>{if(solo.yerel&&!solo.ornek)db.doc("meta/config").onSnapshot(s=>{if(s.exists)solo.yerel.bildirimKur(s.data().reminders||[]).catch(()=>{})})}).catch(()=>{});
solo.geri=()=>{const m=document.getElementById("metin"),p=[...document.querySelectorAll("#pen")].at(-1);if(m){m.remove();return true}if(gz&&!$("dlg").open){geziKapat();return true}if(p){p.querySelector("#pX").click();return true}if($("dlg").open){$("dfoot").onclick=null;$("dlg").close();return true}if(document.getElementById("authGate"))return false;if(S.view==="yonet"&&S.yon){location.hash="yonet";return true}if(S.view!=="panel"){location.hash="panel";return true}return false};
addEventListener("hashchange",()=>{setTimeout(turKontrol,300);S.yAra="";S.yListe=null;S.yDosya=null});
