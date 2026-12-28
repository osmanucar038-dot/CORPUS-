// CORPUS Solo: Supabase köprüsü. Bağlantı, giriş, kayıt okuma/yazma, geri alma geçmişi, yedek.
// Sayfa buraya claude.use("db" | "assets") ile, yönetim ekranı window.solo ile ulaşır.
(function(){
const AYAR=window.SOLO_AYAR||{};
const oku=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},yazL=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let bag=AYAR.url&&AYAR.key?{url:AYAR.url,key:AYAR.key,sabit:true}:oku("solo-bag"),ornek=false;try{ornek=!!AYAR.ornek||location.search.includes("ornek=1")||sessionStorage.getItem("solo-ornek")==="1"}catch(e){}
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
  for(;;){const{data,error}=await sb.from("docs").select("coll,id,data").range(from,from+999);if(error)throw error;all.push(...data);if(data.length<1000)break;from+=1000}
  cache.clear();for(const r of all)C(r.coll).set(r.id,r.data);loaded=true;fireAll();
}
let chan=null;
function live(){
  if(ornek)return;
  if(chan)sb.removeChannel(chan);
  chan=sb.channel("docs").on("postgres_changes",{event:"*",schema:"public",table:"docs"},p=>{
    if(p.eventType==="DELETE"){const o=p.old||{};if(o.coll){C(o.coll).delete(o.id);fire(o.coll,o.id)}else loadAll()}
    else{const n=p.new;C(n.coll).set(n.id,n.data);fire(n.coll,n.id)}
  }).subscribe();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&loaded){loadAll().catch(()=>{});live()}});
// Ham yazma: önce ekrana, sonra sunucuya. Sunucu kabul etmezse ekran eski haline döner.
async function yazHam(c,id,d){const old=C(c).get(id);if(d===undefined)C(c).delete(id);else C(c).set(id,d);fire(c,id);if(ornek)return;
  const{error}=d===undefined?await sb.from("docs").delete().eq("coll",c).eq("id",id):await sb.from("docs").upsert({coll:c,id,data:d},{onConflict:"coll,id"});
  if(error){if(old===undefined)C(c).delete(id);else C(c).set(id,old);fire(c,id);throw error}}
// Geçmiş: her yazma eski haliyle saklanır. Aynı grup içindekiler birlikte geri alınır.
const GK="solo-gecmis";let gecmis=[],grupNo=null;
const gecmisOku=()=>{gecmis=ornek?[]:(oku(GK+":"+(bag?.url||""))||[])};
function gecmisYaz(){if(gecmis.length>60)gecmis=gecmis.slice(-60);if(ornek)return;let L=gecmis.slice(),t=JSON.stringify(L);while(t.length>900000&&L.length>1){L=L.slice(Math.ceil(L.length/4));t=JSON.stringify(L)}if(t.length>900000)L=[];yazL(GK+":"+bag.url,L)}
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
const solo=window.solo={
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
  async cikis(){if(!ornek)await sb.auth.signOut({scope:"local"});ornekBit();location.reload()},
  bagSil(){yazL("solo-bag",null);ornekBit();location.href=location.pathname}
};
const ornekBit=()=>{try{sessionStorage.removeItem("solo-ornek")}catch(e){}};
// Görseller: blobs tablosu, sıkıştırılmış JPEG
const blobURL=new Map(),yerel=new Map();
async function toJpeg(f){const img=await createImageBitmap(f);const s=Math.min(1,1600/Math.max(img.width,img.height));const cv=document.createElement("canvas");cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);return cv.toDataURL("image/jpeg",.82)}
const assets={async upload(f){const u=await toJpeg(f);const id="b"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);if(ornek)yerel.set(id,{id,mime:"image/jpeg",b64:u.split(",")[1]});else{const{error}=await sb.from("blobs").insert({id,mime:"image/jpeg",b64:u.split(",")[1]});if(error)throw error}blobURL.set(id,u);return{id}},
 async put(id,mime,b64){if(ornek){yerel.set(id,{id,mime,b64});blobURL.set(id,`data:${mime};base64,${b64}`);return{id}}const{error}=await sb.from("blobs").upsert({id,mime,b64});if(error)throw error;blobURL.set(id,`data:${mime};base64,${b64}`);return{id}},
 async many(ids){if(ornek)return ids.map(i=>yerel.get(i)).filter(Boolean);const{data,error}=await sb.from("blobs").select("id,mime,b64").in("id",ids);if(error)throw error;return data||[]},
 async get(id){if(ornek)return yerel.get(id)||null;const{data}=await sb.from("blobs").select("mime,b64").eq("id",id).maybeSingle();return data||null}};
async function blobSrc(id){if(blobURL.has(id))return blobURL.get(id);const data=await assets.get(id);const u=data?`data:${data.mime};base64,${data.b64}`:"";blobURL.set(id,u);return u}
new MutationObserver(()=>{document.querySelectorAll('img[src^="/_blob/"]').forEach(async im=>{const id=im.getAttribute("src").slice(7);im.removeAttribute("src");im.dataset.blob=id;const u=await blobSrc(id);if(u)im.src=u})}).observe(document.documentElement,{subtree:true,childList:true});
// Ekranlar: bağlantı kurma ve giriş
const logo='<div class="agLogo"><img src="icon-192.png" alt=""><b>CORPUS Solo</b></div>';
const kapi=ic=>{document.getElementById("authGate")?.remove();const box=document.createElement("div");box.id="authGate";box.innerHTML=ic;document.body.appendChild(box);return box};
function adresTemiz(u){u=u.trim().replace(/\/+$/,"").replace(/\/rest\/v1$/,"");if(/^[a-z0-9]{20}$/.test(u))u=`https://${u}.supabase.co`;return u}
function anahtarHata(k){if(/^sb_secret_/.test(k))return"Bu gizli anahtar. Onu hiçbir uygulamaya yazma. Publishable anahtarı kopyala.";
  if(/^eyJ/.test(k)){try{if(JSON.parse(atob(k.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).role==="service_role")return"Bu gizli (service_role) anahtar. Publishable anahtarı kopyala."}catch(e){return"Anahtar eksik kopyalanmış"}return""}
  return /^sb_publishable_/.test(k)?"":"Anahtar sb_publishable_ ile başlamalı"}
async function dene(url,key){let r;try{r=await fetch(url+"/rest/v1/rpc/widget_today",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:'{"d":"2000-01-01"}'})}catch(e){return"Adrese ulaşılamadı. Adresi ve interneti kontrol et."}
  if(r.ok)return"";if(r.status===401||r.status===403)return"Anahtar bu projeye ait değil";if(r.status===404)return"Tablolar kurulmamış. Önce kurulum SQL'ini çalıştır.";return"Bağlanamadı (hata "+r.status+")"}
function baglan(){return new Promise(res=>{
  const M=AYAR.mevcut;const box=kapi(`<form id="bgF">${logo}<p id="bgM">Verin nerede dursun?</p>
${M?`<button type="button" id="bgV" class="ana">CORPUS'taki verimi kullan</button>`:""}<button type="button" id="bgY" class="${M?"":"ana"}">Yeni veritabanı bağla</button><button type="button" id="bgO">Örnek veriyle dene</button>
<div id="bgD" hidden><input id="bgU" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Proje adresi" placeholder="https://….supabase.co"><input id="bgK" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Publishable anahtar" placeholder="sb_publishable_…"><button type="submit" class="ana">Bağlan</button><button type="button" id="bgS">Kurulum SQL'ini kopyala</button><a href="https://github.com/osmanucar038-dot/CORPUS-/blob/solo/docs/KURULUM.md" target="_blank" rel="noopener">Kurulum adımları</a></div></form>`);
  const q=i=>box.querySelector(i),m=q("#bgM");const tamam=b=>{bag=b;yazL("solo-bag",b);kur();box.remove();res()};
  if(M)q("#bgV").onclick=()=>tamam({url:M.url,key:M.key});
  q("#bgY").onclick=()=>{q("#bgD").hidden=false;q("#bgY").hidden=true;if(M)q("#bgV").classList.remove("ana");m.textContent="Supabase'deki adresi ve anahtarı yapıştır";q("#bgU").focus()};
  q("#bgO").onclick=()=>{try{sessionStorage.setItem("solo-ornek","1")}catch(e){}ornek=true;box.remove();res()};
  q("#bgS").onclick=async()=>{const t=await fetch("kurulum.sql").then(r=>r.text()).catch(()=>"");try{await navigator.clipboard.writeText(t);m.textContent="Kopyalandı. Supabase'de SQL Editor'a yapıştırıp çalıştır."}catch(e){window.open("kurulum.sql")}};
  q("#bgF").onsubmit=async e=>{e.preventDefault();const url=adresTemiz(q("#bgU").value),key=q("#bgK").value.trim();if(!/^https:\/\/[\w.-]+$/.test(url)){m.textContent="Adres https:// ile başlamalı";return}const h=anahtarHata(key);if(h){m.textContent=h;return}
    m.textContent="Deneniyor…";const s=await dene(url,key);if(s){m.textContent=s;return}tamam({url,key})}})}
const ceviri=t=>/invalid login/i.test(t)?"E-posta ya da şifre yanlış":/confirm/i.test(t)?"E-postana gelen onay bağlantısına dokun, sonra giriş yap":/signups? not allowed/i.test(t)?"Yeni hesap kapalı. Var olan hesabınla gir.":/already registered/i.test(t)?"Bu e-posta kayıtlı. Giriş yap.":/rate limit|too many|security purposes/i.test(t)?"Çok sık denendi. Biraz bekle.":"Olmadı: "+t;
function gate(){return new Promise(res=>{
  const box=kapi(`<form id="agF">${logo}<p id="agMsg">Giriş yap</p>
  <input id="agE" type="email" autocomplete="username" placeholder="E-posta" required><input id="agP" type="password" autocomplete="current-password" placeholder="Şifre" minlength="6" required>
  <button type="submit" id="agIn">Giriş yap</button><button type="button" id="agUp">İlk kez: hesap aç</button><button type="button" id="agUn">Şifremi unuttum</button>${bag.sabit?"":`<button type="button" id="agBg">Bağlantıyı değiştir</button>`}</form>`);
  const q=i=>box.querySelector(i),m=q("#agMsg"),don=location.origin+location.pathname;
  const go=async up=>{const email=q("#agE").value.trim(),password=q("#agP").value;if(!email||password.length<6){m.textContent="E-posta ve en az 6 karakter şifre gir";return}
    m.textContent="Bekle…";const r=up?await sb.auth.signUp({email,password,options:{emailRedirectTo:don}}):await sb.auth.signInWithPassword({email,password});
    if(r.error){m.textContent=ceviri(r.error.message);return}
    if(!r.data.session){m.textContent="E-postana gelen onay bağlantısına dokun, sonra buradan giriş yap";return}
    box.remove();res(r.data.session)};
  q("#agF").onsubmit=e=>{e.preventDefault();go(false)};q("#agUp").onclick=()=>go(true);
  q("#agUn").onclick=async()=>{const email=q("#agE").value.trim();if(!email){m.textContent="Önce e-postanı yaz";return}const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:don});m.textContent=error?ceviri(error.message):"Sıfırlama bağlantısı e-postana gitti"};
  if(q("#agBg"))q("#agBg").onclick=()=>solo.bagSil();
})}
function yeniSifre(){return new Promise(res=>{const box=kapi(`<form id="ysF">${logo}<p id="ysM">Yeni şifreni yaz</p><input id="ysP" type="password" autocomplete="new-password" placeholder="Yeni şifre" minlength="6" required><button type="submit" class="ana">Kaydet</button></form>`);
  box.querySelector("#ysF").onsubmit=async e=>{e.preventDefault();try{await solo.sifre(box.querySelector("#ysP").value);solo.kurtarma=false;box.remove();res()}catch(x){box.querySelector("#ysM").textContent=ceviri(x.message)}}})}
async function ready(){
  if(!ornek){if(bag)kur();else await baglan()}
  if(ornek){const o=window.soloOrnek();o.docs.forEach(d=>C(d.coll).set(d.id,d.data));o.blobs.forEach(b=>yerel.set(b.id,b));loaded=true;fireAll();return db}
  let{data:{session}}=await sb.auth.getSession();
  if(!session)session=await gate();
  await new Promise(r=>setTimeout(r));if(solo.kurtarma)await yeniSifre();
  const{data:ok,error}=await sb.rpc("claim_owner");
  if(error||!ok){const box=kapi(`<form>${logo}<p>${error?"Veritabanına ulaşılamadı. İnterneti kontrol et ya da projenin duraklatılıp duraklatılmadığına bak.":"Bu hesabın bu veriye erişimi yok."}</p><button type="button" class="ana" id="gyT">Yeniden dene</button><button type="button" id="gyC">Başka hesapla gir</button></form>`);box.querySelector("#gyT").onclick=()=>location.reload();box.querySelector("#gyC").onclick=()=>solo.cikis();throw new Error("no access")}
  gecmisOku();await loadAll();live();return db;
}
window.claude={use:async n=>{if(n==="db"){readyP=readyP||ready();return readyP}if(n==="assets"){await(readyP||(readyP=ready()));return assets}return null}};
})();
