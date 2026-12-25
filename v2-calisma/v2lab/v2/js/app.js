// CORPUS 2 — kabuk: açılış, giriş, yönlendirme, sekmeler, + menüsü, süren oturum kapsülü, eşitleme satırı.
import { db, yerel, yolOku, git, yenile, cizimBagla, ekran, bugun, gidilen } from "./ortak.js";
import { html, ham, yama, simge, dn, $, $$, olayBagla, menuAc, menuKapat, secSor, bildir, bildirimIsleri, eskiBildirimKapat, sonuGeriAl, acikSayfa, fotoDoldur, grafikBagla, eksenSig, planAdi } from "./ui.js";
import * as O from "./oturum.js";
import { araAc } from "./ara.js"; import { gunEkle } from "./core.js";

/* ================= yollar ================= */
const SEKME = [["bugun", "Bugün"], ["denemeler", "Denemeler"], ["fetih", "Fetih"], ["ajanda", "Ajanda"], ["defter", "Defter"]];
const YUKLE = {
  bugun: () => import("./views/bugun.js"), seans: () => import("./views/seans.js"), denemeler: () => import("./views/denemeler.js"), "deneme-giris": () => import("./views/deneme-giris.js"), konular: () => import("./views/konular.js"),
  fetih: () => import("./views/fetih.js"), ajanda: () => import("./views/ajanda.js"), defter: () => import("./views/defter.js"), kalem: () => import("./views/kalem.js"), ayarlar: () => import("./views/ayarlar.js"),
};
const MOD = {}; const modAl = async ad => MOD[ad] ||= await YUKLE[ad]();
/** hash → {sekme, mod, yol} */
function coz(Y = yolOku()) {
  const [a, ...r] = Y;
  if (a === "seans") return { sekme: "bugun", mod: "seans", yol: r }; if (a === "ayarlar") return { sekme: "bugun", mod: "ayarlar", yol: r };
  if (a === "fetih" && r[0] === "konular") return { sekme: "fetih", mod: "konular", yol: r.slice(1) }; if (a === "fetih") return { sekme: "fetih", mod: "fetih", yol: r[0] === "harita" ? r.slice(1) : r };
  return SEKME.some(s => s[0] === a) ? { sekme: a, mod: a, yol: r } : { sekme: "bugun", mod: "bugun", yol: [] };
}

/* ================= çizim ================= */
let son = null /* {mod, r, ad, hash} */, ilkCizim = true; const iz = [];
const kaydir = yerel.al("kaydir", {}); let kayT = 0;
const anaAnahtar = c => c.sekme + "/" + c.mod + "/" + (c.mod === "denemeler" ? c.yol[0] || "" : ""), yanAnahtar = () => location.hash;
const hata = e => ({ baslik: "Açılmadı", ana: html`<div class="bos"><p>Bu ekran açılmadı.</p><button type="button" class="d ana" data-is="yeniden">Tekrar dene</button></div>`, _hata: e });

function olc() { const g = innerWidth, y = innerHeight, u = g >= 700 && y >= 500; Object.assign(ekran, { g, y, ustte: u, dar: !u, genis: g >= 1000 && y >= 500 }); const b = document.body.dataset; b.ust = u ? "1" : "0"; b.genis = ekran.genis ? "1" : "0"; b.kisa = y < 500 ? "1" : "0" }

async function ciz() {
  const hal = db.durum().hal; if (hal !== "hazir") return halCiz(hal); $("#giris").hidden = true; document.body.dataset.hal = "hazir";
  const c = coz(); let M = MOD[c.mod]; if (!M) { try { M = await modAl(c.mod) } catch (e) { console.error(e); M = { default: { ciz: () => hata(e) } } } if (coz().mod !== c.mod) return ciz() }
  const V = M.default, yeniEkran = son?.ad !== c.mod, yeniYol = son?.hash !== location.hash; if (yeniEkran && son) try { son.V.kapat?.() } catch (e) { console.error(e) }
  let r; try { r = V.ciz(c.yol, ekran) } catch (e) { console.error(e); r = hata(e) } if (yeniEkran && r.tam) eskiBildirimKapat(true);
  if (yeniYol && c.mod === "konular" && c.yol[0]?.split("|").length > 2) { const S = yerel.al("son-konular", []); if (S[0] !== c.yol[0]) yerel.koy("son-konular", [c.yol[0], ...S.filter(k => k !== c.yol[0])].slice(0, 5)) }
  const B = document.body.dataset, duzen = r.yan || r.duzen === "harita" ? r.duzen || "liste" : "tek", yanVar = !!r.yan, altta = yanVar && !ekran.genis && r.dar === "alt", panel = yanVar && !ekran.genis && r.dar === "panel", ittir = yanVar && !ekran.genis && !altta && !panel && r.secili;
  son = { V, r, ad: c.mod, hash: location.hash, sekme: c.sekme, ittir };
  B.sekme = c.sekme; B.duzen = duzen; B.tam = r.tam ? "1" : "0"; B.goster = ittir ? "yan" : "ana"; B.panel = panel && r.secili ? "1" : "0"; B.geri = r.geriHep ? "1" : "0";
  const ana = $("#ana"), yan = $("#yan"), H = ittir ? "p" : "h1";
  yama(ana, html`${r.tam ? "" : basHtml(r, H, true)}${r.ana}${altta ? html`<div class="alt-bol">${r.yan.ic}</div>` : ""}`);
  yama(yan, yanVar && !altta ? html`${panel ? html`<button type="button" class="tutamak" data-is="geri" aria-label="Kapat"></button>` : ""}${r.yan.baslik ? basHtml({ ...r.yan, geri: null }, ittir ? "h1" : "h2", false) : ""}${r.yan.ic}` : "");
  $("#c-ana").inert = !!ittir; $("#c-yan").inert = !(yanVar && !altta && (ekran.genis || r.secili));
  ustCiz(r, c); sekmeCiz(c); kapsulCiz(c); document.title = (ittir ? r.yan.baslik : r.baslik) + " · CORPUS";
  if (yeniEkran || yeniYol || ilkCizim) { kayitli(ana, anaAnahtar(c), yeniEkran || ilkCizim); if (!panel) kayitli(yan, yanAnahtar(), true); kayBak() }
  if (yeniEkran && !ilkCizim) { ana.classList.remove("gelen"); void ana.offsetWidth; ana.classList.add("gelen") }
  fotoDoldur($("#govde")); eksenSig($("#govde")); try { V.sonra?.(ana, c.yol, yan) } catch (e) { console.error(e) } ilkCizim = false;
  const otr = O.aktif(); if (otr) { const k = oturumda() ? null : otr.id; if (yerel.al("oturum-kucuk") !== k) yerel.koy("oturum-kucuk", k) } // öğrenci oturumdan çıktıysa uygulama kaldığı ekrandan açılır
  if (!r.tam && c.mod !== "ayarlar") { const g = yerel.al("gez", {}); if (g[c.sekme] !== location.hash || g.son !== c.sekme || g.gun !== gezGunu()) yerel.koy("gez", { ...g, [c.sekme]: location.hash, son: c.sekme, gun: gezGunu() }) }
}
/** Yeni gün 04.00'te başlar (Bugün ve Ajanda gibi): o saatten sonra ilk açılış Bugün ekranıdır */
const gezGunu = () => new Date().getHours() < 4 ? gunEkle(bugun(), -1) : bugun();
/** Süren oturumun kendi ekranı: sayaç ya da defter turu */
const oturumda = () => /^#\/(seans|defter\/tekrar)/.test(location.hash);
const kayitli = (el, k, uygula) => { el._k = k; if (uygula) el.scrollTop = kaydir[k] || 0 };
function basHtml(r, H, esit) { const h = H === "h1" ? html`<h1>${r.baslik}</h1>` : H === "h2" ? html`<h2 class="lt">${r.baslik}</h2>` : html`<p class="lt">${r.baslik}</p>`; return html`<header class="bas" data-k="bas"><div class="bas-y">${h}${r.alt ? html`<p class="bas-alt num">${r.alt}</p>` : ""}${esit ? esitSatiri() : ""}</div>${r.arac ? html`<div class="bas-a">${r.arac}</div>` : ""}</header>` }
/** Yalnız bir şey ters gittiğinde görünen küçük satır */
function esitSatiri() { const d = db.durum(), n = d.bekleyen + d.bekleyenFoto; if (d.hata === "disk" && (n || !d.cevrimici)) return html`<p class="esit" data-k="esit">Cihaza kaydedilemiyor. Kapatmadan önce bağlan.</p>`; if (d.hata && n) return html`<p class="esit" data-k="esit">Kaydedilemedi. <button type="button" data-is="esitle">Tekrar dene</button></p>`; if (!d.cevrimici) return html`<p class="esit" data-k="esit">Bağlantı yok. Kayıtlar cihazda.</p>`; return "" }

function ustCiz(r) {
  const geri = r.geri && (ekran.genis ? r.geriHep : true) && (son.ittir || r.geriHep);
  yama($("#ust-sol"), geri ? html`<button type="button" class="yuv cam" data-is="geri" aria-label="Geri">${simge("geri")}</button>` : "");
  yama($("#ust-baslik"), html`${son.ittir ? r.yan.baslik : r.baslik}`); // baslik öğrencinin yazdığı ad olabilir: düz metin hep kaçırılır
  yama($("#ust-sag"), html`${ekran.g >= 820 && ekran.ustte ? html`<button type="button" class="yuv cam" data-is="ara" aria-label="Ara">${simge("ara")}</button>` : ""}<button type="button" class="yuv cam" data-is="ekle" aria-label="Ekle" aria-haspopup="menu">${simge("arti")}</button>`);
}
const sekmeCiz = c => yama($("#sekme"), html`${SEKME.map(([k, ad]) => html`<a href="#/${k}" data-is="sekme" data-v="${k}" ${k === c.sekme ? ham('aria-current="page"') : ""}>${simge(k)}<span>${ad}</span></a>`)}`);
/** Süren oturum: kendi ekranı ve Bugün dışında alt ortada. Bugün'de kart onun yerini tutar. */
function kapsulCiz(c = coz()) {
  const s = O.aktif(), goster = s && c.mod !== "seans" && !(c.mod === "bugun") && !son?.r?.tam; if (!goster) return yama($("#kapsul"), ""); const n = O.sayilar(s), [ad] = s.tur === "defter" ? ["Tekrar"] : planAdi(s.konu ? s.konu.split("|")[2] : s.ders);
  yama($("#kapsul"), html`<a href="#/seans" class="kapsul cam" ${dn(s.ders)} aria-label="${ad}, ${n.bitti ? n.fazla + " dakika fazladan" : n.kalan + " dakika kaldı"}. Oturuma dön"><i style="--p:${n.oran.toFixed(3)}"></i><b>${ad}</b><span class="num">${O.duruyor(s) ? "Durdu" : n.bitti ? "+" + n.fazla + " dk" : n.kalan + " dk"}</span></a>`);
}

/* ================= giriş ve ilk indirme ================= */
let yuklT = 0;
function halCiz(hal) {
  document.body.dataset.hal = hal; const g = $("#giris"); g.hidden = false; clearTimeout(yuklT);
  if (hal === "giris") { if ($("form", g)) girisBekler(g); else { yama(g, html`<form class="giris-k"><h1>Giriş yap</h1><label class="et">E-posta<input class="alan" type="email" name="e" autocomplete="username" autocapitalize="none" required></label><label class="et">Şifre<input class="alan" type="password" name="s" autocomplete="current-password" minlength="6" required></label><p class="bekler" hidden></p><p class="hata" role="alert"></p><button class="d ana tam" type="submit">Giriş yap</button><button class="d sade tam" type="button" data-is="kayit">İlk kez: hesap aç</button></form>`); girisBekler(g) } return }
  if (hal === "erisim-yok") return yama(g, html`<div class="giris-k"><h1>Erişim yok</h1><p>Bu hesap CORPUS kayıtlarını açamıyor.</p><button class="d ana tam" type="button" data-is="cikis">Çıkış yap</button></div>`);
  if (hal === "yukleniyor") { yama(g, ""); yuklT = setTimeout(() => { if (db.durum().hal === "yukleniyor") yama(g, html`<div class="giris-k orta"><p>${db.durum().cevrimici ? "Kayıtlar iniyor" : db.durum().kapali ? "Kayıtlar silinmedi ama şu an açılamıyor. Yeniden deneniyor. Olmazsa uygulamayı kapatıp aç." : db.durum().bekleyen ? `${db.durum().bekleyen} kayıt cihazda bekliyor. Bağlanınca gönderilecek.` : "Bağlantı yok. İlk açılış için internet gerek."}</p></div>`) }, 1000) }
}
/** Gönderilmemiş kayıt varken yeni hesap açılmaz, kaç kayıt durduğu yazılır */
function girisBekler(g) { const n = db.durum().bekleyen, p = $(".bekler", g); p.hidden = !n; p.textContent = n ? `${n} kayıt cihazda bekliyor.` : ""; $('[data-is="kayit"]', g).hidden = !!n }
let girisSuruyor = false;
async function girisYap(f, kayit) { if (girisSuruyor) return; const h = $(".hata", f), e = f.e.value.trim(), s = f.s.value; if (!e || s.length < 6) { h.textContent = "E-posta ve en az 6 karakter şifre gir."; return } h.textContent = kayit ? "Hesap açılıyor" : "Giriş yapılıyor"; const D = [...f.querySelectorAll("button")], bekle = v => { girisSuruyor = v; D.forEach(b => v ? b.setAttribute("aria-disabled", "true") : b.removeAttribute("aria-disabled")) }; bekle(true);
  const dene = async zorla => { try { return await db.giris(e, s, { kayit, zorla }) } catch { return { hata: "İnternet yok." } } }; let r = await dene(false);
  if (r.baska) { const c = await secSor({ uyari: true, baslik: `Önceki hesabın ${r.bekleyen} kaydı bekliyor`, metin: "O hesapla girersen gönderilir.", secenekler: [{ id: "sil", ad: "Kayıtları sil ve gir", kirmizi: true }] }); if (c === "sil") r = await dene(true); else r.hata = "Önceki hesapla giriş yap." }
  bekle(false); h.textContent = r.tamam ? "" : r.hata; yenile() }
document.addEventListener("submit", e => { e.preventDefault(); if (e.target.closest("#giris")) girisYap(e.target, false) });

/* ================= genel işler: her ekrandan data-is ile çağrılır ================= */
const ac = (mod, f) => el => modAl(mod).then(m => m[f]({ ...el?.dataset }), e => { console.error(e); bildir("Açılamadı. Tekrar dene.") });
const isler = {
  ...bildirimIsleri, yeniden: yenile, git: el => git(el.dataset.h), "git-yerine": el => git(el.getAttribute("href"), { yerine: true }),
  sekme: el => { const v = el.dataset.v, c = coz(); if (son?.sekme === v && !["seans", "ayarlar"].includes(c.mod)) { const kok = "#/" + v; if (yolOku().length > 1) { git(kok); return } $("#ana").scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); return } git(yerel.al("gez", {})[v] || "#/" + v) },
  geri: () => { const h = son?.r.geri; if (!h) return; if (iz.at(-2) === h) { iz.pop(); iz.pop(); history.back() } else git(h, { yerine: true }) },
  ekle: el => menuAc(el, [
    { ad: "Deneme", simge: "denemeler", is: () => isler["deneme-gir"]({ dataset: {} }) }, { ad: "Branş", simge: "kalem", is: () => isler["deneme-gir"]({ dataset: { tur: "BRANS" } }) }, { ad: "Günü yaz", simge: "ajanda", is: () => isler["gun-yaz"]({ dataset: {} }) },
    { ad: "Soru", simge: "foto", is: () => isler["soru-ekle"]({ dataset: {} }) }, { ad: "Hatırlatma", simge: "saat", is: () => isler["hatirlatma-ekle"]({ dataset: {} }) }]),
  ara: () => araAc(), "geri-al": () => sonuGeriAl(),
  "deneme-gir": ac("deneme-giris", "denemeGir"), "gun-yaz": ac("ajanda", "gunYaz"), "soru-ekle": ac("defter", "soruEkle"), "plan-duzenle": ac("bugun", "planDuzenle"), "hatirlatma-ekle": ac("bugun", "hatirlatmaEkle"), "oturum-bitir": ac("seans", "oturumBitir"),
  /** data-ders, data-dk, data-tur, data-konu ("TYT|Fizik|Optik"), data-plan, data-ref ("eid|mi"), data-sc */
  "oturum-ac": async el => { const d = el.dataset, o = { ders: d.ders, hedefDk: +d.dk || 0, tur: d.tur || "soru", konu: d.konu || "", plan: d.plan || "", ref: d.ref || "", ...(d.sc ? { sc: d.sc } : {}) }; if (!O.basla(o)) { const s = O.aktif(); const c = await secSor({ baslik: `${planAdi(s.ders)[0]} sürüyor`, metin: "Önce onu bitir.", secenekler: [{ id: "bitir", ad: "Bitir" }, { id: "don", ad: "Oturuma dön" }] }); if (c === "bitir") return isler["oturum-bitir"]({ dataset: {} }); if (c !== "don") return } git("#/seans") },
  esitle: () => { db.esitle().then(t => bildir(t ? "Eşitlendi" : "Olmadı. Kayıtlar cihazda duruyor.")) },
  kayit: el => girisYap(el.closest("form"), true),
  cikis: async () => { let r = await db.cikis(); if (!r.tamam) { const c = await secSor({ uyari: true, baslik: `${r.bekleyen} kayıt gönderilmedi`, metin: "Çıkarsan bu kayıtlar silinir.", secenekler: [{ id: "cik", ad: "Yine de çık", kirmizi: true }] }); if (c !== "cik") return; r = await db.cikis({ zorla: true }) } yenile() },
};
olayBagla({ genel: isler, ekran: () => son?.V }); grafikBagla();

// İki bölmede başka öğe seçmek geçmişi şişirmez
document.addEventListener("click", e => { const a = e.target.closest?.('#ana a[href^="#/"]:not([data-is])'); if (a && ekran.genis && son?.r.secili && !e.metaKey) { e.preventDefault(); iz[iz.length - 1] = a.getAttribute("href"); git(a.getAttribute("href"), { yerine: true }) } });
document.addEventListener("click", e => { const a = e.target.closest?.('a[href^="#/"]'); if (a) baglanti = a.getAttribute("href") }, true);
let baglanti = "";
/** Geri hareketi açık sayfayı kapatır (yazılmış bir şey varsa sorar); arkadaki ekran değişmez */
function geriSayfada() {
  const s = acikSayfa(), sec = document.querySelector("dialog.sec[open]"); if ((!s && !sec) || !son || location.hash === gidilen || location.hash === baglanti || location.hash === son.hash) return false;
  history.pushState(null, "", son.hash); menuKapat(); if (sec) sec.dispatchEvent(new Event("cancel", { cancelable: true })); else s.cik(); return true;
}
addEventListener("hashchange", () => { if (geriSayfada()) return; baglanti = ""; menuKapat(); eskiBildirimKapat(); if (iz.at(-2) === location.hash) iz.pop(); else iz.push(location.hash); yenile() });
addEventListener("resize", () => { olc(); menuKapat(); yenile() });
const kayBak = () => { for (const id of ["ana", "yan"]) $("#c-" + id).toggleAttribute("data-kaydi", $("#" + id).scrollTop > 6); const a = son?.ittir ? $("#yan") : $("#ana"); $("#ust").toggleAttribute("data-kucuk", a.scrollTop > 44) };
document.addEventListener("scroll", e => { const el = e.target; if (el.id !== "ana" && el.id !== "yan") return; kayBak(); if (el._k) { kaydir[el._k] = Math.round(el.scrollTop); clearTimeout(kayT); kayT = setTimeout(() => { const K = Object.keys(kaydir); if (K.length > 60) K.slice(0, K.length - 60).forEach(k => delete kaydir[k]); yerel.koy("kaydir", kaydir) }, 250) } }, { capture: true, passive: true });
addEventListener("keydown", e => {
  const m = e.metaKey || e.ctrlKey, yaz = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.nodeName); if (m && e.key >= "1" && e.key <= "5" && !acikSayfa()) { e.preventDefault(); git(yerel.al("gez", {})[SEKME[e.key - 1][0]] || "#/" + SEKME[e.key - 1][0]) }
  else if (m && e.key.toLowerCase() === "f" && !acikSayfa()) { e.preventDefault(); araAc() } else if (m && e.key.toLowerCase() === "z" && !e.shiftKey && !yaz) { if (son?.V.geriAl?.()) return; e.preventDefault(); sonuGeriAl() } else if (e.key === "Escape" && !acikSayfa()) { menuKapat(); if (son?.r.secili && son.r.geri) isler.geri() }
});

/* ================= klavye =================
   iPad ve iPhone'da klavye ekranı kısaltmaz, üstüne biner. Örttüğü yükseklik --klavye olur; sayfa ve ekran onun üstünde biter. */
const vv = window.visualViewport; let klv = 0;
function klavye() {
  const h = vv.scale > 1.01 ? 0 : Math.round(innerHeight - vv.height), k = h > 40 && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.nodeName) ? h : 0; if (k && vv.offsetTop > 0) scrollTo(0, 0); if (k === klv) return; klv = k;
  document.documentElement.style.setProperty("--klavye", k + "px"); document.body.toggleAttribute("data-klavye", !!k); if (k) requestAnimationFrame(() => document.activeElement?.scrollIntoView?.({ block: "nearest" }));
}
if (vv) { vv.addEventListener("resize", klavye); vv.addEventListener("scroll", klavye) }

/* ================= yaşam ================= */
new ResizeObserver(([x]) => document.documentElement.style.setProperty("--alt-h", Math.round(x.borderBoxSize?.[0]?.blockSize ?? x.target.offsetHeight) + "px")).observe($("#alt"));
let gun = bugun(), dkk = -1; setInterval(() => { if (document.hidden) return; if (bugun() !== gun) { gun = bugun(); yenile() } const s = O.aktif(); if (!s) return; son?.V.vur?.(s); const d = O.sayilar(s).gecen; if (d !== dkk) { dkk = d; if (son?.ad === "bugun") yenile(); else kapsulCiz() } }, 1000);
db.dinle("*", yenile); let dSon = ""; db.dinle("durum", d => { const k = [d.hal, d.cevrimici, d.hata && !!(d.bekleyen + d.bekleyenFoto), d.hal !== "hazir" && d.bekleyen, d.kapali].join(); if (k !== dSon) { dSon = k; yenile() } });
db.dinle("olay", o => { if (o.tur === "silme-iptal") bildir("Silinmedi. Başka cihazda değişmiş."); else if (o.tur === "metin-kaybi") bildir("Yazı iki cihazda değişmiş. İkisi de duruyor.", { sure: 5000 }) });
document.addEventListener("visibilitychange", () => { if (document.hidden) return; const g = yerel.al("gez", {}).gun; if (g && g !== gezGunu() && !acikSayfa() && !document.querySelector("dialog[open]") && !O.aktif() && !son?.r?.tam && location.hash !== "#/bugun") git("#/bugun"); yenile(); if (yeniSurum && !acikSayfa() && !O.aktif()) location.reload(); navigator.serviceWorker?.controller?.postMessage("bak") });
let yeniSurum = false; if ("serviceWorker" in navigator) { navigator.serviceWorker.addEventListener("message", e => { if (e.data?.tur === "yeni-surum") yeniSurum = true }); addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => { })) }

cizimBagla(() => ciz().catch(e => console.error(e))); olc();
const g0 = yerel.al("gez", {}), ilkAcilis = !location.hash || !!(g0.gun && g0.gun !== gezGunu()); if (ilkAcilis) history.replaceState(null, "", g0.gun === gezGunu() && g0.son ? g0[g0.son] : "#/bugun");
await db.baslat();
// Süren oturum varken kapanıp açılan uygulama oturumun ekranına döner; öğrenci onu küçülttüyse kaldığı ekranda kalır
if (ilkAcilis && O.aktif() && yerel.al("oturum-kucuk") !== O.aktif().id) history.replaceState(null, "", "#/seans");
iz.push(location.hash); await ciz(); window.__acildi = true;
(window.requestIdleCallback || (f => setTimeout(f, 600)))(() => Object.keys(YUKLE).forEach(k => modAl(k).catch(e => console.error(k, e))));
