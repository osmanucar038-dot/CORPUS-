// Oturum ekranı. Renk rakamın altından yükselir, rakam kalan dakikadır; süre dolunca ekran bütünüyle dersin rengi olur.
// SAHİBİ: seans mühendisi. Dışa açılan: oturumBitir(), bransGir(ders). CSS: css/seans.css. Süre ve yazma kuralları oturum.js'tedir.
import { html, simge, dn, bildir, duyur, sayfaAc, sayac, planAdi, dersKod, katla, menuAc } from "../ui.js";
import { db, git, yerel, yenile, exams, cfg, defter, seans, bugun, v2 } from "../ortak.js";
import { KONU_DURUM, KONU_DURUM_ACIKLAMA, fetihOzeti, tarihUzun, seri, bransi } from "../core.js";
import { bekleyenler } from "../tekrar.js"; import * as O from "../oturum.js";

/* ---------- okuma ---------- */
const iki = n => String(n).padStart(2, "0"), saatYaz = d => `${iki(d.getHours())}.${iki(d.getMinutes())}`;
const kisa = (s, n = 44) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
/** Süren oturum; eksik alan ekranı bozmaz */
const oku = () => { const s = O.aktif(); return s && { ...s, ders: s.ders || "", konu: s.konu || "", ref: s.ref || "", hedefDk: +s.hedefDk || O.VARSAYILAN_DK } };
/** Fetih oturumunun sorusu; deneme ya da soru silinmişse null */
const refSoru = s => { if (!s.ref) return null; const [eid, mi] = O.ayirRef(s.ref); return exams().find(e => e.id === eid)?.mistakes[mi] || null };
/** [ad, ek]: "Optik", "TYT Fizik" · "Branş", "2 Bio + 1 Kim" */
function adlar(s) {
  const m = refSoru(s), konu = s.konu.split("|").slice(2).join("|") || (m && (m.grup || m.konu)) || "";
  if (konu) return [konu, s.ders || s.konu.split("|").slice(0, 2).join(" ")]; const [a, b] = planAdi(s.ders); return [a || "Oturum", b];
}
const uzunAd = ad => ad.length > 26 ? "uzad" : ""; // uzun konu adı bir boy küçük, üç satır
/** Sayaç açık unutulmuş: 4 saati de hedefi de geçti */
const uzun = s => { const g = O.sayilar(s).gecen; return g > O.UZUN_DK && g > s.hedefDk };
const baslangic = s => { const d = new Date(s.bas), g = `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; return `${g === bugun() ? "" : tarihUzun(g) + " "}${saatYaz(d)}` };
/** Oturumun açıldığı sekme: küçültünce ve kaydedince oraya dönülür */
const donus = s => { const g = yerel.al("gez", {}); const h = !s?.plan && g.son && g[g.son]; return h && !h.startsWith("#/seans") ? h : "#/bugun" };
const buradayim = () => location.hash.startsWith("#/seans");

/* ---------- karartma: 21.00–06.00 kendiliğinden; elle seçim yalnız o yarı için geçerli ---------- */
const geceMi = () => { const s = new Date().getHours(); return s >= 21 || s < 6 };
const kisMi = () => { const k = yerel.al("kis"); return k && typeof k === "object" && k.gece === geceMi() ? k.v : geceMi() };

/* ---------- ekranı açık tut ---------- */
let kilit = null, istek = false, goster = false;
const kilitGerek = () => { const s = goster && !document.hidden && oku(); return !!s && !O.duruyor(s) && !uzun(s) };
async function kilitle() {
  if (!kilitGerek()) { const k = kilit; kilit = null; k?.release?.().catch(() => { }); return }
  if (kilit || istek || !navigator.wakeLock) return; istek = true;
  try { const k = await navigator.wakeLock.request("screen"); kilit = k; k.addEventListener("release", () => { if (kilit === k) kilit = null }) } catch { /* pil az ya da izin yok: ekran kapanır, süre yine doğru */ } finally { istek = false }
  if (kilit && !kilitGerek()) kilitle();
}
document.addEventListener("visibilitychange", () => { if (goster) kilitle() });

/* ---------- ekran ---------- */
const dugme = (is, ad, ik) => html`<button type="button" class="d" data-is="${is}" data-k="${is}">${ik ? simge(ik) : ""}${ad}</button>`;
function gorunum(s) {
  const n = O.sayilar(s), dur = O.duruyor(s), kis = kisMi(), U = uzun(s), [ad, ek] = adlar(s), doldu = n.bitti || U;
  const say = !n.bitti ? n.kalan : n.fazla, bir = !n.bitti ? "dk kaldı" : n.fazla ? "dk fazladan" : "Süre doldu", oku_ = !n.bitti ? `${n.kalan} dakika kaldı` : n.fazla ? `${n.fazla} dakika fazladan` : "Süre doldu";
  const alt = U ? `Başlangıç ${baslangic(s)}` : dur ? "Durdu" : n.bitti ? `Toplam ${n.gecen} dk` : `Bitiş ${saatYaz(n.bitis)}`;
  return html`<div class="otr${kis ? " kis" : ""}${doldu ? " doldu" : ""}${dur ? " durdu" : ""}" ${dn(s.ders)} style="--p:${n.oran.toFixed(4)}"><i class="sel" aria-hidden="true"></i><div class="otr-ic">
    <header><h1 class="${uzunAd(ad)}">${ad}</h1><button type="button" class="yuv" data-is="kis" aria-label="${kis ? "Ekranı aydınlat" : "Ekranı karart"}">${simge(kis ? "gunes" : "ay")}</button><button type="button" class="yuv" data-is="kucult" aria-label="Küçült">${simge("asagi")}</button><p class="bit num">${ek ? html`<span>${ek}</span>` : ""}<b>${alt}</b></p></header>
    ${U ? html`<p class="unut" data-k="unut">Sayaç açık kalmış.</p>` : html`<div class="sayi" data-k="sayi" role="timer" aria-label="${oku_}${dur ? ", durdu" : ""}"><b class="say" aria-hidden="true">${say}</b><span class="bir" aria-hidden="true">${bir}</span></div>`}
    <div class="havuz"><i aria-hidden="true"></i><div class="dgr">${U ? dugme("oturum-bitir", "Süreyi yaz") : html`${dugme("oturum-bitir", "Bitir")}${dur ? dugme("dur", "Sürdür", "oynat") : dugme("dur", "Duraklat", "dur")}${n.bitti && !dur ? dugme("ek10", "+10 dk") : ""}`}</div></div>
  </div></div>`;
}
/** Defter oturumu kendi ekranında yapılır; bekleyen soru yoksa süre burada görünür ki bitirilebilsin. */
const defterde = s => s?.tur === "defter" && bekleyenler(defter(), bugun(), v2().sinav.TYT).length > 0;
let dolduId = null; // "Süre doldu" bir kez söylenir

export default {
  ciz() {
    const s = oku(); if (!s) return { baslik: "Oturum", tam: true, ana: "" }; // sonra() Bugün'e götürür
    return { baslik: adlar(s)[0], tam: true, geri: donus(s), ana: defterde(s) ? "" : gorunum(s) };
  },
  isler: {
    dur() { const s = O.aktif(); if (!s) return; O.duruyor(s) ? O.surdur() : O.duraklat(); duyur(O.duruyor(O.aktif()) ? "Durdu" : "Sürüyor") },
    kis() { yerel.koy("kis", { v: !kisMi(), gece: geceMi() }) },
    ek10() { const s = oku(); if (s) { O.hedefYap(O.sayilar(s).gecen + 10); dolduId = null; duyur("10 dakika eklendi") } },
    kucult() { git(donus(oku()), { yerine: true }) },
  },
  sonra() { const s = oku(); goster = !!s; if (!s) { kilitle(); if (buradayim()) git("#/bugun", { yerine: true }); return } if (O.sayilar(s).bitti && dolduId == null) dolduId = s.id; kilitle(); if (defterde(s)) git("#/defter/tekrar", { yerine: true }) },
  kapat() { goster = false; dolduId = null; kilitle() },
  vur() { const s = oku(); if (s && dolduId !== s.id && O.sayilar(s).bitti) { dolduId = s.id; if (goster) duyur("Süre doldu") } yenile() },
};

/* ================= branş sonuçları ================= */
/** Seri bu ders sözüne ne kadar uyuyor: 3 adından, 2 ilk dersinden, 1 öbür derslerinden, 0 uymuyor */
function uyum(s, t) {
  const D = (s.parts || []).map(p => p?.ders || ""), bas = x => katla(x).split(/[^a-z0-9]+/).some(k => k.startsWith(t));
  return bas(s.label) ? 3 : bas(D[0]) ? 2 : D.some(d => bas(d) || (t === "sosyal" && dersKod(d) === "sos")) ? 1 : 0;
}
/** "Branş (2 Bio + 1 Kim)" → [{t:"biyo",id:"bio"},{t:"biyo",id:"bio"},{t:"kim",id:"kim"}]. Aynı dersten birkaç seri varsa en son çözüleni; serisi olmayan ders atlanır. */
function bransSirasi(ders) {
  const [ad, ek] = planAdi(ders), S = (cfg().series || []).filter(s => s?.id), son = s => bransi(exams(), s.id).reduce((a, e) => (e.date || "") > a ? e.date : a, "");
  return [...(ek || ad).matchAll(/(\d+)?\s*(\p{L}{2,})/gu)].flatMap(([, n, soz]) => {
    const t = katla(soz).replace(/^bio/, "biyo"); if (/^(brans|tyt|ayt)$/.test(t)) return [];
    const s = S.map(s => ({ s, u: uyum(s, t) })).filter(x => x.u).sort((a, b) => b.u - a.u || son(b.s).localeCompare(son(a.s)))[0]?.s; return s ? Array(Math.min(9, +(n ?? 1))).fill({ t, id: s.id }) : [];
  });
}
const girisAc = o => import("./deneme-giris.js").then(m => m.denemeGir(o), e => { console.error(e); bildir("Açılamadı. Tekrar dene.") });
const sonuclu = e => e.kind === "BRANS" && !(e.full && !e.date); // "Aradakiler Full sayılsın" kayıtları girilmiş sonuç değildir
/** Düğmeye sığan ad: serinin kısa adı, uzunsa dersi */
const dugmeAdi = ({ id, t }) => { const s = seri(cfg(), id), ad = s?.label || "", ders = (s?.parts || []).map(p => p?.ders || "").find(d => katla(d).startsWith(t)); return ad && ad.length < 13 ? ad : kisa(ders || ad || id, 12) };
/** Branş bloğunun sonuçlarını sırayla sorar: blokta geçen ilk ders seçili açılır, her kayıttan sonra kalan ilk seri önerilir. Öğrenci başka seri kaydederse sıra bozulmaz. */
export function bransGir(ders) {
  const L = bransSirasi(ders), eski = new Set(exams().filter(sonuclu).map(e => e.id));
  const kalan = () => { const K = [...L]; for (const e of exams()) if (sonuclu(e) && !eski.has(e.id)) { const s = seri(cfg(), e.series), i = K.findIndex(x => x.id === e.series), j = i < 0 && s ? K.findIndex(x => uyum(s, x.t)) : i; if (j >= 0) K.splice(j, 1) } return K };
  const sirada = () => { const x = kalan()[0]; return x ? ["Sıradaki: " + dugmeAdi(x), () => ac(x)] : null }, ac = x => girisAc({ tur: "BRANS", seri: x?.id, sirada });
  return ac(L[0]);
}

/* ================= oturumu bitir ================= */
/** Hangi alanlar sorulur. Ajandaya yazılamayan işte (Deneme, Diğer) soru sorulmaz: kaybolurdu. */
function alanlar(s) { if (refSoru(s)) return ["d", "y", "b"]; if (s.tur === "analiz" || !O.ajandaSatiri(s, { dk: 1, soru: 1 })) return []; return s.tur === "defter" || s.tur === "konu" ? ["soru"] : ["soru", "y", "b"] }
const ETIKET = { soru: "Soru", d: "Doğru", y: "Yanlış", b: "Boş", dk: "Dakika" }, BESLI = ["soru", "dk"];
const DURUMLAR = KONU_DURUM.slice(0, 4);

/** yarim: başka cihazdaki oturumun geride bıraktığı oturumun kimliği (Bugün > Bekleyenler). Verilmezse süren oturum. */
export function oturumBitir({ yarim } = {}) {
  const y = yarim && O.yarimlar().find(x => x.id === yarim), s = yarim ? y && { ...y, ders: y.ders || "", konu: y.konu || "", ref: y.ref || "", hedefDk: +y.hedefDk || O.VARSAYILAN_DK } : oku(); if (!s) return; const gecen = O.sayilar(s).gecen;
  const cik = () => { if (buradayim()) git(donus(s), { yerine: true }) }, geriAc = () => !s.yarim && O.aktif() ? false : (O.geriKoy(s), true);
  if (gecen < 1) { O.vazgec(); cik(); bildir("1 dakikadan kısa. Yazılmadı.", { geri: geriAc }); return }
  const U = uzun(s), A = alanlar(s), [ad, ek] = adlar(s), konulu = s.tur === "konu" && s.konu.split("|").length > 2, eskiDurum = () => (cfg().topics || {})[s.konu]?.s || "";
  const top = d => (d.y || 0) + (d.b || 0);
  const bugunTekrar = s.tur === "defter" ? defter().reduce((a, q) => a + (q.reviews || []).filter(r => r.date === (s.gun || bugun())).length, 0) : 0;
  const oneri = (k, d) => k === "dk" ? (U ? s.hedefDk : null) : k !== "soru" || s.tur === "konu" ? null : s.tur === "defter" ? bugunTekrar || null : O.soruOnerisi(s, d.dk || s.hedefDk);
  // Yanlış + boş soruyu geçemez; soru yazılmadan yanlış yazılamaz
  const satirHata = d => A.includes("soru") && top(d) ? (d.soru == null ? "Soru sayısını yaz." : top(d) > d.soru ? `Yanlış + boş en çok ${d.soru}.` : "") : A.includes("d") && d.d == null && (d.y != null || d.b != null) ? "Doğru sayısını yaz." : "";
  const koy = (z, k, v) => { z.d[k] = v; if (k === "dk") z.d.dkEl = true; const i = z.el.querySelector(`input[data-ad="${k}"]`); if (i) i.value = v ?? "" };
  const adim = (z, k, yon) => { const v = z.d[k], a = BESLI.includes(k) ? 5 : 1; if (v == null) return yon > 0 ? koy(z, k, k === "dk" && gecen < 5 ? 1 : a) : undefined; koy(z, k, Math.min(999, Math.max(k === "dk" ? 1 : 0, yon > 0 ? Math.floor(v / a) * a + a : Math.ceil(v / a) * a - a))) };
  const satir = (k, d) => sayac({ ad: k, etiket: ETIKET[k], deger: d[k], oneri: oneri(k, d) });
  const S = sayfaAc({
    ad: "oturum-" + s.id, baslik: "Oturumu bitir", durum: { dk: U ? null : gecen, dkEl: false, soru: null, d: null, y: null, b: null, durum: null },
    dolu: d => d.dkEl || ["soru", "d", "y", "b", "durum"].some(k => d[k] != null),
    gecerli: d => !d.dk ? "Dakikayı yaz." : satirHata(d) ? false : true,
    ciz: d => { const h = satirHata(d), D = satir("dk", d), dSec = d.durum ?? eskiDurum(); return html`
      <div class="ob-ust" ${dn(s.ders)}><i class="rk"></i><div><h3 class="t1 ${uzunAd(ad)}">${ad}</h3><p class="i2 num">${ek ? html`<span>${ek}</span>` : ""}<span class="tek">Başlangıç ${baslangic(s)}</span></p></div><button type="button" class="yuv" data-is="diger" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button></div>
      ${U ? html`<p class="ob-not" data-k="not"><b>Sayaç açık kalmış. Kaç dakika çalıştın?</b></p>${D}` : ""}
      ${konulu ? html`<fieldset class="ob-durum" data-k="durum"><legend>Konu nasıl?</legend><div>${DURUMLAR.map(x => html`<button type="button" class="cip" data-is="durum" data-v="${x}" aria-pressed="${String(x === dSec)}">${x}</button>`)}</div><p class="i2">${dSec ? KONU_DURUM_ACIKLAMA[KONU_DURUM.indexOf(dSec)] || "" : "Seçmezsen değişmez."}</p></fieldset>` : ""}
      ${A.map(k => satir(k, d))}${h ? html`<p class="ob-hata" data-k="hata" role="alert">${h}</p>` : ""}
      ${U ? "" : D}
      <p class="ob-alt i2" data-k="alt">${A.length ? html`<span class="${d.soru != null || d.d != null ? "sus" : ""}">${A.includes("d") ? "Sonuç yazmasan da altıgen fethedilir." : "Soru yazmazsan yalnız süre kaydolur."}</span>` : ""}${s.gun && s.gun !== bugun() ? html`<span>${tarihUzun(s.gun)} gününe yazılır.</span>` : ""}</p>` },
    isler: {
      eksi: (el, e, z) => adim(z, el.dataset.ad, -1), artir: (el, e, z) => adim(z, el.dataset.ad, 1), oneri: (el, e, z) => koy(z, el.dataset.ad, +el.dataset.v),
      durum: (el, e, z) => { z.d.durum = z.d.durum === el.dataset.v ? null : el.dataset.v },
      diger: (el, e, z) => { menuAc(el, [{ ad: "Oturumdan vazgeç", simge: "sil", is: () => { z.kapat(); O.vazgec(s); cik(); bildir(`${kisa(ad)} yazılmadı`, { geri: geriAc }) } }]) },
    },
    girdi: { sayi: (v, el, e, z) => { const t = v.replace(/\D/g, ""); if (t !== v) el.value = t; z.d[el.dataset.ad] = t === "" ? null : +t; if (el.dataset.ad === "dk") z.d.dkEl = true } },
    sonra: (el, z) => { if (el._hazir) return; el._hazir = true;
      // Enter bir sonraki sayıya geçer, sonda klavyeyi kapatır
      el.addEventListener("keydown", e => { if (e.key !== "Enter" || e.target.nodeName !== "INPUT") return; e.preventDefault(); const I = [...el.querySelectorAll(".sy input")], n = I[I.indexOf(e.target) + 1]; if (n) { n.focus(); n.select() } else e.target.blur() });
      el.addEventListener("focusin", e => { if (e.target.nodeName === "INPUT") e.target.select() }) },
    kaydet: d => yaz(d),
  });
  // Taslak eski süreyle geri gelmesin: elle yazılmadıysa saatteki süre geçerlidir
  if (S.taslakti && !S.d.dkEl && !U && S.d.dk !== gecen) { S.d.dk = gecen; S.ciz() }

  function yaz(d) {
    if (seans().some(g => g.list?.some(x => x.id === s.id))) { O.vazgec(s); cik(); bildir("Bu oturum başka cihazda kaydedilmiş."); return }
    const m = refSoru(s), sonuc = d.d != null, n = { dk: d.dk, soru: A.includes("d") ? (sonuc ? d.d + top(d) : null) : A.length ? d.soru : null, y: A.includes("y") ? d.y : null, b: A.includes("b") ? d.b : null };
    if (n.soru === 0) n.y = n.b = null; const durum = konulu && d.durum && d.durum !== eskiDurum() ? d.durum : ""; if (durum) n.konuDurum = durum;
    const once = fetihOzeti(exams(), cfg(), bugun()).t; let g;
    try { g = O.bitir(m ? s : { ...s, ref: "" }, n).geri }
    catch (e) { console.error(e); bildir("Kaydedilemedi.", { eylem: ["Tekrar dene", () => { if (yaz(d) !== false) S.kapat() }] }); return false }
    const fark = durum ? fetihOzeti(exams(), cfg(), bugun()).t - once : 0, K = kisa(ad);
    const metin = `${K} ${m ? "fethedildi" : "kaydedildi"}${fark ? `. ${Math.abs(fark)} altıgen ${fark > 0 ? "açıldı" : "haritadan çıktı"}.` : ""}`;
    const eylem = s.ders === "Deneme" ? ["Denemeyi gir", () => girisAc({})] : s.tur === "brans" ? ["Denemeyi gir", () => bransGir(s.ders)] : null;
    cik(); bildir(metin, { eylem, geri: () => { const ok = db.geriAl(g); if (ok) geriAc(); return ok } });
  }
}
