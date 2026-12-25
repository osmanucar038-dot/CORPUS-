// CORPUS 2 — ortak arayüz: olay dağıtımı, sayfalar (sheet), menü, eylem listesi, bildirim, ortak parçalar.
// Ekran modülleri her şeyi buradan alır: import { html, simge, dn, sayfaAc, bildir, … } from "../ui.js";
import { html, ham, kac } from "./html.js"; import { yama } from "./yama.js"; import { simge, altigen, altigenSira } from "./simge.js";
import { db, yerel, yenile } from "./ortak.js"; import { dn, dersKod, planAdi, konuAdi, blokSuresi, aralikYaz } from "./ders.js";
export { html, ham, kac, yama, simge, altigen, altigenSira, dn, dersKod, planAdi, konuAdi, blokSuresi, aralikYaz };
export * from "./grafik.js";

export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const azHareket = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const dar = () => innerWidth < 700;
/** Ekran okuyucuya tek kısa cümle */
export const duyur = m => { const d = $("#duyuru"); if (d) { d.textContent = ""; setTimeout(() => { d.textContent = m }, 30) } };

/* ================= olaylar =================
   <button data-is="tikla" data-id="…">  → isler.tikla(el, olay)
   <input data-girdi="ara">              → girdi.ara(değer, el, olay)   (input ve change)
   Önce açık sayfaya (sheet), sonra görünen ekrana, sonra genel işlere bakılır. İşten sonra o yüzey kendiliğinden yeniden çizilir. */
let genelIsler = {}, ekranAl = () => null;
export function olayBagla({ genel, ekran }) {
  genelIsler = genel; ekranAl = ekran;
  const bul = (el, ad, tur) => { const s = el.closest("dialog.sayfa")?._sayfa; if (s?.def[tur]?.[ad]) return [s.def[tur][ad], s]; if (s) return [tur === "isler" ? genelIsler[ad] : null, null]; const e = ekranAl(); return e?.[tur]?.[ad] ? [e[tur][ad], e] : [tur === "isler" ? genelIsler[ad] : null, null] };
  document.addEventListener("click", ciftDokunma, true);
  document.addEventListener("click", e => {
    const el = e.target.closest?.("[data-is]"); if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
    const [f, y] = bul(el, el.dataset.is, "isler"); if (!f) return void console.error("işleyici yok: " + el.dataset.is); if (el.nodeName !== "INPUT") e.preventDefault();
    const s = y?.def ? y : null; f(el, e, s); if (s) s.acik && s.ciz(); else if (y) yenile();
  });
  const g = e => { const el = e.target.closest?.("[data-girdi]"); if (!el || (e.type === "change" && /^(text|search|number|email|password|textarea|)$/.test(el.type || "") && el.nodeName !== "SELECT")) return; const [f, y] = bul(el, el.dataset.girdi, "girdi"); if (!f) return; const s = y?.def ? y : null; f(el.type === "checkbox" ? el.checked : el.value, el, e, s); if (s) s.acik && s.ciz(); else yenile() };
  document.addEventListener("input", g); document.addEventListener("change", e => { if (e.target.nodeName === "SELECT" || /^(checkbox|radio|date|file)$/.test(e.target.type)) return; g(e) });
}

/** Çift dokunmanın ikincisi, ilk dokunuşla yer değiştiren başka bir düğmeye düşerse sayılmaz. Aynı düğmeye art arda basmak serbesttir. */
let sonTik = null, sonT = -1e9; const CIFT = 400;
/** Az önceki dokunuşla açılan yüzeyin arka planına düşen ikinci dokunuş onu kapatmaz */
const tazeMi = (an, e) => e.timeStamp - an < CIFT;
addEventListener("click", e => { sonT = e.timeStamp }, true);
function ciftDokunma(e) {
  if (!e.detail) return; // klavye
  const h = e.target.closest?.("label,a,button,input,select,textarea,summary,[data-is]"), d = h?.dataset || {}, tik = { t: e.timeStamp, x: e.clientX, y: e.clientY, h, is: d.is || "", imza: h ? [h.nodeName, d.is, d.id, d.v, d.ad, d.i, d.o, h.closest("[data-k]")?.dataset.k, h.getAttribute("href")].join("|") : "" };
  const o = sonTik, dt = o ? tik.t - o.t : 1e9; if (dt < 25) return; // etiketin alanına gönderdiği tık
  if (o?.h && h && dt < 400 && Math.hypot(tik.x - o.x, tik.y - o.y) < 20 && tik.imza !== o.imza && !(h === o.h && tik.is === o.is)) { e.stopPropagation(); e.preventDefault(); return }
  sonTik = tik;
}

/* ================= fotoğraf ================= */
/** <img data-foto="blobId" alt="Soru"> yazılır; adres sonradan dolar. Bulunamazsa öğe .yok sınıfı alır ve seyrelen aralıklarla yeniden denenir: fotoğraf öteki cihazdan sonra gelebilir. */
const fotoYok = new Map(), FOTO_ARA = [5, 15, 30, 60, 120]; let fT = 0;
export function fotoDoldur(kok = document) {
  for (const im of $$("img[data-foto]:not([data-dol])", kok)) {
    const id = im.dataset.foto; if (!id) continue; if (fotoYok.get(id)?.an > Date.now()) { im.classList.add("yok"); continue } im.setAttribute("data-dol", "");
    db.foto.url(id).then(u => { if (!u) throw 0; fotoYok.delete(id); if (im.dataset.foto === id) { im.classList.remove("yok"); im.src = u } }).catch(() => { const y = fotoYok.get(id) || { n: 0, an: 0 }; if (y.an <= Date.now()) fotoYok.set(id, { n: y.n + 1, an: Date.now() + FOTO_ARA[Math.min(y.n, 4)] * 1000 }); if (im.dataset.foto === id) { im.classList.add("yok"); im.removeAttribute("data-dol") } fotoBekle() });
  }
}
/** Ekranda eksik fotoğraf varsa en erken denemeyi kurar */
function fotoBekle() { clearTimeout(fT); const S = $$("img[data-foto]:not([data-dol])").map(im => fotoYok.get(im.dataset.foto)?.an).filter(Boolean); if (S.length) fT = setTimeout(() => { fotoDoldur(); fotoBekle() }, Math.max(500, Math.min(...S) - Date.now() + 50)) }
addEventListener("online", () => { fotoYok.clear(); setTimeout(() => fotoDoldur(), 1500) });

/* ================= bildirim: tek yer, alt orta ================= */
/** Tek cümle noktasız, birden çok cümle noktalı: bildirim ve "neden kapalı" satırı hep aynı yazılır */
const tekCumle = t => /[.:] /.test(t) ? t : String(t).replace(/\.$/, "");
let bT = null, bDef = null, bAn = 0;
/**
 * bildir("Fizik testi fethedildi", {geri: gid})           "Geri al" 7 sn durur, yığında kalır
 * bildir("Silindi", {geri: () => …})                      özel geri alma
 * bildir("Özet kopyalandı")                               3 sn
 * bildir("Kaydedildi", {eylem:["Haritada gör", () => …]})  ek düğme
 * Yer ayrılır: içerik alanı kısalır, bildirim hiçbir düğmeyi örtmez. Sayfa açıksa sayfanın alt şeridine yazılır.
 */
export function bildir(metin, { geri = null, eylem = null, sure, sahip = null } = {}) {
  clearTimeout(bT); metin = tekCumle(metin); bDef = { metin, geri, eylem, sahip }; bAn = Date.now(); bildirimCiz(); duyur(metin); bT = setTimeout(bildirimKapat, sure || (geri || eylem ? 7000 : 3000));
}
export function bildirimKapat() { clearTimeout(bT); bDef = null; bildirimCiz() }
/** Ekran değişince eski bildirim kalkar; geçişle birlikte yazılan kalır. dugmeli: düğmesi olan da kalkar */
export const eskiBildirimKapat = (dugmeli = false) => { if (bDef && Date.now() - bAn > 600 && (dugmeli || !(bDef.geri || bDef.eylem))) bildirimKapat() };
function bildirimCiz() {
  const s = sayfalar.at(-1), yer = s?.el.querySelector(".sy-alt") || $("#bildirim"); $$(".bil").forEach(b => { if (b.parentNode !== yer) b.remove() });
  if (!bDef) { $$(".bil").forEach(b => b.remove()); document.body.toggleAttribute("data-bildirim", false); s?.ciz(); return }
  // Sayfada "neden kapalı" satırı bildirimin üstünde kalır
  yama(yer, html`${s?.neden || ""}<div class="bil cam" data-k="bil"><span>${bDef.metin}</span>${bDef.eylem || bDef.geri ? html`<div>${bDef.eylem ? html`<button type="button" data-is="_eylem">${bDef.eylem[0]}</button>` : ""}${bDef.geri ? html`<button type="button" data-is="_geri">Geri al</button>` : ""}</div>` : ""}</div>`); document.body.toggleAttribute("data-bildirim", !s);
}
const _geri = () => { const d = bDef; bildirimKapat(); if (!d) return; const o = typeof d.geri === "function" ? d.geri() : db.geriAl(d.geri); if (o !== false) { bildir(geriMetni(d.metin)); yenile() } else bildir("Geri alınamadı. Kayıt sonradan değişmiş.") };
/** "TYT Zeta kaydedildi. 90,25 net." → "Geri alındı: TYT Zeta": yapılan iş değil, neyin geri alındığı yazılır */
export const geriMetni = m => {
  const ad = String(m).split(/[.] /)[0].replace(/\.$/, "").replace(/(?:(?:^|\s+)(?:geri|yeniden|deftere|haritadan|listeden|yarına|bugüne|öne))*(?:^|\s+)\p{L}*(?:[dt][ıiuü]|m[ıiuü]yor)$/u, "").trim(); return ad ? `Geri alındı: ${ad}` : "Geri alındı";
};
/** ⌘Z ve "…" menüsündeki "Geri al: X" */
export function sonuGeriAl() { const g = db.gecmis()[0]; if (!g) return bildir("Geri alınacak bir şey yok"); bildir(db.geriAl(g.id) ? geriMetni(g.etiket || "son değişiklik") : "Geri alınamadı. Kayıt sonradan değişmiş."); yenile() }
/** Her "…" menüsündeki aynı satır; geri alınacak bir şey yoksa null */
export const geriOgesi = () => { const g = db.gecmis()[0], t = g?.etiket || "son değişiklik"; return g ? { ad: "Geri al: " + (t.length > 32 ? t.slice(0, 31).trimEnd() + "…" : t), simge: "gerial", is: sonuGeriAl } : null };
export const bildirimIsleri = { _geri, _eylem: () => { const f = bDef?.eylem?.[1]; bildirimKapat(); f?.() } };

/* ================= sayfa (sheet) ================= */
const sayfalar = [];
export const acikSayfa = () => sayfalar.at(-1) || null;
/**
 * Kaydı olan işler için. X solda, başlık ortada, Kaydet sağda. Taslak her değişiklikte cihaza yazılır.
 * sayfaAc({
 *   ad: "deneme-gir",             taslak anahtarı (taslak:false ise tutulmaz)
 *   baslik: "Deneme gir" | d => …,
 *   durum: {…},                   düz JSON; isler/girdi içinde değiştirilir
 *   ciz: (d, s) => html`…`,       her işten sonra yeniden çizilir (odak ve kaydırma korunur)
 *   isler: { ad(el, olay, s) {…} }, girdi: { ad(deger, el, olay, s) {…} },   s.d = durum, s.kapat(), s.ciz(), s.adim(n)
 *   gecerli: d => true | "Konu seç",   false/metin iken Kaydet kapalı, metin altta yazar
 *   kaydet: (d, s) => void | false,    false kapatmaz. Yoksa Kaydet düğmesi çizilmez (yalnız okuma).
 *   kaydetAdi: "Kaydet", geri: d => bool (çok adımlıda X yerine ‹; s.def.geriGit çağrılır), geriGit(d, s),
 *   dolu: d => bool,              yazılmış bir şey var mı (varsayılan: durum değişti mi)
 *   boy: "" | "buyuk" (iPad'de geniş) | "yarim", sonra(el, s), kapandi()
 * }) → s
 */
export function sayfaAc(def) {
  menuKapat(); const eski = def.taslak === false || !def.ad ? null : yerel.al("taslak-" + def.ad), ilk = JSON.stringify(def.durum ?? {});
  const s = { def, d: eski || structuredClone(def.durum ?? {}), acik: true, taslakti: !!eski, an: sonT, acan: document.activeElement }, el = s.el = document.createElement("dialog");
  el.className = "sayfa " + (def.boy || ""); el._sayfa = s; el.setAttribute("aria-labelledby", "sy-b" + sayfalar.length); const no = sayfalar.length;
  const dolu = () => def.dolu ? def.dolu(s.d) : def.kaydet && JSON.stringify(s.d) !== ilk;
  s.ciz = () => {
    if (!s.acik) return; const g = def.gecerli ? def.gecerli(s.d) : true, geri = def.geri?.(s.d), B = typeof def.baslik === "function" ? def.baslik(s.d) : def.baslik;
    yama(el, html`<div class="sy-ust"><button type="button" class="yuv" data-is="_kapat" aria-label="${geri ? "Geri" : def.kaydet ? "Vazgeç" : "Kapat"}">${simge(geri ? "geri" : "kapat")}</button><h2 id="sy-b${no}" tabindex="-1">${B}</h2>${def.kaydet ? html`<button type="button" class="d ana kucuk" data-is="_kaydet" ${g === true ? "" : ham('aria-disabled="true"')}>${typeof def.kaydetAdi === "function" ? def.kaydetAdi(s.d) : def.kaydetAdi || "Kaydet"}</button>` : html`<i class="bosluk"></i>`}</div>
      <div class="sy-ic">${def.ciz(s.d, s)}</div><div class="sy-alt" data-sabit="alt"></div><div data-sabit="menu"></div>`);
    s.neden = typeof g === "string" && g ? html`<p class="sy-neden" data-k="neden">${tekCumle(g)}</p>` : ""; const alt = el.querySelector(".sy-alt"), p = alt.querySelector(".sy-neden"); if (!alt.querySelector(".bil")) yama(alt, s.neden); else if (String(p?.outerHTML || "") !== String(s.neden)) { p?.remove(); if (s.neden) alt.insertAdjacentHTML("afterbegin", String(s.neden)) }
    if (def.ad && def.taslak !== false) { if (dolu()) yerel.koy("taslak-" + def.ad, s.d); else yerel.koy("taslak-" + def.ad, null) } fotoDoldur(el); def.sonra?.(el, s);
  };
  s.kapat = (sil = true) => { if (!s.acik) return; s.acik = false; if (sil && def.ad) yerel.koy("taslak-" + def.ad, null); sayfalar.splice(sayfalar.indexOf(s), 1); el.classList.add("gidiyor"); setTimeout(() => { el.close(); el.remove() }, azHareket() ? 120 : 220); def.kapandi?.(); try { s.acan?.focus?.({ preventScroll: true }) } catch { } if (bDef?.sahip === s) bildirimKapat(); else if (bDef) bildirimCiz(); yenile() };
  // .sy-alt ve menü yeri data-sabit: sayfa yeniden çizilse de bildirim ve açık menü kalır. Tek çıkış yolu: X, arka plan, aşağı çekme, Esc
  s.cik = async () => { if (def.geri?.(s.d)) { def.geriGit(s.d, s); s.ciz(); el.querySelector(".sy-ic").scrollTop = 0; return } if (!def.kaydet || !dolu()) return s.kapat(); const c = await secSor({ baslik: "Yazdıkların ne olsun?", secenekler: [{ id: "sil", ad: "Taslağı sil", kirmizi: true }, ...(def.ad && def.taslak !== false ? [{ id: "sakla", ad: "Taslağı sakla" }] : [])] }); if (c === "sil") s.kapat(); else if (c === "sakla") s.kapat(false) };
  def.isler = { ...def.isler, _kapat: () => { s.cik() }, _kaydet: async () => { if (def.gecerli && def.gecerli(s.d) !== true) return; const r = await def.kaydet(s.d, s); if (r !== false) s.kapat() }, ...bildirimIsleri };
  document.body.append(el); el.addEventListener("cancel", e => { e.preventDefault(); s.cik() }); el.addEventListener("pointerdown", e => { if (e.target === el) { e.preventDefault(); if (!tazeMi(s.an, e)) s.cik() } }); asagiCek(el, s);
  sayfalar.push(s); s.ciz(); el.showModal(); el.querySelector("h2").focus({ preventScroll: true }); if (bDef) bildirimCiz() /* açık bildirim karartmanın arkasında kalmaz */; if (s.taslakti) bildir("Taslak geri geldi", { sahip: s, eylem: ["Baştan başla", () => { s.d = structuredClone(def.durum ?? {}); s.ciz() }] }); return s;
}
function asagiCek(el, s) { let y0 = null, dy = 0; el.addEventListener("pointerdown", e => { if (dar() && e.target.closest(".sy-ust") && !e.target.closest("button")) { y0 = e.clientY; dy = 0; el.setPointerCapture(e.pointerId) } }); el.addEventListener("pointermove", e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); el.style.translate = `0 ${dy}px` }); const bit = () => { if (y0 == null) return; y0 = null; el.style.translate = ""; if (dy > 90) s.cik() }; el.addEventListener("pointerup", bit); el.addEventListener("pointercancel", bit) }

/* ================= eylem listesi ve uyarı ================= */
/** secSor({baslik, metin?, secenekler:[{id, ad, kirmizi?}], uyari?:true}) → Promise<id|null>. Vazgeç hep altta. */
export function secSor({ baslik, metin = "", secenekler, uyari = false, vazgec = "Vazgeç" }) {
  menuKapat(); return new Promise(ok => {
    const el = document.createElement("dialog"); el.className = "sec"; el.setAttribute("role", uyari ? "alertdialog" : "dialog"); el.setAttribute("aria-label", baslik); const once = document.activeElement, an = sonT;
    yama(el, html`<div class="sec-k"><p><b>${baslik}</b>${metin ? html`<span>${metin}</span>` : ""}</p>${secenekler.map(o => html`<button type="button" data-o="${o.id}" class="${o.kirmizi ? "sil" : ""}">${o.ad}</button>`)}</div><button type="button" class="vz" data-o="">${vazgec}</button>`);
    const bit = v => { el.close(); el.remove(); try { once?.focus?.({ preventScroll: true }) } catch { } ok(v || null) };
    el.addEventListener("click", e => { const b = e.target.closest("[data-o]"); if (b) { e.stopPropagation(); bit(b.dataset.o) } else if (e.target === el && !tazeMi(an, e)) bit(null) }); el.addEventListener("cancel", e => { e.preventDefault(); bit(null) }); document.body.append(el); el.showModal(); el.querySelector(".vz").focus({ preventScroll: true });
  });
}

/* ================= menü ================= */
let menuEl = null;
export function menuKapat() { if (menuEl) { const m = menuEl; menuEl = null; m._acan?.setAttribute("aria-expanded", "false"); m.remove() } }
/** menuAc(düğme, [{ad, simge?, is(), kirmizi?, secili?} | "-"]). Düğmenin altında ya da üstünde açılır. */
export function menuAc(acan, L) {
  if (menuEl?._acan === acan) return sonT - menuEl._an < CIFT ? undefined : menuKapat(); menuKapat(); const m = menuEl = document.createElement("div"); m.className = "menu"; m.setAttribute("role", "menu"); m._acan = acan; acan.setAttribute("aria-expanded", "true"); const O = L.filter(Boolean), tikli = O.some(o => o.secili); m._an = sonT;
  yama(m, html`${O.map((o, i) => o === "-" ? html`<hr>` : html`<button type="button" role="menuitem" data-i="${i}" class="${o.kirmizi ? "sil" : ""}">${tikli ? html`<i class="mt">${o.secili ? simge("tik") : ""}</i>` : ""}<span>${o.ad}</span>${o.simge ? simge(o.simge) : ""}</button>`)}`);
  m.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) return; e.stopPropagation(); const f = O[+b.dataset.i].is; menuKapat(); f?.(); acikSayfa()?.ciz(); yenile() }); m.addEventListener("keydown", e => { const B = $$("button", m), i = B.indexOf(document.activeElement); if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); menuKapat(); acan.focus() } else if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); B[(i + (e.key === "ArrowDown" ? 1 : -1) + B.length) % B.length].focus() } });
  (acan.closest("dialog")?.querySelector('[data-sabit="menu"]') || document.body).append(m); const r = acan.getBoundingClientRect(), g = m.offsetWidth, y = m.offsetHeight; m.style.left = Math.max(12, Math.min(innerWidth - g - 12, r.right - g > 12 && r.left > innerWidth / 2 ? r.right - g : r.left)) + "px"; const alt = r.bottom + 8 + y < innerHeight - 12; m.style.top = (alt ? r.bottom + 8 : Math.max(12, r.top - 8 - y)) + "px"; m.style.transformOrigin = `${r.left > innerWidth / 2 ? "right" : "left"} ${alt ? "top" : "bottom"}`; $("button", m)?.focus({ preventScroll: true });
}
document.addEventListener("pointerdown", e => { if (menuEl && !menuEl.contains(e.target) && !menuEl._acan.contains(e.target)) { menuKapat(); const yut = x => { x.stopPropagation(); x.preventDefault() }; document.addEventListener("click", yut, { capture: true, once: true }); setTimeout(() => document.removeEventListener("click", yut, true), 400) } }, true);

/* ================= ortak parçalar ================= */
/** Bölmeli seçim. secenekler: [["tyt","TYT"],…]. Dokununca isler[is](el): el.dataset.v. href verilirse bağlantı olur: href(v) */
export const bolmeli = ({ is, secenekler, secili, etiket, href, sinif = "" }) => html`<div class="seg ${sinif}" role="group" aria-label="${etiket}">${secenekler.map(([v, ad]) => href ? html`<a href="${href(v)}" data-is="git-yerine" ${v === secili ? ham('aria-current="true"') : ""}>${ad}</a>` : html`<button type="button" data-is="${is}" data-v="${v}" aria-pressed="${String(v === secili)}">${ad}</button>`)}</div>`;
/** Süzgeç çipleri, yana kayar. L: [{v, ad, sayi?, ders?}] */
export const cipler = ({ is, L, secili, etiket }) => html`<div class="cips" role="group" aria-label="${etiket}">${L.map(c => html`<button type="button" class="cip" data-is="${is}" data-v="${c.v}" aria-pressed="${String(c.v === secili)}" ${c.ders ? dn(c.ders) : ""}>${c.ders ? ham('<i class="rk"></i>') : ""}${c.ad}${c.sayi != null ? html` <span class="num">${c.sayi}</span>` : ""}</button>`)}</div>`;
/**
 * Liste satırı. git: "#/…" verilirse bağlantı ve › çizilir; is verilirse düğme.
 * satir({k, git?, is?, id?, ders?, on?:html (solda), ad, alt?, son?:html (sağda), sonAlt?, secili?, etiket?})
 */
export const satir = o => { const ic = html`${o.on ?? (o.ders ? ham('<i class="rk"></i>') : "")}<span class="st-o"><b>${o.ad}</b>${o.alt ? html`<small>${o.alt}</small>` : ""}${o.ek || ""}</span>${o.son != null || o.sonAlt ? html`<span class="st-s num">${o.son != null ? html`<b>${o.son}</b>` : ""}${o.sonAlt ? html`<small>${o.sonAlt}</small>` : ""}</span>` : ""}${o.git || o.ok ? simge("ileri", "ok") : ""}`, oz = html`class="st" ${o.ders ? dn(o.ders) : ""} ${o.etiket ? html`aria-label="${o.etiket}"` : ""} ${o.secili ? ham('aria-current="true"') : ""}`;
  return html`<li data-k="${o.k ?? o.ad}">${o.git ? html`<a href="${o.git}" ${oz}>${ic}</a>` : o.is ? html`<button type="button" data-is="${o.is}" data-id="${o.id ?? ""}" ${oz}>${ic}</button>` : html`<div ${oz}>${ic}</div>`}</li>` };
/** Gruplu liste: zemin s1, köşe 26. */
export const liste = (S, sinif = "") => html`<ul class="gl ${sinif}">${S}</ul>`;
/** Uzun listenin son satırı: "Tümünü göster  12" */
export const tumuSatiri = ({ is, v = "", n, acik = false }) => html`<li data-k="hepsi"><button type="button" class="st st-h" data-is="${is}" data-v="${v}"><span class="st-o"><b>${acik ? "Daha az göster" : "Tümünü göster"}</b></span>${acik ? "" : html`<span class="st-s num"><small>${n}</small></span>`}</button></li>`;
/** Boş durum: tek cümle, tek düğme. bos("Deneme yok.", "Deneme gir", "deneme-gir") */
export const bos = (metin, dugme, is, veri = {}) => html`<div class="bos"><p>${metin}</p>${dugme ? html`<button type="button" class="d ana" data-is="${is}" ${ham(Object.entries(veri).map(([k, v]) => `data-${k}="${kac(v)}"`).join(" "))}>${dugme}</button>` : ""}</div>`;
/** − sayı + : sayıya dokununca yazılır. Değer null ise soluk öneri görünür, "öneri" dokunulmadan sayılmaz. */
export const sayac = ({ ad, etiket, deger, oneri = null, birim = "" }) => html`<div class="sy" data-k="sayac-${ad}"><span class="sy-e">${etiket}${deger == null && oneri != null ? html`<button type="button" class="oner" data-is="oneri" data-v="${oneri}" data-ad="${ad}">${oneri} yaz</button>` : ""}</span><button type="button" class="yuv dolu" data-is="eksi" data-ad="${ad}" aria-label="${etiket} azalt">${simge("eksi")}</button><label><input class="num" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-girdi="sayi" data-ad="${ad}" value="${deger ?? ""}" placeholder="–" aria-label="${etiket}" enterkeyhint="done"></label><button type="button" class="yuv dolu" data-is="artir" data-ad="${ad}" aria-label="${etiket} artır">${simge("arti")}</button></div>`;
/** Türkçe harf katlamalı arama: ara("ucgen","Üçgende Benzerlik") → true */
export const katla = s => String(s || "").toLocaleLowerCase("tr").replace(/[çğışöüâîû]/g, c => "cgisouaiu"["çğışöüâîû".indexOf(c)]);
/** Paylaş ya da kopyala */
export async function paylas(baslik, metin) { if (navigator.share && matchMedia("(pointer:coarse)").matches) try { await navigator.share({ title: baslik, text: metin }); return } catch (e) { if (e.name === "AbortError") return } try { await navigator.clipboard.writeText(metin); bildir("Kopyalandı") } catch { sayfaAc({ baslik, durum: {}, ciz: () => html`<textarea class="alan uzun" readonly aria-label="${baslik}">${metin}</textarea>` }) } }
