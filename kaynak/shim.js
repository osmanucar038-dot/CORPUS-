// CORPUS Solo (mağaza): ortak Supabase köprüsü. Giriş, koşullar, kayıt okuma/yazma, geri alma geçmişi, yedek, hesap silme.
// Sayfa buraya claude.use("db" | "assets") ile, yönetim ekranı window.solo ile ulaşır.
(function(){
const AYAR=window.SOLO_AYAR||{};
const oku=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},yazL=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let bag=AYAR.url&&AYAR.key?{url:AYAR.url,key:AYAR.key,sabit:true}:null,uid="",profil=null,ornek=false;try{ornek=!!AYAR.ornek||location.search.includes("ornek=1")||sessionStorage.getItem("solo-ornek")==="1"}catch(e){}
let sb=null;const kur=()=>{sb=window.supabase.createClient(bag.url,bag.key,{auth:{persistSession:true,storageKey:"solo-oturum",autoRefreshToken:true,detectSessionInUrl:true}});sb.auth.onAuthStateChange(o=>{if(o==="PASSWORD_RECOVERY")solo.kurtarma=true})};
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
  let from=0;const all=[];
  for(;;){const{data,error}=await sb.from("docs").select("coll,id,data").order("coll").order("id").range(from,from+999);if(error)throw error;all.push(...data);if(data.length<1000)break;from+=1000}
  cache.clear();for(const r of all)C(r.coll).set(r.id,r.data);loaded=true;fireAll();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&loaded&&!ornek&&Date.now()-sonOku>2e4){sonOku=Date.now();loadAll().catch(()=>{})}});
let sonOku=0;
// Ham yazma: önce ekrana, sonra sunucuya. Sunucu kabul etmezse ekran eski haline döner.
async function yazHam(c,id,d){const old=C(c).get(id);if(d===undefined)C(c).delete(id);else C(c).set(id,d);fire(c,id);if(ornek)return;
  const{error}=d===undefined?await sb.from("docs").delete().eq("coll",c).eq("id",id):await sb.from("docs").upsert({coll:c,id,data:d},{onConflict:"uid,coll,id"});
  if(error){if(old===undefined)C(c).delete(id);else C(c).set(id,old);fire(c,id);throw new Error(ceviri(error.message))}}
// Geçmiş: her yazma eski haliyle saklanır. Aynı grup içindekiler birlikte geri alınır.
const GK="solo-gecmis";let gecmis=[],grupNo=null;
const gecmisOku=()=>{gecmis=ornek?[]:(oku(GK+":"+uid)||[])};
function gecmisYaz(){if(gecmis.length>60)gecmis=gecmis.slice(-60);if(ornek)return;let L=gecmis.slice(),t=JSON.stringify(L);while(t.length>900000&&L.length>1){L=L.slice(Math.ceil(L.length/4));t=JSON.stringify(L)}if(t.length>900000)L=[];yazL(GK+":"+uid,L)}
function not(c,id,eski,yeni){const k={c,id,eski:clone(eski),yeni:clone(yeni)};let g=grupNo&&gecmis.find(x=>x.no===grupNo.no);
  if(!g){g=grupNo?{no:grupNo.no,ad:grupNo.ad,t:Date.now(),L:[]}:{no:Date.now()+"-"+Math.random().toString(36).slice(2,6),t:Date.now(),L:[]};gecmis.push(g)}
  const v=g.L.find(x=>x.c===c&&x.id===id);if(v)v.yeni=k.yeni;else g.L.push(k);solo.son=g;gecmisYaz()}
const ayni=(a,b)=>{const n=x=>x==null?"":JSON.stringify(x,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([p],[q])=>p<q?-1:1)):v);return n(a)===n(b)};
const db={
  collection:c=>({onSnapshot(cb,err){if(!colL.has(c))colL.set(c,[]);colL.get(c).push(cb);if(loaded)cb(colSnap(c));return()=>{const a=colL.get(c);a.splice(a.indexOf(cb),1)}}}),
  doc:p=>{const[c,...r]=p.split("/");const id=r.join("/");return{
    onSnapshot(cb,err){if(!docL.has(p))docL.set(p,[]);docL.get(p).push(cb);if(loaded)cb(docSnap(p));return()=>{const a=docL.get(p);a.splice(a.indexOf(cb),1)}},
    async set(data){const old=C(c).get(id),d=clone(data);await yazHam(c,id,d);not(c,id,old,d)},
    async delete(){const old=C(c).get(id);await yazHam(c,id,undefined);if(old!==undefined)not(c,id,old,undefined)}
  }}
};
const solo=window.solo={yerel:window.soloYerel||null,
  get ornek(){return ornek},get bag(){return bag},son:null,kurtarma:/type=recovery/.test(location.hash),
  // fn içindeki bütün yazmalar tek işlem sayılır
  async grup(ad,fn){if(grupNo)return fn();grupNo={ad,no:Date.now()+"-"+Math.random().toString(36).slice(2,6)};try{return await fn()}finally{grupNo=null}},
  gecmis:()=>gecmis.slice().reverse(),
  // Kayıt o işlemden sonra bir daha değiştiyse true
  cakisir:g=>g.L.some(k=>!ayni(C(k.c).get(k.id),k.yeni)),
  async geriAl(g){for(const k of [...g.L].reverse())await yazHam(k.c,k.id,k.eski===undefined||k.eski===null?undefined:clone(k.eski));gecmis=gecmis.filter(x=>x!==g);if(solo.son===g)solo.son=null;gecmisYaz()},
  kayitlar:()=>[...cache.entries()].flatMap(([c,m])=>[...m.entries()].map(([id,data])=>({coll:c,id,data:clone(data)}))),
  async yenile(){await loadAll()},
  async blobIdler(){if(ornek)return[...yerel.keys()];const L=[];for(let f=0;;f+=1000){const{data,error}=await sb.from("blobs").select("id").order("id").range(f,f+999);if(error)throw error;L.push(...data.map(x=>x.id));if(data.length<1000)return L}},
  async blobYaz(L){if(ornek){L.forEach(b=>yerel.set(b.id,b));return}for(const b of L)blobURL.delete(b.id);const{error}=await sb.from("blobs").upsert(L);if(error)throw error},
  async eposta(){if(ornek)return"Örnek veri";const{data}=await sb.auth.getUser();return data?.user?.email||""},
  async sifre(yeni){const{error}=await sb.auth.updateUser({password:yeni});if(error)throw error},
  async cikis(){if(!ornek){yazL(GK+":"+uid,null);await solo.yerel?.bildirimSil?.().catch(()=>{});await sb.auth.signOut({scope:"local"})}ornekBit();location.hash="";location.reload()},
  get profil(){return profil},surum:AYAR.surum||"1",metin:ad=>metinAc(ad),
  async veriIzni(v){const{error}=await sb.rpc("veri_izni_ver",{p_izin:v,p_surum:solo.surum});if(error)throw new Error(ceviri(error.message));profil={...profil,veri_izni:v}},
  async hesapSil(){const{error}=await sb.rpc("hesabimi_sil");if(error)throw new Error(ceviri(error.message));yazL(GK+":"+uid,null);await solo.yerel?.bildirimSil?.().catch(()=>{});await sb.auth.signOut({scope:"local"}).catch(()=>{});location.hash="";location.reload()}
};
const ornekBit=()=>{try{sessionStorage.removeItem("solo-ornek")}catch(e){}};
// Görseller: blobs tablosu, sıkıştırılmış JPEG
const blobURL=new Map(),yerel=new Map();
async function toJpeg(f){const img=await createImageBitmap(f);const s=Math.min(1,1600/Math.max(img.width,img.height));const cv=document.createElement("canvas");cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);return cv.toDataURL("image/jpeg",.82)}
const assets={async upload(f){const u=await toJpeg(f);const id="b"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);if(ornek)yerel.set(id,{id,mime:"image/jpeg",b64:u.split(",")[1]});else{const{error}=await sb.from("blobs").insert({id,mime:"image/jpeg",b64:u.split(",")[1]});if(error)throw new Error(ceviri(error.message))}blobURL.set(id,u);return{id}},
 async put(id,mime,b64){if(ornek){yerel.set(id,{id,mime,b64});blobURL.set(id,`data:${mime};base64,${b64}`);return{id}}const{error}=await sb.from("blobs").upsert({id,mime,b64});if(error)throw error;blobURL.set(id,`data:${mime};base64,${b64}`);return{id}},
 async many(ids){if(ornek)return ids.map(i=>yerel.get(i)).filter(Boolean);const{data,error}=await sb.from("blobs").select("id,mime,b64").in("id",ids);if(error)throw error;return data||[]},
 async get(id){if(ornek)return yerel.get(id)||null;const{data}=await sb.from("blobs").select("mime,b64").eq("id",id).maybeSingle();return data||null}};
async function blobSrc(id){if(blobURL.has(id))return blobURL.get(id);const data=await assets.get(id);const u=data?`data:${data.mime};base64,${data.b64}`:"";blobURL.set(id,u);return u}
new MutationObserver(()=>{document.querySelectorAll('img[src^="/_blob/"]').forEach(async im=>{const id=im.getAttribute("src").slice(7);im.removeAttribute("src");im.dataset.blob=id;const u=await blobSrc(id);if(u)im.src=u})}).observe(document.documentElement,{subtree:true,childList:true});
// Ekranlar: bağlantı kurma ve giriş
const logo='<div class="agLogo"><img src="icon-192.png" alt=""><b>CORPUS Solo</b></div>';
const kapi=ic=>{document.getElementById("authGate")?.remove();const box=document.createElement("div");box.id="authGate";box.innerHTML=ic;document.body.appendChild(box);return box};
const ceviri=t=>/FOTO_SINIRI/.test(t)?"Fotoğraf alanın doldu. Eski soruları silip yeniden dene.":/KAYIT_SINIRI/.test(t)?"Kayıt sınırına ulaştın.":/failed to fetch|network|load failed/i.test(t)?"İnternet yok gibi. Bağlantını kontrol et.":/invalid login/i.test(t)?"E-posta ya da şifre yanlış":/confirm/i.test(t)?"E-postana gelen onay bağlantısına dokun, sonra giriş yap":/signups? not allowed/i.test(t)?"Yeni hesap kapalı. Var olan hesabınla gir.":/already registered/i.test(t)?"Bu e-posta kayıtlı. Giriş yap.":/rate limit|too many|security purposes/i.test(t)?"Çok sık denendi. Biraz bekle.":"Olmadı: "+t;
const donus=()=>AYAR.web?AYAR.web.replace(/\/?$/,"/")+"app.html":location.origin+location.pathname;
// Yasal metinler uygulamanın içinde açılır
async function metinAc(ad){const k=document.createElement("div");k.id="metin";k.innerHTML='<div class="mt"><button type="button" class="btn">Kapat</button><article>Yükleniyor…</article></div>';document.body.appendChild(k);const kp=()=>k.remove();k.querySelector("button").onclick=kp;k.querySelector("button").focus();
  try{const t=await fetch("yasal/"+ad+".html").then(r=>{if(!r.ok)throw 0;return r.text()});const m=new DOMParser().parseFromString(t,"text/html").querySelector("main");k.querySelector("article").replaceChildren(...m.childNodes)}catch(e){k.querySelector("article").textContent="Metin açılamadı. İnternetini kontrol et."}}
document.addEventListener("click",e=>{const a=e.target.closest("[data-metin]");if(a){e.preventDefault();metinAc(a.dataset.metin)}});
const bagla='<p class="agK"><button type="button" class="agL" data-metin="kosullar">Kullanım koşulları</button> · <button type="button" class="agL" data-metin="gizlilik">Gizlilik ve aydınlatma</button></p>';
function gate(){return new Promise(res=>{let yeni=false;
  const box=kapi(`<form id="agF">${logo}<p id="agMsg" aria-live="polite">Giriş yap</p>
  <input id="agE" type="email" autocomplete="username" placeholder="E-posta" aria-label="E-posta" required><input id="agP" type="password" autocomplete="current-password" placeholder="Şifre" aria-label="Şifre" minlength="8" required>
  <button type="submit" id="agIn">Giriş yap</button><button type="button" id="agUp">Yeni hesap aç</button><button type="button" id="agUn">Şifremi unuttum</button><button type="button" id="agO">Hesapsız dene</button>${bagla}</form>`);
  const q=i=>box.querySelector(i),m=q("#agMsg"),bitir=s=>{box.remove();res(s)};
  const mod=y=>{yeni=y;m.textContent=y?"Yeni hesap: e-posta ve en az 8 karakter şifre":"Giriş yap";q("#agIn").textContent=y?"Hesap aç":"Giriş yap";q("#agUp").textContent=y?"Hesabım var":"Yeni hesap aç";q("#agUn").hidden=y;q("#agP").autocomplete=y?"new-password":"current-password"};
  q("#agO").onclick=()=>{try{sessionStorage.setItem("solo-ornek","1")}catch(e){}ornek=true;bitir(null)};
  q("#agUp").onclick=()=>mod(!yeni);
  const hazir=()=>{if(sb)return true;m.textContent="Sunucu henüz bağlı değil. Hesapsız deneyebilirsin.";return false};
  q("#agF").onsubmit=async e=>{e.preventDefault();if(!hazir())return;const email=q("#agE").value.trim(),password=q("#agP").value;if(!email||password.length<8){m.textContent="E-posta ve en az 8 karakter şifre gir";return}
    m.textContent="Bekle…";q("#agIn").disabled=true;let r;try{r=yeni?await sb.auth.signUp({email,password,options:{emailRedirectTo:donus()}}):await sb.auth.signInWithPassword({email,password})}catch(x){r={error:x}}q("#agIn").disabled=false;
    if(r.error){m.textContent=ceviri(r.error.message);return}
    if(!r.data.session){mod(false);m.textContent="E-postana gelen bağlantıya dokun, sonra buradan giriş yap";return}bitir(r.data.session)};
  q("#agUn").onclick=async()=>{if(!hazir())return;const email=q("#agE").value.trim();if(!email){m.textContent="Önce e-postanı yaz";return}const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:donus()});m.textContent=error?ceviri(error.message):"Sıfırlama bağlantısı e-postana gitti"};
})}
// Koşullar zorunlu, veri izni isteğe bağlı ve ayrı. Biri diğerine bağlanmaz.
function kosullar(){return new Promise(res=>{
  const box=kapi(`<form id="ksF">${logo}<p id="ksM" aria-live="polite">Başlamadan önce</p>
  <fieldset><legend>Yaşın</legend><label><input type="radio" name="ksY" value="1"> 18 yaşında ya da daha büyüğüm</label><label><input type="radio" name="ksY" value="0"> 18 yaşından küçüğüm</label></fieldset>
  <label id="ksV" hidden><input type="checkbox" id="ksVk"><span>Velim ya da vasim koşulları okudu, hesap açmama izin verdi</span></label>
  <label><input type="checkbox" id="ksK"><span>Kullanım koşullarını kabul ediyorum</span></label>
  <div id="ksI" hidden><label><input type="checkbox" id="ksIk"><span><b>İsteğe bağlı:</b> Ders verilerim yapay zekâ eğitiminde kullanılsın</span></label><p class="agK">Ders bazında doğru, yanlış ve hata türlerin. Adın, e-postan, notların ve fotoğrafların girmez. İşaretlemesen de her şey çalışır, istediğin an kapatırsın. <button type="button" class="agL" data-metin="veri-izni">Ayrıntı</button></p></div>
  <button type="submit" class="ana">Başla</button><button type="button" id="ksH">Kabul etmiyorum, hesabımı sil</button>${bagla}</form>`);
  const q=i=>box.querySelector(i),m=q("#ksM"),yas=()=>box.querySelector("[name=ksY]:checked")?.value;
  if(profil){m.textContent="Koşullar güncellendi"}
  box.querySelectorAll("[name=ksY]").forEach(x=>x.onchange=()=>{const y=yas()==="1";q("#ksV").hidden=y;q("#ksI").hidden=!y;if(!y)q("#ksIk").checked=false});
  q("#ksH").onclick=async e=>{const t=e.target;if(!t.dataset.sure){t.dataset.sure=1;t.textContent="Emin misin? Hesap ve veriler silinir";return}try{await solo.hesapSil()}catch(x){m.textContent=x.message}};
  q("#ksF").onsubmit=async e=>{e.preventDefault();const y=yas();if(!y){m.textContent="Yaşını seç";return}if(y==="0"&&!q("#ksVk").checked){m.textContent="Velinin ya da vasinin izni gerekli";return}if(!q("#ksK").checked){m.textContent="Devam etmek için koşulları kabul etmelisin";return}
    m.textContent="Bekle…";const{error}=await sb.rpc("kosul_kabul",{p_yetiskin:y==="1",p_surum:solo.surum});if(error){m.textContent=ceviri(error.message);return}
    profil={...(profil||{}),yetiskin:y==="1",kosul_surum:solo.surum,veri_izni:y==="1"&&!!profil?.veri_izni};const iz=q("#ksIk").checked;
    if(iz!==profil.veri_izni){try{await solo.veriIzni(iz)}catch(x){}}box.remove();res()};
  if(profil?.veri_izni)q("#ksIk").checked=true;
})}
function yeniSifre(){return new Promise(res=>{const box=kapi(`<form id="ysF">${logo}<p id="ysM">Yeni şifreni yaz</p><input id="ysP" type="password" autocomplete="new-password" placeholder="Yeni şifre" minlength="8" required><button type="submit" class="ana">Kaydet</button></form>`);
  box.querySelector("#ysF").onsubmit=async e=>{e.preventDefault();try{await solo.sifre(box.querySelector("#ysP").value);solo.kurtarma=false;box.remove();res()}catch(x){box.querySelector("#ysM").textContent=ceviri(x.message)}}})}
async function ready(){
  const basla=()=>{const o=window.soloOrnek();o.docs.forEach(d=>C(d.coll).set(d.id,d.data));o.blobs.forEach(b=>yerel.set(b.id,b));loaded=true;fireAll();return db};
  if(ornek)return basla();
  if(bag)kur();
  let session=sb?(await sb.auth.getSession()).data.session:null;
  if(!session)session=await gate();
  if(ornek)return basla();
  await new Promise(r=>setTimeout(r));if(solo.kurtarma)await yeniSifre();
  uid=session.user.id;
  const{data,error}=await sb.from("profil").select("yetiskin,kosul_surum,veri_izni").eq("uid",uid).maybeSingle();
  if(error){const box=kapi(`<form>${logo}<p>Sunucuya ulaşılamadı. İnternetini kontrol et.</p><button type="button" class="ana" id="gyT">Yeniden dene</button><button type="button" id="gyC">Çıkış yap</button></form>`);box.querySelector("#gyT").onclick=()=>location.reload();box.querySelector("#gyC").onclick=()=>solo.cikis();throw new Error("no access")}
  profil=data;if(!profil||profil.kosul_surum!==solo.surum)await kosullar();
  gecmisOku();sonOku=Date.now();await loadAll();return db;
}
window.claude={use:async n=>{if(n==="db"){readyP=readyP||ready();return readyP}if(n==="assets"){await(readyP||(readyP=ready()));return assets}return null}};
})();
