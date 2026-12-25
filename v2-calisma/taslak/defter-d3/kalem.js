// Kalem — fotoğrafın üstüne çizim. SAHİBİ: defter mühendisi. CSS: css/defter.css (.km*).
/**
 * kalemKur(kok, {defterId, img, t?, surdur?, foto?, bosMetin?, salt?, cizgiler?, degisti?(cizgiler)}) →
 *   {geriAl(), yinele(), geriVar(), yineleVar(), temizle(), arac(ad), renk(c), sayfaEkle(), onizle(cozum|null), bosMu(), cizgiler(), kaydet(): Promise<{cozum}>, kapat(): Promise}
 * kok kaydırılan kutudur; içini kalem kurar. surdur: t kimlikli yarım çözümü açar. Fotoğrafın altında 0,9 × genişlik boş kâğıt, "Sayfa ekle" ile uzar.
 *
 * Çizgi biçimi eski uygulamayla aynı: [{c:"#hex", w:sayı, e:bool, p:[[x,y,basınç]…]}], x ve y genişliğe oranlı.
 * Kayıt (t = çözümün zaman kimliği, 36'lık):
 *   czs-<defterId>-<t>  bu çözümün çizgileri. Her çizgiden sonra yazılır.
 *   czs-<defterId>      eski uygulamanın okuduğu son çözüm. Öncekinin kopyası güvende değilse ÜSTÜNE YAZILMAZ.
 *   cz-<defterId>-<t>   PNG, yalnız ilk 0,9'luk sayfa: eski uygulama onu fotoğrafın üstüne tam oturtur.
 *   defter.cozum/cozumAt son çözüm; öncekiler defter.eskiCozum [{img, cizgi, at, foto?}]. foto: benzer soru üstünde çözüldüyse o fotoğraf.
 */
import { html, yama, simge } from "../ui.js"; import { db, yerel } from "../ortak.js";

export const BOS_ORAN = .9, RENKLER = [["#111111", "Siyah"], ["#1d4ed8", "Mavi"], ["#dc2626", "Kırmızı"], ["#15803d", "Yeşil"]];
const EN_COK_SAYFA = 8, EN_COK_ALAN = 15e6, PNG_G = 1200;
const YAZ_ARA = 500, YAZ_EN_GEC = 1500; // ms: çizgi bitince beklenen süre · ara vermeden çizerken de bu kadarda bir yazılır

/* ---------- araçlar: cihazda hatırlanır ---------- */
export const araclar = { renk: RENKLER[0][0], silgi: false, kalin: false, parmak: false, ...yerel.al("kalem", {}), silgi: false };
export function aracYap(d) { Object.assign(araclar, d); const { silgi, ...k } = araclar; yerel.koy("kalem", k) }

/* ---------- çizim: eski uygulamayla aynı kalınlık kuralı ---------- */
const parca = (x, G, s, a, b) => { x.globalCompositeOperation = s.e ? "destination-out" : "source-over"; x.strokeStyle = s.c; x.lineWidth = (s.e ? 18 : s.w * (.55 + (b[2] ?? .5))) * G / 600; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(a[0] * G, a[1] * G); x.lineTo(b[0] * G, b[1] * G); x.stroke() };
const cizgiCiz = (x, G, s) => { const p = s.p || []; if (p.length === 1) parca(x, G, s, p[0], p[0]); for (let i = 1; i < p.length; i++) parca(x, G, s, p[i - 1], p[i]) };
const hepsiniCiz = (x, G, L) => { L.forEach(s => cizgiCiz(x, G, s)); x.globalCompositeOperation = "source-over" };
const enAlt = L => L.reduce((m, s) => s.e ? m : Math.max(m, ...(s.p || []).map(p => p[1])), 0);
/** Cihazdaki acil yedek: {L, foto, img}; ilk sürümde yalnız çizgi dizisiydi */
const yedekOku = v => Array.isArray(v) ? { L: gecerliCizgi(v), foto: "" } : v?.L ? { ...v, L: gecerliCizgi(v.L) } : null;
const gecerliCizgi = L => Array.isArray(L) ? L.filter(s => Array.isArray(s?.p) && s.p.length) : [];

/* ---------- kayıtlı çözümler ---------- */
const sonek = id => (id || "").split("-").at(-1);
/** Sorunun bütün çözümleri, yeniden eskiye: [{img, cizgi, at, foto?, t}] */
export const cozumler = q => [...(q.cozum ? [{ img: q.cozum, at: q.cozumAt || "", t: sonek(q.cozum), son: true }] : []), ...(q.eskiCozum || []).map(c => ({ ...c, t: sonek(c.img) })).reverse()].map(c => ({ cizgi: `czs-${q.id}-${c.t}`, ...c })).sort((a, b) => (b.at || "").localeCompare(a.at || ""));
/** Çözümün çizgileri; yoksa null (o zaman PNG gösterilir) */
export async function cozumCizgileri(q, c) { for (const id of [c.cizgi, c.son && !c.foto ? "czs-" + q.id : ""]) if (id) try { const L = await db.foto.json(id); if (L) return gecerliCizgi(L) } catch { } return null }

const acik = new Set(); let kapanan = Promise.resolve();
const hepsiniYedekle = () => acik.forEach(k => k._yedekle());
addEventListener("pagehide", hepsiniYedekle); document.addEventListener("visibilitychange", () => { if (document.hidden) hepsiniYedekle() });

export function kalemKur(kok, { defterId = "", img = "", t = "", surdur = false, foto = "", bosMetin = "", salt = false, cizgiler: ilk = null, degisti = () => { } } = {}) {
  let L = gecerliCizgi(ilk), islem = L.map(s => ({ s })), ileri = [], sayfa = 1, fotoOran = null /* fotoğraf yüksekliği / genişlik */, G = 0, hazir = false, kapali = false, onda = null /* önizlenen çizgiler */;
  t ||= Date.now().toString(36); if (!salt && kok.isConnected) kalemeDon(); const kendi = `czs-${defterId}-${t}`, png = `cz-${defterId}-${t}`, yedek = "cizgi-" + kendi;
  yama(kok, html`<div class="km-k"><div class="km-f">${img ? html`<img alt="Soru fotoğrafı" draggable="false">` : bosMetin ? html`<p class="km-b">${bosMetin}</p>` : ""}</div><canvas role="img" aria-label="Çizim alanı"></canvas><img class="km-e" alt="" hidden></div>${salt ? "" : html`<button type="button" class="km-s">${simge("arti")}Sayfa ekle</button>`}`);
  const kagit = kok.firstElementChild, im = kok.querySelector(".km-f img"), cv = kok.querySelector("canvas"), eskiIm = kok.querySelector(".km-e"), ctx = cv.getContext("2d");

  /** Yeni kâğıt ve yeni sayfa hep kalemle başlar: ilk darbe çizer */
  function kalemeDon() { if (araclar.silgi) { aracYap({ silgi: false }); queueMicrotask(() => kapali || degisti(L)) } }

  /* ---------- ölçü ---------- */
  let D = 1;
  function boyutla() {
    if (kapali || fotoOran == null) return; G = kagit.clientWidth; if (!G) return;
    const gor = onda || L; sayfa = Math.max(sayfa, Math.min(EN_COK_SAYFA, Math.ceil((enAlt(gor) - fotoOran) / BOS_ORAN - .02)), 1);
    const Y = G * (salt && eskiIm.hidden ? Math.max(fotoOran, Math.min(enAlt(gor) + .04, fotoOran + BOS_ORAN * EN_COK_SAYFA), .3) : fotoOran + BOS_ORAN * sayfa); D = Math.min(Math.max(2, devicePixelRatio || 1), 3, Math.sqrt(EN_COK_ALAN / (G * Y)));
    kagit.style.height = Y + "px"; cv.width = Math.round(G * D); cv.height = Math.round(Y * D); cv.style.height = Y + "px"; ciz();
  }
  function ciz() { ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, cv.width, cv.height); hepsiniCiz(ctx, G * D, onda || L) }
  const olcer = new ResizeObserver(() => { if (Math.abs(kagit.clientWidth - G) > .5) boyutla() }); olcer.observe(kagit);

  /* ---------- açılış: fotoğraf inmeden mürekkep kabul edilmez, yoksa çizgi kayar ---------- */
  const fotoAl = async () => {
    if (!img) { fotoOran = bosMetin ? .12 : 0; return true }
    kagit.classList.remove("yok"); try { const u = await db.foto.url(img); if (!u) throw 0; im.src = u; await im.decode(); fotoOran = im.naturalHeight / im.naturalWidth || 0; return true } catch { return false }
  };
  const kur = (async () => {
    const f = fotoAl(); if (!ilk && !salt && defterId) { const Y = yedekOku(yerel.al(yedek)); let S = Y?.L; if (!S && surdur) { await kapanan; try { S = await db.foto.json(kendi) } catch { } } if (S) { const ek = L; L = gecerliCizgi(S).concat(ek); islem = L.map(s => ({ s })) } if (Y) kirli = 1 }
    const tamam = await f; if (kapali) return; if (!tamam) return fotoYok(); hazir = true; kagit.classList.add("hazir"); boyutla(); if (kirli) planla(); degisti(L);
  });
  function fotoYok() { kagit.classList.add("yok"); yama(kagit.firstElementChild, html`<div class="km-y"><p>${navigator.onLine === false || !db.durum().cevrimici ? "Fotoğraf bu cihazda yok. Bağlantı gelince iner." : "Fotoğraf bulunamadı."}</p><button type="button" class="km-s">Tekrar dene</button></div>`); const b = kagit.querySelector(".km-s"); b.onclick = () => { yama(kagit.firstElementChild, html``); kagit.firstElementChild.append(im); fotoAl().then(o => { if (kapali) return; if (!o) return fotoYok(); hazir = true; kagit.classList.add("hazir"); boyutla(); degisti(L) }) } }

  /* ---------- kayıt ---------- */
  // Üç kopya ayrı ayrı izlenir: kirli = czs-…-t, pngKirli = cz-…-t, aynaKirli = eski uygulamanın okuduğu czs-<defterId>
  let kirli = 0, pngKirli = false, aynaKirli = false, zaman = 0, bekleyen = 0 /* yazılmamış ilk çizginin anı */, sira = Promise.resolve();
  const planla = () => { if (!defterId || salt) return; clearTimeout(zaman); const t = performance.now(); bekleyen ||= t; zaman = setTimeout(() => { bekleyen = 0; sirala(cizgiYaz) }, Math.max(0, Math.min(YAZ_ARA, bekleyen + YAZ_EN_GEC - t))) };
  const sirala = f => sira = sira.then(f).catch(e => console.error("kalem", e));
  const defterAl = () => db.al("defter", defterId);
  const yedekle = () => yerel.koy(yedek, { L, foto, img });
  /** Fotoğrafın oranı bilinmeden resim çizilemez; o zaman mürekkep cihazdaki yedekte bekler */
  async function cizgiYaz() {
    if (!kirli || !defterId || fotoOran == null) return; kirli = 0; pngKirli = aynaKirli = true; try { await db.foto.koy(kendi, "application/json", L) } catch (e) { kirli = 1; yedekle(); throw e }
    const q = defterAl(); if (q && L.length && !bagliMi(q)) { await pngYaz(); bagla() } if (!kirli) yerel.koy(yedek, null);
  }
  const bagliMi = q => q.cozum === png || (q.eskiCozum || []).some(c => c.img === png);
  async function pngYaz() {
    if (!pngKirli || !L.length || fotoOran == null) return; pngKirli = false; const c = document.createElement("canvas"); c.width = PNG_G; c.height = Math.round(PNG_G * (fotoOran + BOS_ORAN)); hepsiniCiz(c.getContext("2d"), PNG_G, L);
    const b = await new Promise(r => c.toBlob(r, "image/png")); c.width = c.height = 0; if (b) await db.foto.koy(png, "image/png", b);
  }
  /** İlk çizgide soruya bağlanır; önceki çözüm eskiCozum'a geçer, hiçbir şey silinmez */
  function bagla() {
    const at = new Date().toISOString(); db.guncelle("defter", defterId, q => {
      if (bagliMi(q)) return q; if (foto) q.eskiCozum = [...(q.eskiCozum || []), { img: png, cizgi: kendi, at, foto }];
      else { if (q.cozum) q.eskiCozum = [...(q.eskiCozum || []), { img: q.cozum, cizgi: `czs-${defterId}-${sonek(q.cozum)}`, at: q.cozumAt || "" }]; q.cozum = png; q.cozumAt = at }
      return q;
    }, { etiket: "Çözüm" });
  }
  /** Eski uygulamanın kopyası. Önceki çizgiler kendi kimliğiyle saklanmadan üstüne yazılmaz. */
  async function aynala() {
    if (!aynaKirli) return; const q = defterAl(); if (foto || !q || q.cozum !== png) { aynaKirli = false; return } const once = (q.eskiCozum || []).filter(c => !c.foto).at(-1);
    if (once) try { if (!await db.foto.json(once.cizgi)) { const S = await db.foto.json("czs-" + defterId); if (S) await db.foto.koy(once.cizgi, "application/json", S) } } catch { return } // çevrimdışı ve önceki inmemiş: yedek kalır, sonraki açılışta
    aynaKirli = false; await db.foto.koy("czs-" + defterId, "application/json", L);
  }
  /** Hepsi silindiyse bağ geri çekilir, bir önceki çözüm yeniden son çözüm olur */
  async function cozumuCek() {
    const q = defterAl(); if (!q || !bagliMi(q)) return; let once = null;
    db.toplu("", tx => tx.guncelle("defter", defterId, d => { if (d.cozum === png) { const E = d.eskiCozum || [], i = E.findLastIndex(c => !c.foto); if (i >= 0) { once = E[i]; d.cozum = once.img; d.cozumAt = once.at; d.eskiCozum = E.filter((_, j) => j !== i) } else { delete d.cozum; delete d.cozumAt } } else d.eskiCozum = d.eskiCozum.filter(c => c.img !== png); return d }), { gecmissiz: true });
    if (!foto) { let S = []; if (once) try { S = await db.foto.json(once.cizgi) } catch { S = null } if (S) await db.foto.koy("czs-" + defterId, "application/json", S) }
  }
  async function kaydet() {
    if (!defterId || salt) return {}; clearTimeout(zaman); bekleyen = 0;
    await sirala(async () => { if (!(kirli || pngKirli || aynaKirli) || fotoOran == null) return; await cizgiYaz(); if (L.length) { await pngYaz(); await aynala() } else { await cozumuCek(); pngKirli = aynaKirli = false } if (!kirli) aynaKirli ? yedekle() : yerel.koy(yedek, null) });
    const q = defterAl(); return q?.cozum ? { cozum: q.cozum, cozumAt: q.cozumAt } : {};
  }
  /** Sayfa gizlenirken: eşzamanlı yedek, sonra asıl kayıt */
  const _yedekle = () => { bitirCizgi(); if (kirli || pngKirli || aynaKirli) yedekle(); kaydet() };

  /* ---------- kalem ---------- */
  let cur = null, sonKalem = 0, kutu = null; const parmaklar = new Map(); let kaydirY = null;
  const nokta = e => [+((e.clientX - kutu.left) / G).toFixed(4), +((e.clientY - kutu.top) / G).toFixed(4), e.pointerType === "pen" ? +(e.pressure || .5).toFixed(2) : .5];
  const degis = () => { ileri = []; kirli = 1; planla(); degisti(L) };
  function bitirCizgi() { if (!cur) return; const { id, ...s } = cur; cur = null; ctx.globalCompositeOperation = "source-over"; L.push(s); islem.push({ s }); degis() }
  function basla(e) {
    if (!hazir || onda || cur) return; if (e.pointerType === "pen") { sonKalem = Date.now(); if (araclar.parmak) { aracYap({ parmak: false }); dokunusKur(); degisti(L) } }
    kutu = cv.getBoundingClientRect(); try { cv.setPointerCapture(e.pointerId) } catch { } cur = { c: araclar.renk, w: araclar.kalin ? 4 : 2, e: araclar.silgi || !!(e.buttons & 32), p: [nokta(e)], id: e.pointerId }; parca(ctx, G * D, cur, cur.p[0], cur.p[0]); e.preventDefault();
  }
  const kalemYakin = () => !!(cur && !parmaklar.size) || Date.now() - sonKalem < 700;
  const asagi = e => {
    if (e.pointerType !== "touch") { if (e.pointerType === "mouse" && e.button) return; return basla(e) }
    if (!araclar.parmak || kalemYakin()) return; parmaklar.set(e.pointerId, e.clientY);
    if (parmaklar.size === 1) return basla(e);
    if (cur) { cur = null; ciz() } kaydirY = ortaY(); // ikinci parmak: çizgi değil kaydırma
  };
  const ortaY = () => [...parmaklar.values()].reduce((a, b) => a + b, 0) / parmaklar.size;
  const surukle = e => {
    if (parmaklar.has(e.pointerId)) { parmaklar.set(e.pointerId, e.clientY); if (kaydirY != null) { const y = ortaY(); kok.scrollTop += kaydirY - y; kaydirY = y; return } }
    if (!cur || e.pointerId !== cur.id) return; if (e.pointerType === "pen") sonKalem = Date.now();
    const E = e.getCoalescedEvents?.() || []; for (const x of E.length ? E : [e]) { const p = nokta(x), a = cur.p.at(-1); if (Math.abs(p[0] - a[0]) + Math.abs(p[1] - a[1]) < .0015) continue; cur.p.push(p); parca(ctx, G * D, cur, a, p) } ctx.globalCompositeOperation = "source-over"; e.preventDefault();
  };
  const yukari = e => { if (parmaklar.delete(e.pointerId) && !parmaklar.size) kaydirY = null; if (cur && e.pointerId === cur.id) { if (e.pointerType === "pen") sonKalem = Date.now(); bitirCizgi() } };
  // Parmak kapalıyken tarayıcı kendi kaydırır; kalem ve avuç dokunuşu kaydırmaz
  const dokunus = e => { if (!e.cancelable) return; const K = [...e.changedTouches]; if (K.some(x => x.touchType === "stylus") || kalemYakin() || araclar.parmak || K.some(x => (x.radiusX || 0) > 45)) e.preventDefault() };
  const dokunusKur = () => { cv.style.touchAction = salt ? "auto" : araclar.parmak ? "none" : "pan-y" };
  dokunusKur();
  if (!salt) {
    cv.addEventListener("pointerdown", asagi); cv.addEventListener("pointermove", surukle); cv.addEventListener("pointerup", yukari); cv.addEventListener("pointercancel", yukari);
    for (const n of ["touchstart", "touchmove"]) cv.addEventListener(n, dokunus, { passive: false }); for (const n of ["contextmenu", "selectstart", "dragstart"]) kok.addEventListener(n, e => e.preventDefault());
    kok.querySelector(":scope > .km-s").addEventListener("click", () => api.sayfaEkle());
  }
  const api = {
    geriAl() { const o = islem.pop(); if (!o) return false; if (o.temiz) L = o.temiz; else L = L.slice(0, -1); ileri.push(o); kirli = 1; planla(); ciz(); degisti(L); return true },
    yinele() { const o = ileri.pop(); if (!o) return false; if (o.temiz) L = []; else L = [...L, o.s]; islem.push(o); kirli = 1; planla(); ciz(); degisti(L); return true },
    geriVar: () => islem.length > 0, yineleVar: () => ileri.length > 0,
    temizle() { if (!L.length) return; islem.push({ temiz: L }); L = []; degis(); ciz() },
    arac(ad) { aracYap({ silgi: ad === "silgi" }) }, renk(c) { aracYap({ renk: c, silgi: false }) }, parmak(v) { aracYap({ parmak: v }); dokunusKur() },
    sayfaEkle() { if (!hazir || sayfa >= EN_COK_SAYFA) return; kalemeDon(); const y = G * (fotoOran + BOS_ORAN * sayfa); sayfa++; boyutla(); kok.scrollTo({ top: y - kok.clientHeight * .25, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }) },
    /** Başka bir çözümü yalnız gösterir: {cizgiler} | {png:"blobId"} | null (kendi çizimine döner) */
    onizle(c) { onda = c ? c.cizgiler || [] : null; eskiIm.hidden = !c?.png; if (c?.png) db.foto.url(c.png).then(u => { if (u) eskiIm.src = u }, () => { }); boyutla() },
    hazirMi: () => hazir, bosMu: () => !L.length, cizgiler: () => L, kimlik: t, kaydet, _yedekle, hazirOl: () => acilis,
    kapat() { if (kapali) return sira; bitirCizgi(); const s = kapanan = kaydet().catch(() => { }); kapali = true; acik.delete(api); olcer.disconnect(); return s },
  };
  acik.add(api); const acilis = kur(); return api;
}

let kurtariliyor = null;
/** Uygulama çizimin ortasında kapandıysa mürekkep yalnız cihazdaki yedektedir. Hepsi kendi sorusuna çözüm olarak yazılır; fotoğrafı inmeyen sonraki açılışa kalır. */
export const yedekleriKurtar = () => kurtariliyor ||= (async () => {
  await kapanan;
  const on = "corpus2-cizgi-czs-", acikMi = t => [...acik].some(k => k.kimlik === t);
  for (const a of Object.keys(localStorage).filter(a => a.startsWith(on))) {
    const ad = a.slice(on.length), i = ad.lastIndexOf("-"), id = ad.slice(0, i), t = ad.slice(i + 1), q = db.al("defter", id), Y = yedekOku(yerel.al(a.slice(8))); if (!q || !Y || acikMi(t)) continue;
    const img = Y.img ?? q.img ?? "", k = kalemKur(document.createElement("div"), { defterId: id, img, t, foto: Y.foto || (img !== (q.img || "") ? img || "-" : "") });
    await k.hazirOl(); await k.kapat();
  }
})().catch(e => console.error("kalem", e));

/* ---------- araç çubuğu ---------- */
/** Kâğıdın üstünde durur. dar: iPhone (renkler menüde, "Çiz" düğmesi önde) */
export function kalemCubugu(k, { dar = false } = {}) {
  const a = araclar, d = (is, ad, ic, o = {}) => html`<button type="button" data-is="${is}" ${o.v ? html`data-v="${o.v}"` : ""} aria-label="${ad}" ${"on" in o ? html`aria-pressed="${String(!!o.on)}"` : ""} ${o.kapali ? html`aria-disabled="true"` : ""} ${o.menu ? html`aria-haspopup="menu"` : ""} class="${o.sinif || ""}">${ic}</button>`, renkAd = RENKLER.find(r => r[0] === a.renk)?.[1];
  const nokta = c => html`<i class="km-r" style="background:${c}"></i>`;
  return html`<div class="km-c" role="toolbar" aria-label="Kalem araçları">${dar
    ? html`${d("km-parmak", "Parmakla çiz", html`${simge("kalem")}<span>Çiz</span>`, { on: a.parmak, sinif: "genis" })}${d("km-renkler", "Renk: " + renkAd, nokta(a.renk), { menu: true })}`
    : html`${d("km-kalem", "Kalem", simge("kalem"), { on: !a.silgi })}${RENKLER.map(([c, ad]) => d("km-renk", ad, nokta(c), { v: c, on: !a.silgi && a.renk === c }))}`}${d("km-silgi", "Silgi", simge("silgi"), { on: a.silgi })}<span class="km-a"></span>${d("km-geri", "Çizgiyi geri al", simge("gerial"), { kapali: !k?.geriVar() })}${d("km-yinele", "Yinele", simge("yinele"), { kapali: !k?.yineleVar() })}${dar ? "" : html`${d("km-temizle", "Temizle", simge("sil"), { kapali: !k || k.bosMu() })}<span class="km-a"></span>${d("km-parmak", "Parmakla çiz", simge("el"), { on: a.parmak })}`}</div>`;
}
/** Çubuğun işleri; al(): açık kalem */
export const kalemIsleri = (al, menuAc) => {
  // iPhone'da renk ya da silgi seçmek çizmek istemektir
  const ciz = () => { if ((innerWidth < 700 || innerHeight < 500) && !araclar.parmak) al()?.parmak(true) };
  return {
    "km-kalem": () => al()?.arac("kalem"), "km-silgi": () => { al()?.arac(araclar.silgi ? "kalem" : "silgi"); ciz() }, "km-renk": el => al()?.renk(el.dataset.v), "km-parmak": () => al()?.parmak(!araclar.parmak),
    "km-renkler": el => menuAc(el, RENKLER.map(([c, ad]) => ({ ad, secili: araclar.renk === c, is: () => { al()?.renk(c); ciz() } }))), "km-geri": () => al()?.geriAl(), "km-yinele": () => al()?.yinele(), "km-temizle": () => al()?.temizle(),
  };
};
