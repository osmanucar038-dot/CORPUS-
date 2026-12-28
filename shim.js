// CORPUS — Supabase köprüsü. Sayfanın claude.use("db"|"assets"|"sample") çağrılarını Supabase'e bağlar.
(function(){
const URL_="https://fzgnngeobnopdoskerkv.supabase.co",KEY="sb_publishable_9pHeSjJcW-KkGHO5rgyVUQ_zhT9lHcj";
const sb=window.supabase.createClient(URL_,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
window.__sb=sb;
const cache=new Map();// coll -> Map(id -> data)
const colL=new Map(),docL=new Map();let loaded=false,readyP=null;
const C=c=>{if(!cache.has(c))cache.set(c,new Map());return cache.get(c)};
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
const colSnap=c=>({docs:[...C(c).entries()].map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false,hasPendingWrites:false}});
const docSnap=p=>{const[c,...r]=p.split("/");const id=r.join("/");const d=C(c).get(id);return{id,exists:d!==undefined,data:()=>d,metadata:{fromCache:false,hasPendingWrites:false}}};
function fire(c,id){(colL.get(c)||[]).forEach(f=>{try{f(colSnap(c))}catch(e){console.error(e)}});(docL.get(c+"/"+id)||[]).forEach(f=>{try{f(docSnap(c+"/"+id))}catch(e){console.error(e)}})}
function fireAll(){for(const c of new Set([...cache.keys(),...colL.keys()]))(colL.get(c)||[]).forEach(f=>f(colSnap(c)));for(const[p,a]of docL)a.forEach(f=>f(docSnap(p)))}
async function loadAll(){
  let from=0;const all=[];
  for(;;){const{data,error}=await sb.from("docs").select("coll,id,data").range(from,from+999);if(error)throw error;all.push(...data);if(data.length<1000)break;from+=1000}
  cache.clear();for(const r of all)C(r.coll).set(r.id,r.data);loaded=true;fireAll();
}
let chan=null;
function live(){
  if(chan)sb.removeChannel(chan);
  chan=sb.channel("docs").on("postgres_changes",{event:"*",schema:"public",table:"docs"},p=>{
    if(p.eventType==="DELETE"){const o=p.old||{};if(o.coll){C(o.coll).delete(o.id);fire(o.coll,o.id)}else loadAll()}
    else{const n=p.new;C(n.coll).set(n.id,n.data);fire(n.coll,n.id)}
  }).subscribe();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&loaded){loadAll().catch(()=>{});live()}});
const db={
  collection:c=>({onSnapshot(cb,err){if(!colL.has(c))colL.set(c,[]);colL.get(c).push(cb);if(loaded)cb(colSnap(c));return()=>{const a=colL.get(c);a.splice(a.indexOf(cb),1)}}}),
  doc:p=>{const[c,...r]=p.split("/");const id=r.join("/");return{
    onSnapshot(cb,err){if(!docL.has(p))docL.set(p,[]);docL.get(p).push(cb);if(loaded)cb(docSnap(p));return()=>{const a=docL.get(p);a.splice(a.indexOf(cb),1)}},
    async set(data){const d=clone(data);const old=C(c).get(id);C(c).set(id,d);fire(c,id);
      const{error}=await sb.from("docs").upsert({coll:c,id,data:d},{onConflict:"coll,id"});if(error){if(old===undefined)C(c).delete(id);else C(c).set(id,old);fire(c,id);throw error}},
    async delete(){const old=C(c).get(id);C(c).delete(id);fire(c,id);const{error}=await sb.from("docs").delete().eq("coll",c).eq("id",id);if(error){if(old!==undefined){C(c).set(id,old);fire(c,id)}throw error}}
  }}
};
// Görseller: blobs tablosu, sıkıştırılmış JPEG
const blobURL=new Map();
async function toJpeg(f){const img=await createImageBitmap(f);const s=Math.min(1,1600/Math.max(img.width,img.height));const cv=document.createElement("canvas");cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);return cv.toDataURL("image/jpeg",.82)}
const assets={async upload(f){const u=await toJpeg(f);const id="b"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);const{error}=await sb.from("blobs").insert({id,mime:"image/jpeg",b64:u.split(",")[1]});if(error)throw error;blobURL.set(id,u);return{id}},
 async put(id,mime,b64){const{error}=await sb.from("blobs").upsert({id,mime,b64});if(error)throw error;blobURL.set(id,`data:${mime};base64,${b64}`);return{id}},
 async many(ids){const{data,error}=await sb.from("blobs").select("id,mime,b64").in("id",ids);if(error)throw error;return data||[]},
 async get(id){const{data}=await sb.from("blobs").select("mime,b64").eq("id",id).maybeSingle();return data||null}};
async function blobSrc(id){if(blobURL.has(id))return blobURL.get(id);const{data}=await sb.from("blobs").select("mime,b64").eq("id",id).maybeSingle();const u=data?`data:${data.mime};base64,${data.b64}`:"";blobURL.set(id,u);return u}
new MutationObserver(()=>{document.querySelectorAll('img[src^="/_blob/"]').forEach(async im=>{const id=im.getAttribute("src").slice(7);im.removeAttribute("src");im.dataset.blob=id;const u=await blobSrc(id);if(u)im.src=u})}).observe(document.documentElement,{subtree:true,childList:true});
// Giriş
function gate(){return new Promise(res=>{
  const box=document.createElement("div");box.id="authGate";
  box.innerHTML=`<form id="agF"><div class="agLogo"><img src="icon-192.png" alt=""><b>CORPUS</b></div><p id="agMsg">Giriş yap</p>
  <input id="agE" type="email" autocomplete="username" placeholder="E-posta" required><input id="agP" type="password" autocomplete="current-password" placeholder="Şifre" minlength="6" required>
  <button type="submit" id="agIn">Giriş yap</button><button type="button" id="agUp">İlk kez: hesap aç</button></form>`;
  document.body.appendChild(box);const m=box.querySelector("#agMsg");
  const go=async up=>{const email=box.querySelector("#agE").value.trim(),password=box.querySelector("#agP").value;if(!email||password.length<6){m.textContent="E-posta ve en az 6 karakter şifre gir";return}
    m.textContent="Bekle…";const r=up?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
    if(r.error){m.textContent=/confirm/i.test(r.error.message)?"E-postana gelen onay bağlantısına dokun, sonra giriş yap":"Olmadı: "+r.error.message;return}
    if(!r.data.session){m.textContent="E-postana gelen onay bağlantısına dokun, sonra buradan giriş yap";return}
    box.remove();res(r.data.session)};
  box.querySelector("#agF").onsubmit=e=>{e.preventDefault();go(false)};box.querySelector("#agUp").onclick=()=>go(true);
})}
async function ready(){
  let{data:{session}}=await sb.auth.getSession();
  if(!session)session=await gate();
  const{data:ok,error}=await sb.rpc("claim_owner");
  if(error||!ok){document.body.innerHTML='<p style="padding:40px;font:16px system-ui;color:#e6efff">Bu hesabın CORPUS verisine erişimi yok.</p>';throw new Error("no access")}
  await loadAll();live();return db;
}
window.claude={use:async n=>{if(n==="db"){readyP=readyP||ready();return readyP}if(n==="assets"){await(readyP||ready());return assets}return null}};
window.corpusSignOut=async()=>{await sb.auth.signOut();location.reload()};
})();
