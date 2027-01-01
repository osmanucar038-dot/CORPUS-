// CORPUS Solo (mağaza): ortak Supabase köprüsü. Giriş, koşullar, kayıt okuma/yazma, geri alma geçmişi, yedek, hesap silme.
// Sayfa buraya claude.use("db" | "assets") ile, yönetim ekranı window.solo ile ulaşır.
(function(){
const AYAR=window.SOLO_AYAR||{};
const oku=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},yazL=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let bag=AYAR.url&&AYAR.key?{url:AYAR.url,key:AYAR.key,sabit:true}:null,uid="",profil=null,ornek=false;try{ornek=!!AYAR.ornek||location.search.includes("ornek=1")||sessionStorage.getItem("ogrenci-ornek")==="1"}catch(e){}
let sb=null;const kur=()=>{sb=window.supabase.createClient(bag.url,bag.key,{auth:{persistSession:true,storageKey:"ogrenci-oturum",autoRefreshToken:true,detectSessionInUrl:true}});sb.auth.onAuthStateChange(o=>{if(o==="PASSWORD_RECOVERY")solo.kurtarma=true})};
const cache=new Map();// coll -> Map(id -> data)
const colL=new Map(),docL=new Map();let loaded=false,readyP=null;
const C=c=>{if(!cache.has(c))cache.set(c,new Map());return cache.get(c)};
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
const colSnap=c=>({docs:[...C(c).entries()].map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false,hasPendingWrites:false}});
const docSnap=p=>{const[c,...r]=p.split("/");const id=r.join("/");const d=C(c).get(id);return{id,exists:d!==undefined,data:()=>d,metadata:{fromCache:false,hasPendingWrites:false}}};
function fire(c,id){(colL.get(c)||[]).forEach(f=>{try{f(colSnap(c))}catch(e){console.error(e)}});(docL.get(c+"/"+id)||[]).forEach(f=>{try{f(docSnap(c+"/"+id))}catch(e){console.error(e)}})}
function fireAll(){for(const c of new Set([...cache.keys(),...colL.keys()]))(colL.get(c)||[]).forEach(f=>f(colSnap(c)));for(const[p,a]of docL)a.forEach(f=>f(docSnap(p)))}
async function loadAll(){
  if(ornek){loaded=true;fireAll();return}
  if(salt)return bakYukle();
  let from=0;const all=[];
  for(;;){const{data,error}=await sb.from("docs").select("coll,id,data").order("coll").order("id").range(from,from+999);if(error)throw error;all.push(...data);if(data.length<1000)break;from+=1000}
  cache.clear();for(const r of all)C(r.coll).set(r.id,r.data);loaded=true;fireAll();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&loaded&&!ornek&&!document.querySelector("dialog[open]")&&Date.now()-sonOku>2e4){sonOku=Date.now();loadAll().catch(()=>{})}});
let sonOku=0;
// Ham yazma: önce ekrana, sonra sunucuya. Sunucu kabul etmezse ekran eski haline döner.
async function yazHam(c,id,d){if(salt)throw new Error("Öğrencinin kaydı, yalnız bakabilirsin");const old=C(c).get(id);if(d===undefined)C(c).delete(id);else C(c).set(id,d);fire(c,id);if(ornek)return;
  const{error}=d===undefined?await sb.from("docs").delete().eq("coll",c).eq("id",id):await sb.from("docs").upsert({coll:c,id,data:d},{onConflict:"uid,coll,id"});
  if(error){if(old===undefined)C(c).delete(id);else C(c).set(id,old);fire(c,id);throw new Error(ceviri(error.message))}}
// Geçmiş: her yazma eski haliyle saklanır. Aynı grup içindekiler birlikte geri alınır.
const GK="ogrenci-gecmis";let gecmis=[],grupNo=null;
const gecmisOku=()=>{gecmis=ornek?[]:(oku(GK+":"+uid)||[])};
function gecmisYaz(){if(salt)return;if(gecmis.length>60)gecmis=gecmis.slice(-60);if(ornek)return;let L=gecmis.slice(),t=JSON.stringify(L);while(t.length>900000&&L.length>1){L=L.slice(Math.ceil(L.length/4));t=JSON.stringify(L)}if(t.length>900000)L=[];yazL(GK+":"+uid,L)}
function not(c,id,eski,yeni){const k={c,id,eski:clone(eski),yeni:clone(yeni)};let g=grupNo&&gecmis.find(x=>x.no===grupNo.no);
  if(!g){g=grupNo?{no:grupNo.no,ad:grupNo.ad,t:Date.now(),L:[]}:{no:Date.now()+"-"+Math.random().toString(36).slice(2,6),t:Date.now(),L:[]};gecmis.push(g)}
  const v=g.L.find(x=>x.c===c&&x.id===id);if(v)v.yeni=k.yeni;else g.L.push(k);solo.son=g;gecmisYaz()}
const ayni=(a,b)=>{const n=x=>x==null?"":JSON.stringify(x,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([p],[q])=>p<q?-1:1)):v);return n(a)===n(b)};
let ornekKayit=[];
async function bakYukle(){const L=await solo.koc("veri",{p_ogrenci:salt});if(ornek&&!ornekKayit.length)ornekKayit=solo.kayitlar();cache.clear();for(const r of L)C(r.coll).set(r.id,r.data);const k=C("meta").get("config")||{};C("meta").set("config",{series:[],...k,skin:"apple",temaV:1});fireAll()}
const db={
  collection:c=>({onSnapshot(cb,err){if(!colL.has(c))colL.set(c,[]);colL.get(c).push(cb);if(loaded)cb(colSnap(c));return()=>{const a=colL.get(c);a.splice(a.indexOf(cb),1)}}}),
  doc:p=>{const[c,...r]=p.split("/");const id=r.join("/");return{
    onSnapshot(cb,err){if(!docL.has(p))docL.set(p,[]);docL.get(p).push(cb);if(loaded)cb(docSnap(p));return()=>{const a=docL.get(p);a.splice(a.indexOf(cb),1)}},
    async set(data){const old=C(c).get(id),d=clone(data);await yazHam(c,id,d);not(c,id,old,d)},
    async delete(){const old=C(c).get(id);await yazHam(c,id,undefined);if(old!==undefined)not(c,id,old,undefined)}
  }}
};
/* Koçluk: öğrenciye bakarken önbellekte onun kayıtları durur, yazma kapalıdır */
const odaHata=e=>{const t=e.message||"";return new Error(/schema cache|does not exist|PGRST202/i.test(t+(e.code||""))?"KURULU_DEGIL":({KOD_YOK:"Bu kodla oda bulunamadı",AD_GEREK:"Adını yaz",ODA_YOK:"Bu oda artık yok ya da üyesi değilsin",ODA_DOLU:"Oda dolu",YER_DOLU:"Orası az önce doldu, başka yer seç",ODA_SINIRI:"Oda sınırına ulaşıldı"})[(t.match(/[A-Z_]{4,}/)||[])[0]]||ceviri(t))};
let salt=null;const kocHata=e=>{const t=e.message||"";return new Error(/schema cache|does not exist|PGRST202/i.test(t+(e.code||""))?"KURULU_DEGIL":({KOD_YOK:"Bu kodla koç bulunamadı",AD_GEREK:"Adını yaz",VELI_GEREK:"Velinin ya da vasinin izni gerekli",KOC_SINIRI:"Bağlantı sınırına ulaşıldı",BAG_YOK:"Bu öğrenci artık bağlı değil",PROGRAM_SINIRI:"Onay bekleyen çok program var",PROGRAM:"Programda en az bir ders olmalı",TARIH:"Bugün ya da sonrası için gün seç"})[(t.match(/[A-Z_]{4,}/)||[])[0]]||ceviri(t))};
const solo=window.solo={yerel:window.soloYerel||null,
  get salt(){return salt},get kim(){return uid},
  async oda(ne,arg){if(ornek)return window.soloOrnekOda(ne,arg||{});const{data,error}=await sb.rpc("oda_"+ne,arg||{});if(error)throw odaHata(error);return data},
  // Bildirimler: cihazın adresi yalnız bildirim_kur ile yazılır, okunamaz
  bil:{var:()=>"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window,
    async abone(){const r=await navigator.serviceWorker.getRegistration("./");return r&&await r.pushManager.getSubscription()},
    async rpc(ne,a){const{data,error}=await sb.rpc("bildirim_"+ne,a||{});if(error)throw odaHata(error);return data},
    async oku(){if(ornek)return{durum:"var",cihaz:0};const b=await this.rpc("bak"),v=this.var();return{...b,durum:!v?"yok":Notification.permission==="denied"?"engel":"var",buCihaz:!!(v&&b.cihaz&&await this.abone().catch(()=>null))}},
    async ac(ayar){if(ornek)throw new Error("Bildirim hesap açınca çalışır");if(await Notification.requestPermission()!=="granted")throw new Error("Bildirim izni verilmedi");const b=await this.rpc("bak");if(!b.acik)throw new Error("Bildirimler hazırlanıyor. Birkaç dakika sonra dene.");
      await navigator.serviceWorker.register("sw.js",{scope:"./"});const r=await navigator.serviceWorker.ready,k=Uint8Array.from(atob(b.acik.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
      const a=(await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k})).toJSON();
      await this.rpc("kur",{p_ayar:ayar,p_dilim:Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Istanbul",p_uc:a.endpoint,p_p256dh:a.keys.p256dh,p_auth:a.keys.auth})},
    dene(){return this.rpc("dene")},async kapat(){const a=await this.abone();if(!a)return;await this.rpc("sil",{p_uc:a.endpoint});await a.unsubscribe()}},
  async koc(ne,arg){if(ornek)return window.soloOrnekKoc(ne,arg||{});const{data,error}=await sb.rpc("koc_"+ne,arg||{});if(error)throw kocHata(error);return data},
  async bak(id){salt=id;try{await bakYukle()}catch(e){salt=null;throw e}},
  async bakBitir(){salt=null;if(ornek){cache.clear();ornekKayit.forEach(r=>C(r.coll).set(r.id,r.data));fireAll();return}await loadAll()},
  get ornek(){return ornek},get bag(){return bag},son:null,kurtarma:/type=recovery/.test(location.hash),
  // fn içindeki bütün yazmalar tek işlem sayılır
  async grup(ad,fn){if(grupNo)return fn();grupNo={ad,no:Date.now()+"-"+Math.random().toString(36).slice(2,6)};try{return await fn()}finally{grupNo=null}},
  gecmis:()=>gecmis.slice().reverse(),
  // Kayıt o işlemden sonra bir daha değiştiyse true
  cakisir:g=>g.L.some(k=>!ayni(C(k.c).get(k.id),k.yeni)),
  async geriAl(g){for(const k of [...g.L].reverse())await yazHam(k.c,k.id,k.eski===undefined||k.eski===null?undefined:clone(k.eski));gecmis=gecmis.filter(x=>x!==g);if(solo.son===g)solo.son=null;gecmisYaz()},
  kayitlar:()=>[...cache.entries()].flatMap(([c,m])=>[...m.entries()].map(([id,data])=>({coll:c,id,data:clone(data)}))),
  async yenile(){await loadAll()},
  async eposta(){if(ornek)return"Örnek veri";const{data}=await sb.auth.getUser();return data?.user?.email||""},
  async sifre(yeni){const{error}=await sb.auth.updateUser({password:yeni});if(error)throw error},
  async cikis(){if(!ornek){await sb.rpc("oda_kalk").then(()=>{},()=>{});if(solo.bil.var())await solo.bil.kapat().catch(()=>{});yazL(GK+":"+uid,null);await solo.yerel?.bildirimSil?.().catch(()=>{});await sb.auth.signOut({scope:"local"})}ornekBit();location.hash="";location.reload()},
  get profil(){return profil},surum:AYAR.surum||"1",iletisim:AYAR.eposta||"",metin:ad=>metinAc(ad),
  // Yapay zekâ bağlantısı
  yzAdres:k=>AYAR.url+"/functions/v1/quick-api/"+k,
  async yzOku(){const t=e=>{if(e)throw new Error(/schema cache|does not exist|PGRST205/i.test(e.message+(e.code||""))?"KURULU_DEGIL":ceviri(e.message))};const a=await sb.from("yz_anahtar").select("no,ad,yaz,created_at,son").order("no");t(a.error);const g=await sb.from("yz_gecmis").select("no,ad,coll,id,eski,yeni,at").order("no",{ascending:false}).limit(40);t(g.error);return{anahtar:a.data,gecmis:g.data}},
  async yzAc(ad,yaz){const{data,error}=await sb.rpc("yz_anahtar_ac",{p_ad:ad,p_yaz:yaz});if(error)throw new Error(/ANAHTAR_SINIRI/.test(error.message)?"En çok 5 bağlantı olur. Birini iptal et.":ceviri(error.message));return data},
  async yzSil(tablo,no){const{error}=await sb.from(tablo).delete().eq("no",no);if(error)throw new Error(ceviri(error.message))},
  async hesapSil(){const{error}=await sb.rpc("hesabimi_sil");if(error)throw new Error(ceviri(error.message));yazL(GK+":"+uid,null);await solo.yerel?.bildirimSil?.().catch(()=>{});await sb.auth.signOut({scope:"local"}).catch(()=>{});location.hash="";location.reload()}
};
const ornekBit=()=>{try{sessionStorage.removeItem("ogrenci-ornek")}catch(e){}};
// Ekranlar: bağlantı kurma ve giriş
const logo='<div class="agLogo"><img src="icon-192.png" alt=""><b>CORPUS Solo</b></div>';
const kapi=ic=>{document.getElementById("authGate")?.remove();const box=document.createElement("div");box.id="authGate";box.innerHTML=ic;document.body.appendChild(box);return box};
const ceviri=t=>/KAYIT_SINIRI/.test(t)?"Kayıt sınırına ulaştın.":/failed to fetch|network|load failed/i.test(t)?"İnternet yok gibi. Bağlantını kontrol et.":/invalid login/i.test(t)?"E-posta ya da şifre yanlış":/confirm/i.test(t)?"E-postana gelen onay bağlantısına dokun, sonra giriş yap":/signups? not allowed/i.test(t)?"Yeni hesap kapalı. Var olan hesabınla gir.":/already registered/i.test(t)?"Bu e-posta kayıtlı. Giriş yap.":/rate limit|too many|security purposes/i.test(t)?"Çok sık denendi. Biraz bekle.":"Olmadı: "+t;
const donus=()=>AYAR.web?AYAR.web.replace(/\/?$/,"/")+"app.html":location.origin+location.pathname;
// Yasal metinler uygulamanın içinde açılır
async function metinAc(ad){const k=document.createElement("div");k.id="metin";k.innerHTML='<div class="mt"><button type="button" class="btn">Kapat</button><article>Yükleniyor…</article></div>';document.body.appendChild(k);const kp=()=>k.remove();k.querySelector("button").onclick=kp;k.querySelector("button").focus();
  try{const t=await fetch("yasal/"+ad+".html").then(r=>{if(!r.ok)throw 0;return r.text()});const m=new DOMParser().parseFromString(t,"text/html").querySelector("main");k.querySelector("article").replaceChildren(...m.childNodes)}catch(e){k.querySelector("article").textContent="Metin açılamadı. İnternetini kontrol et."}}
function rehberAc(){const k=document.createElement("div");k.id="metin";k.innerHTML='<div class="mt"><button type="button" class="btn">Kapat</button><article></article></div>';document.body.appendChild(k);k.querySelector("button").onclick=()=>k.remove();const a=k.querySelector("article"),git=x=>{window.rehberCiz(a,x,git);k.scrollTop=0};git("")}
document.addEventListener("click",e=>{if(e.target.closest("[data-rehber]")){e.preventDefault();rehberAc();return}const a=e.target.closest("[data-metin]");if(a){e.preventDefault();metinAc(a.dataset.metin)}});
const bagla='<button type="button" class="agR" data-rehber>Nasıl kullanılır?</button><p class="agK"><button type="button" class="agL" data-metin="kosullar">Kullanım koşulları</button> · <button type="button" class="agL" data-metin="gizlilik">Gizlilik ve aydınlatma</button></p>';
function gate(){return new Promise(res=>{let yeni=false;
  const box=kapi(`<form id="agF">${logo}<p id="agMsg" aria-live="polite">Giriş yap</p>
  <input id="agE" type="email" autocomplete="username" placeholder="E-posta" aria-label="E-posta" required><input id="agP" type="password" autocomplete="current-password" placeholder="Şifre" aria-label="Şifre" minlength="8" required>
  <button type="submit" id="agIn">Giriş yap</button><button type="button" id="agUp">Yeni hesap aç</button><button type="button" id="agUn">Şifremi unuttum</button><button type="button" id="agO">Hesapsız dene</button>${bagla}</form>`);
  const q=i=>box.querySelector(i),m=q("#agMsg"),bitir=s=>{box.remove();res(s)};
  const mod=y=>{yeni=y;m.textContent=y?"Yeni hesap: e-posta ve en az 8 karakter şifre":"Giriş yap";q("#agIn").textContent=y?"Hesap aç":"Giriş yap";q("#agUp").textContent=y?"Hesabım var":"Yeni hesap aç";q("#agUn").hidden=y;q("#agP").autocomplete=y?"new-password":"current-password"};
  q("#agO").onclick=()=>{try{sessionStorage.setItem("ogrenci-ornek","1")}catch(e){}ornek=true;bitir(null)};
  q("#agUp").onclick=()=>mod(!yeni);
  const hazir=()=>{if(sb)return true;m.textContent="Sunucu henüz bağlı değil. Hesapsız deneyebilirsin.";return false};
  q("#agF").onsubmit=async e=>{e.preventDefault();if(!hazir())return;const email=q("#agE").value.trim(),password=q("#agP").value;if(!email||password.length<8){m.textContent="E-posta ve en az 8 karakter şifre gir";return}
    m.textContent="Bekle…";q("#agIn").disabled=true;let r;try{r=yeni?await sb.auth.signUp({email,password,options:{emailRedirectTo:donus()}}):await sb.auth.signInWithPassword({email,password})}catch(x){r={error:x}}q("#agIn").disabled=false;
    if(r.error){m.textContent=ceviri(r.error.message);return}
    if(!r.data.session){mod(false);m.textContent="E-postana gelen bağlantıya dokun, sonra buradan giriş yap";return}bitir(r.data.session)};
  q("#agUn").onclick=async()=>{if(!hazir())return;const email=q("#agE").value.trim();if(!email){m.textContent="Önce e-postanı yaz";return}const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:donus()});m.textContent=error?ceviri(error.message):"Sıfırlama bağlantısı e-postana gitti"};
})}
function kosullar(){return new Promise(res=>{
  const box=kapi(`<form id="ksF">${logo}<p id="ksM" aria-live="polite">Başlamadan önce</p>
  <fieldset><legend>Yaşın</legend><label><input type="radio" name="ksY" value="1"> 18 yaşında ya da daha büyüğüm</label><label><input type="radio" name="ksY" value="0"> 18 yaşından küçüğüm</label></fieldset>
  <label id="ksV" hidden><input type="checkbox" id="ksVk"><span>Velim ya da vasim koşulları okudu, hesap açmama izin verdi</span></label>
  <label><input type="checkbox" id="ksK"><span>Kullanım koşullarını kabul ediyorum</span></label>
  <button type="submit" class="ana">Başla</button><button type="button" id="ksH">Kabul etmiyorum, hesabımı sil</button>${bagla}</form>`);
  const q=i=>box.querySelector(i),m=q("#ksM"),yas=()=>box.querySelector("[name=ksY]:checked")?.value;
  if(profil){m.textContent="Koşullar güncellendi"}
  box.querySelectorAll("[name=ksY]").forEach(x=>x.onchange=()=>{const y=yas()==="1";q("#ksV").hidden=y});
  q("#ksH").onclick=async e=>{const t=e.target;if(!t.dataset.sure){t.dataset.sure=1;t.textContent="Emin misin? Hesap ve veriler silinir";return}try{await solo.hesapSil()}catch(x){m.textContent=x.message}};
  q("#ksF").onsubmit=async e=>{e.preventDefault();const y=yas();if(!y){m.textContent="Yaşını seç";return}if(y==="0"&&!q("#ksVk").checked){m.textContent="Velinin ya da vasinin izni gerekli";return}if(!q("#ksK").checked){m.textContent="Devam etmek için koşulları kabul etmelisin";return}
    m.textContent="Bekle…";const{error}=await sb.rpc("kosul_kabul",{p_yetiskin:y==="1",p_surum:solo.surum});if(error){m.textContent=ceviri(error.message);return}
    profil={...(profil||{}),yetiskin:y==="1",kosul_surum:solo.surum};box.remove();res()};
})}
function yeniSifre(){return new Promise(res=>{const box=kapi(`<form id="ysF">${logo}<p id="ysM">Yeni şifreni yaz</p><input id="ysP" type="password" autocomplete="new-password" placeholder="Yeni şifre" minlength="8" required><button type="submit" class="ana">Kaydet</button></form>`);
  box.querySelector("#ysF").onsubmit=async e=>{e.preventDefault();try{await solo.sifre(box.querySelector("#ysP").value);solo.kurtarma=false;box.remove();res()}catch(x){box.querySelector("#ysM").textContent=ceviri(x.message)}}})}
async function ready(){
  const basla=()=>{const o=window.soloOrnek();o.docs.forEach(d=>C(d.coll).set(d.id,d.data));loaded=true;fireAll();return db};
  if(ornek)return basla();
  if(bag)kur();
  let session=sb?(await sb.auth.getSession()).data.session:null;
  if(!session)session=await gate();
  if(ornek)return basla();
  await new Promise(r=>setTimeout(r));if(solo.kurtarma)await yeniSifre();
  uid=session.user.id;
  const{data,error}=await sb.from("profil").select("yetiskin,kosul_surum").eq("uid",uid).maybeSingle();
  if(error){const box=kapi(`<form>${logo}<p>Sunucuya ulaşılamadı. İnternetini kontrol et.</p><button type="button" class="ana" id="gyT">Yeniden dene</button><button type="button" id="gyC">Çıkış yap</button></form>`);box.querySelector("#gyT").onclick=()=>location.reload();box.querySelector("#gyC").onclick=()=>solo.cikis();throw new Error("no access")}
  profil=data;if(!profil||profil.kosul_surum!==solo.surum)await kosullar();
  gecmisOku();sonOku=Date.now();await loadAll();return db;
}
window.claude={use:async n=>{if(n==="db"){readyP=readyP||ready();return readyP}return null}};
})();
