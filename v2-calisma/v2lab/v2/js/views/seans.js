// Oturum ekranı. Renk rakamın altından yükselir, rakam kalan dakikadır; süre dolunca ekran bütünüyle dersin rengi olur.
// SAHİBİ: seans mühendisi. Dışa açılan: oturumBitir(), bransGir(ders). CSS: css/seans.css. Süre ve yazma kuralları oturum.js'tedir.
import { html, simge, dn, bildir, duyur, sayfaAc, sayac, planAdi, dersKod, katla, menuAc } from "../ui.js";
import { db, git, adres, yolOku, yerel, yenile, exams, cfg, defter, seans, bugun, v2, v2Yaz } from "../ortak.js";
import { KONU_DURUM, KONU_DURUM_ACIKLAMA, fetihOzeti, tarihUzun, seri, bransi, yanlisYeri, konuAnahtari, konuYaz, testEkle } from "../core.js"; import { gunaEkle, gunCikar } from "../ajanda-metin.js";
import { bekleyenler } from "../tekrar.js"; import * as O from "../oturum.js";

/* ---------- okuma ---------- */
const iki = n => String(n).padStart(2, "0"), saatYaz = d => `${iki(d.getHours())}.${iki(d.getMinutes())}`;
const kisa = (s, n = 44) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
/** Eksik alan ekranı bozmaz */
const tam = s => ({ ...s, ders: s.ders || "", konu: s.konu || "", ref: s.ref || "", hedefDk: +s.hedefDk || O.VARSAYILAN_DK });
/** Süren oturum */
const oku = () => { const s = O.aktif(); return s && tam(s) };
/**
 * Fetih oturumunun sorusu şimdi nerede: e içindeki sırası, yoksa -1. Sıra tek başına soruyu tanımaz (denemeden soru silinince kayar);
 * oturum başlarken sorunun kopyası (s.hedefSoru) saklanır. Kopyası olmayan oturumda sıradaki sorunun konusu tutmalıdır.
 */
function soruSirasi(s, e) {
  if (!s.ref || !e) return -1; const i = yanlisYeri(e, O.ayirRef(s.ref)[1], s.hedefSoru), m = e.mistakes?.[i];
  return m && (s.hedefSoru || !s.konu || konuAnahtari(e.kind === "AYT" ? "AYT" : "TYT", m.ders, m.grup || m.konu || "") === s.konu) ? i : -1;
}
const refDeneme = s => s.ref ? exams().find(e => e.id === O.ayirRef(s.ref)[0]) : null;
const refSoru = s => { const e = refDeneme(s); return e?.mistakes?.[soruSirasi(s, e)] || null };
/** Kopyasız başlamış oturum: ekran ilk çizildiğinde kopya alınır */
const kopyaAl = s => { if (s.ref && !s.hedefSoru) { const m = refSoru(s); if (m) v2Yaz(d => d.sayac?.id === s.id && !d.sayac.hedefSoru ? { sayac: { ...d.sayac, hedefSoru: kopya(m) } } : {}) } };
const kopya = m => Object.fromEntries(["id", "ders", "grup", "konu", "durum", "soruNo", "img"].filter(k => m[k] != null).map(k => [k, m[k]]));
/** [ad, ek]: "Optik", "TYT Fizik" · "Branş", "2 Bio + 1 Kim" */
function adlar(s) {
  const m = refSoru(s) || s.hedefSoru, konu = s.konu.split("|").slice(2).join("|") || (m && (m.grup || m.konu)) || "";
  if (konu) return [konu, s.ders || s.konu.split("|").slice(0, 2).join(" ")]; const [a, b] = planAdi(s.ders); return [a || "Oturum", b];
}
const uzunAd = ad => ad.length > 26 ? "uzad" : ""; // uzun konu adı bir boy küçük, üç satır
/** Sayaç açık unutulmuş: 4 saati de hedefi de geçti */
const uzun = s => { const g = O.sayilar(s).gecen; return g > O.UZUN_DK && g > s.hedefDk };
const baslangic = s => { const d = new Date(s.bas), g = `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; return `${g === bugun() ? "" : tarihUzun(g) + " "}${saatYaz(d)}` };
/** Oturumun açıldığı sekme: küçültünce ve kaydedince oraya dönülür */
const donus = s => { const g = yerel.al("gez", {}); const h = !s?.plan && g.son && g[g.son]; return h && !h.startsWith("#/seans") ? yerinde(s, h) : "#/bugun" };
/** Haritadaki altıgenin adresi sıra taşır: soru kaydıysa yeni yeri, silindiyse haritanın kendisi */
function yerinde(s, h) {
  const [a, b, c] = yolOku(h); if (!s?.ref || a !== "fetih" || b !== "harita" || !c?.startsWith(s.ref + "|")) return h;
  const e = refDeneme(s), i = soruSirasi(s, e); return i < 0 ? adres("fetih", "harita") : adres("fetih", "harita", `${e.id}|${i}${c.slice(s.ref.length)}`);
}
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
  sonra() { const s = oku(); goster = !!s; if (!s) { kilitle(); if (buradayim()) git("#/bugun", { yerine: true }); return } kopyaAl(s); if (O.sayilar(s).bitti && dolduId == null) dolduId = s.id; kilitle(); if (defterde(s)) git("#/defter/tekrar", { yerine: true }) },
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
function alanlar(s) { if (s.ref) return ["d", "y", "b"]; if (s.tur === "analiz" || !O.ajandaSatiri(s, { dk: 1, soru: 1 })) return []; return s.tur === "defter" || s.tur === "konu" ? ["soru"] : ["soru", "y", "b"] }
const ETIKET = { soru: "Soru", d: "Doğru", y: "Yanlış", b: "Boş", dk: "Dakika" }, BESLI = ["soru", "dk"];
const DURUMLAR = KONU_DURUM.slice(0, 4);

/** Oturumun kaydı: {gun, k} ya da null. Öteki cihazda bitirilmiş olabilir. */
const kayitBul = s => { for (const g of seans()) { const k = g.list?.find(x => x.id === s.id); if (k) return { gun: g.date, k } } return null };
/** Süresi şu an donmuş kopya */
const dondur = s => { const c = structuredClone(s); if (!O.duruyor(c)) (c.duraklar ||= []).push([Date.now(), null]); return c };
const sayiYaz = k => [k.dk + " dk", k.soru != null && k.soru + " soru", k.y && k.y + " yanlış", k.b && k.b + " boş"].filter(Boolean).map(x => x.replace(" ", "\u00a0")).join(", ");

/**
 * Bitir'e basıldığı an cihazda saklanır: {id, dk, iz, ara?}. Bitirme sayfası açıkken uygulama kapanırsa sayaç yürümeye devam eder,
 * açılışta Dakika bu andan gelir ve iki süre arasında seçim çıkar. ara: sayfadan bilerek çıkıldığı ya da kaydın geri alındığı dakika; çalışma ondan sonra da sürdüyse Dakika sayaçtan gelir, seçim yine durur.
 * Sürdür ve +10 dk çalışmanın sürdüğünü gösterir: iz değişir, saklanan an düşer.
 */
const BITIR = "oturum-bitir", iziAl = s => [s.bas, s.hedefDk, (s.duraklar || []).filter(x => x[1] != null).length].join("|");
const bitirAni = s => { const m = yerel.al(BITIR); return m?.id === s.id && m.iz === iziAl(s) && m.dk > 0 ? m : null };
const bitirAniYaz = (s, dk, ara = false) => yerel.koy(BITIR, { id: s.id, dk, iz: iziAl(s), ...(ara ? { ara: O.sayilar(s).gecen } : {}) });

/** yarim: başka cihazdaki oturumun geride bıraktığı oturumun kimliği (Bugün > Bekleyenler). Verilmezse süren oturum. */
export function oturumBitir({ yarim } = {}) { const s = yarim ? O.yarimlar().find(x => x.id === yarim) : O.aktif(); if (s) bitirSayfasi(tam(s)) }

function bitirSayfasi(s) {
  const gecen = O.sayilar(s).gecen, cik = () => { if (buradayim()) git(donus(s), { yerine: true }) };
  /** Oturum geri gelir. O sırada başka oturum başladıysa bu, süresi donmuş olarak Bekleyenler'e geçer. */
  const geriAc = (x = s) => { const a = O.aktif(); if (!O.yarimlar().some(z => z.id === s.id)) O.geriKoy(a && a.id !== s.id && !s.yarim ? { ...x, yarim: true } : s); return true };
  if (gecen < 1 && !kayitBul(s)) { const d = dondur(s); O.vazgec(s); cik(); bildir("1 dakikadan kısa. Yazılmadı.", { geri: () => geriAc(d) }); return }
  const uzunDk = dk => dk > O.UZUN_DK && dk > s.hedefDk, an = bitirAni(s); let sure = an && (an.ara == null || gecen - an.ara < 2 || uzunDk(gecen)) ? an.dk : gecen, bitti = false; // sure: sayfanın saatten bildiği dakika
  const U = uzunDk(sure), sureSec = an && !U && gecen - an.dk >= 2 ? [an.dk, gecen] : null; bitirAniYaz(s, sure);
  const A = alanlar(s), [ad, ek] = adlar(s), konulu = s.tur === "konu" && s.konu.split("|").length > 2, eskiDurum = () => (cfg().topics || {})[s.konu]?.s || "";
  const top = d => (d.y || 0) + (d.b || 0);
  const bugunTekrar = s.tur === "defter" ? defter().reduce((a, q) => a + (q.reviews || []).filter(r => r.date === (s.gun || bugun())).length, 0) : 0;
  const oneri = (k, d) => k === "dk" ? (U ? s.hedefDk : null) : k !== "soru" || s.tur === "konu" ? null : s.tur === "defter" ? bugunTekrar || null : O.soruOnerisi(s, d.dk || s.hedefDk);

  /* Sayfanın altındaki değerler (d.alt): oturum daha yazılmadıysa saatteki süre, öteki cihazda yazıldıysa o kayıt.
     Öğrencinin dokunmadığı alan alttaki değeri izler, dokunduğu alan onundur. Kaydet yalnız dokunulanı yazar. */
  const altDeger = K => { const k = K?.k; return k ? { id: k.id, dk: k.dk, soru: k.soru ?? null, d: k.soru == null ? null : Math.max(0, k.soru - (k.y || 0) - (k.b || 0)), y: k.y ?? null, b: k.b ?? null } : { id: "", dk: U ? null : sure, soru: null, d: null, y: null, b: null } };
  const ALAN = ["dk", ...A], degisti = (d, k) => k === "dk" ? d.dkEl && d.dk !== d.alt.dk : (d[k] ?? null) !== (d.alt[k] ?? null);
  const guncel = d => { const y = altDeger(kayitBul(s)), e = d.alt; for (const k of ALAN) if (!degisti(d, k)) { d[k] = y[k]; if (k === "dk") d.dkEl = false } if (JSON.stringify(e) !== JSON.stringify(y)) d.alt = y; return d };

  // Yanlış + boş soruyu geçemez; soru yazılmadan yanlış yazılamaz
  const satirHata = d => A.includes("soru") && top(d) ? (d.soru == null ? "Soru sayısını yaz." : top(d) > d.soru ? `Yanlış + boş en çok ${d.soru}.` : "") : A.includes("d") && d.d == null && (d.y != null || d.b != null) ? "Doğru sayısını yaz." : "";
  const koy = (z, k, v) => { z.d[k] = v; if (k === "dk") z.d.dkEl = true; const i = z.el.querySelector(`input[data-ad="${k}"]`); if (i) i.value = v ?? "" };
  const adim = (z, k, yon) => { const v = z.d[k], a = BESLI.includes(k) ? 5 : 1; if (v == null) return yon > 0 ? koy(z, k, k === "dk" && sure < 5 ? 1 : a) : undefined; koy(z, k, Math.min(999, Math.max(k === "dk" ? 1 : 0, yon > 0 ? Math.floor(v / a) * a + a : Math.ceil(v / a) * a - a))) };
  const satir = (k, d) => sayac({ ad: k, etiket: ETIKET[k], deger: d[k], oneri: oneri(k, d) });
  const kayip = () => !!s.ref && !refSoru(s); // sorusu denemeden silinmiş ya da değişmiş
  const ipucu = K => !A.length ? "" : K ? "Yazdıkların o kayda eklenir." : kayip() ? "Soru denemede bulunamadı. Altıgen fethedilmez, süre ve sonuç kaydolur." : s.ref ? "Sonuç yazmasan da altıgen fethedilir." : "Soru yazmazsan yalnız süre kaydolur.";
  let birak; const S = sayfaAc({
    ad: "oturum-" + s.id, baslik: "Oturumu bitir", durum: { ...altDeger(null), id: undefined, alt: altDeger(null), dkEl: false, durum: null },
    dolu: d => ALAN.some(k => degisti(d, k)) || d.durum != null,
    gecerli: d => { d.alt ||= altDeger(null); guncel(d); return !d.dk ? "Dakikayı yaz." : satirHata(d) ? false : true },
    ciz: d => { const h = satirHata(d), D = satir("dk", d), K = kayitBul(s), sor = U && !K, dSec = d.durum ?? eskiDurum(), not = ipucu(K), sus = !K && !kayip() && (d.soru != null || d.d != null); return html`
      <div class="ob-ust" ${dn(s.ders)}><i class="rk"></i><div><h3 class="t1 ${uzunAd(ad)}">${ad}</h3><p class="i2 num">${ek ? html`<span>${ek}</span>` : ""}<span class="tek">Başlangıç ${baslangic(s)}</span></p></div>${K ? "" : html`<button type="button" class="yuv" data-is="diger" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>`}</div>
      ${K ? html`<p class="ob-not num" data-k="kayit" role="status"><b>Öteki cihazda kaydedildi.</b> ${sayiYaz(K.k)}</p>` : ""}
      ${sor ? html`<p class="ob-not" data-k="not"><b>Sayaç açık kalmış. Kaç dakika çalıştın?</b></p>${D}` : ""}
      ${konulu ? html`<fieldset class="ob-durum" data-k="durum"><legend>Konu nasıl?</legend><div>${DURUMLAR.map(x => html`<button type="button" class="cip" data-is="durum" data-v="${x}" aria-pressed="${String(x === dSec)}">${x}</button>`)}</div><p class="i2">${dSec ? KONU_DURUM_ACIKLAMA[KONU_DURUM.indexOf(dSec)] || "" : "Seçmezsen değişmez."}</p></fieldset>` : ""}
      ${A.map(k => satir(k, d))}${h ? html`<p class="ob-hata" data-k="hata" role="alert">${h}</p>` : ""}
      ${sureSec && !K ? html`<div class="ob-sure" data-k="sure" role="group" aria-label="Hangi süre yazılsın?"><p class="i2 num">Bitir'e ${sureSec[0]}. dakikada bastın.</p><div>${sureSec.map(x => html`<button type="button" class="cip num" data-is="sure" data-v="${x}" aria-pressed="${String(x === d.dk)}">${x} dk</button>`)}</div></div>` : ""}
      ${sor ? "" : D}
      <p class="ob-alt i2" data-k="alt">${not ? html`<span class="${sus ? "sus" : ""}">${not}</span>` : ""}${!K && s.gun && s.gun !== bugun() ? html`<span>${tarihUzun(s.gun)} gününe yazılır.</span>` : ""}</p>` },
    isler: {
      eksi: (el, e, z) => adim(z, el.dataset.ad, -1), artir: (el, e, z) => adim(z, el.dataset.ad, 1), oneri: (el, e, z) => koy(z, el.dataset.ad, +el.dataset.v),
      durum: (el, e, z) => { z.d.durum = z.d.durum === el.dataset.v ? null : el.dataset.v },
      sure: (el, e, z) => { sure = +el.dataset.v; bitirAniYaz(s, sure); koy(z, "dk", sure); z.d.dkEl = false },
      diger: (el, e, z) => { menuAc(el, [{ ad: "Oturumdan vazgeç", simge: "sil", is: () => { if (kayitBul(s)) return z.ciz(); const d = dondur(s); bitti = true; z.kapat(); const g = O.vazgec(s, `${kisa(ad)} yazılmadı`); cik(); bildir(`${kisa(ad)} yazılmadı`, { geri: () => { db.geriAl(g); bitirAniYaz(s, sure, true); return geriAc(d) } }) } }]) },
    },
    girdi: { sayi: (v, el, e, z) => { const t = v.replace(/\D/g, ""); if (t !== v) el.value = t; z.d[el.dataset.ad] = t === "" ? null : +t; if (el.dataset.ad === "dk") z.d.dkEl = true } },
    sonra: (el, z) => { if (el._hazir) return; el._hazir = true;
      // Sayfa açıkken öteki cihaz oturumu yazarsa ya da soru denemeden silinirse sayfa bunu hemen gösterir
      birak = db.dinle("*", () => { if (!z.acik) return; z.ciz(); const i = document.activeElement, k = i?.dataset?.ad; if (k && el.contains(i) && ALAN.includes(k) && i.value !== String(z.d[k] ?? "")) i.value = z.d[k] ?? "" });
      // Enter bir sonraki sayıya geçer, sonda klavyeyi kapatır
      el.addEventListener("keydown", e => { if (e.key !== "Enter" || e.target.nodeName !== "INPUT") return; e.preventDefault(); const I = [...el.querySelectorAll(".sy input")], n = I[I.indexOf(e.target) + 1]; if (n) { n.focus(); n.select() } else e.target.blur() });
      el.addEventListener("focusin", e => { if (e.target.nodeName === "INPUT") e.target.select() }) },
    kapandi: () => { birak?.(); if (bitti) return; if (sureSec || yerel.al("taslak-oturum-" + s.id)) bitirAniYaz(s, sure, true); else yerel.koy(BITIR, null) },
    kaydet: d => yaz(d),
  });

  /** Formdaki sayılar. Sorulmayan alan kayıtta neyse o kalır. */
  const sayilar = (d, k = {}) => { const n = { dk: d.dk, soru: A.includes("d") ? (d.d != null ? d.d + top(d) : null) : A.length ? d.soru : k.soru ?? null, y: A.includes("y") ? d.y : k.y ?? null, b: A.includes("b") ? d.b : k.b ?? null }; if (n.soru === 0) n.y = n.b = null; return n };
  function yaz(d) {
    guncel(d); const K = kayitBul(s), durum = konulu && d.durum && d.durum !== eskiDurum() ? d.durum : "", x = dondur(s), D = structuredClone(d);
    if (K && !durum && !ALAN.some(k => degisti(d, k))) { bitti = true; O.vazgec(s); cik(); bildir("Öteki cihazda kaydedildi"); return }
    const once = fetihOzeti(exams(), cfg(), bugun()).t, e = refDeneme(s), i = soruSirasi(s, e), yer = i >= 0; let g, not = "";
    try {
      if (K) ({ g, not } = kaydaEkle(K, sayilar(d, K.k), durum)); // öteki cihazdaki kayda yalnız değişenler
      else { const n = sayilar(d); if (durum) n.konuDurum = durum; g = O.bitir({ ...s, ref: yer ? `${e.id}|${i}` : "" }, n).geri }
    } catch (h) { console.error(h); bildir("Kaydedilemedi.", { eylem: ["Tekrar dene", () => { if (yaz(d) !== false) S.kapat() }] }); return false }
    bitti = true; const fark = durum ? fetihOzeti(exams(), cfg(), bugun()).t - once : 0;
    const metin = s.ref && !K ? yer ? `${kisa(ad)} fethedildi` : "Süre kaydedildi. Soru bulunamadı." : not || (fark ? `Kaydedildi. ${Math.abs(fark)} altıgen ${fark > 0 ? "açıldı" : "haritadan çıktı"}.` : "Kaydedildi");
    const eylem = K ? null : s.ders === "Deneme" ? ["Denemeyi gir", () => girisAc({ tur: s.sc })] : s.tur === "brans" ? ["Denemeyi gir", () => bransGir(s.ders)] : null;
    /* Geri al: kayıt silinir, oturum geri gelir. Yazılmış sayılar taslakta bekler; öteki cihazın kaydına eklenmişse sayfa dolu açılır. */
    cik(); bildir(metin, { eylem, geri: () => { if (!db.geriAl(g)) return false; if (S.def.dolu(D)) yerel.koy("taslak-oturum-" + s.id, D); bitirAniYaz(s, sure, !K); K ? setTimeout(() => bitirSayfasi(x)) : geriAc(x); return true } });
  }
  /** Oturum yazılmış: kayıt, ajanda satırı, Fetih testi ve konu durumu yerinde güncellenir. → {g, not} */
  function kaydaEkle({ gun, k }, n, durum) {
    let not = ""; const g = db.toplu(kisa(ad) + " değişti", tx => {
      tx.guncelle("seans", gun, y => ({ ...y, list: y.list.map(z => z.id === s.id ? { ...z, ...n } : z) }));
      const L = tx.al("log", gun), pay = L?.oturum?.[s.id];
      if (pay && (pay.dk !== n.dk || pay.soru !== (n.soru || 0) || pay.satir !== O.ajandaSatiri(s, n))) {
        const y = gunCikar(L, s.id), soru = +n.soru || 0;
        if (y) tx.yaz("log", gun, gunaEkle(y, gun, O.ajandaSatiri(s, n), { dk: n.dk, soru, konu: O.konuDakikasi(s, n), id: s.id })); else not = "Kaydedildi. Ajandadaki satır elle değiştirilmiş, aynı kaldı.";
      }
      if (s.ref) {
        const eid = O.ayirRef(s.ref)[0], tid = "t" + s.id, t = { d: n.soru == null ? null : Math.max(0, n.soru - (n.y || 0) - (n.b || 0)), y: n.y ?? null, b: n.b ?? null };
        const e = tx.al("exams", eid), var_ = e?.mistakes?.some(m => m.testler?.some(z => z.id === tid)), i = soruSirasi(s, e);
        if (var_) tx.guncelle("exams", eid, e => ({ ...e, mistakes: e.mistakes.map(m => m.testler?.some(z => z.id === tid) ? { ...m, testler: m.testler.map(z => z.id === tid ? { ...z, ...t } : z) } : m) }));
        else if (i >= 0) tx.guncelle("exams", eid, e => testEkle(e, i, { id: tid, date: gun, ...t })); else not = "Kaydedildi. Soru denemede bulunamadı.";
      }
      if (durum) tx.guncelle("meta", "config", c => konuYaz(c, s.konu, { s: durum }, bugun()), { taslak: {} });
    });
    O.vazgec(s); return { g, not };
  }
}
