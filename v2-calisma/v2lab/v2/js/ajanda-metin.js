// CORPUS 2 — ajanda metni ayrıştırıcı. Saf modül: DOM yok, ağ yok, saat dışarıdan verilir.
// Satır kuralları eski uygulamayla aynıdır (test/ajanda.test.js eski kodla karşılaştırır). Üç ek: "1 sa 30 dk" okunur, denemenin süresi
// "sure" alanına girer (video dakikasına değil), "3 kim branş" 3 soru sayılmaz.

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const kucuk = s => s.toLocaleLowerCase("tr");
const AY_NO = Object.fromEntries(AYLAR.map((a, i) => [kucuk(a), i + 1]));
const AY_RE = Object.keys(AY_NO).join("|");

// "20 Aralık", "20 Aralık Pazar:", "20 Aralık 2026 Pazar (offday):", "3-4 Aralık", "3-4-5 Aralık:"
const GUN_BASLIGI = new RegExp(`^(\\d{1,2})(?:[-–](\\d{1,2}))?(?:[-–](\\d{1,2}))?\\s+(${AY_RE})(?:\\s+(\\d{4}))?(?:\\s+\\S+)?\\s*:?\\s*(\\(.*\\))?\\s*:?$`);
// "20.12.2026", "20/12/2026 Pazar:" (yalnız dört haneli yılla)
const SAYISAL_BASLIK = /^(\d{1,2})[./](\d{1,2})[./](\d{4})(?:\s+\S+)?\s*:?\s*(\(.*\))?\s*:?$/;
// "Aralık 26:" ay başlığı; gün değildir, atlanır
const AY_BASLIGI = new RegExp(`^(${AY_RE})\\s*\\d{2}:?$`);
const TOPLAM_SURE = /^\d+(?:[.,]\d+)?\s*saat(\s*\d+\s*(dk|dakika))?(\s*\(.*\))?\s*$/;
const SORU_OZETI = /^(\d+)\s*soru\s*[,+]?\s*(\d+)?\s*(dk|dakika)?/;

const iki = n => String(n).padStart(2, "0");
const gecerli = (y, a, g) => { const d = new Date(Date.UTC(y, a - 1, g)); return a >= 1 && a <= 12 && d.getUTCMonth() === a - 1 && d.getUTCDate() === g };
const gunNo = s => { const [y, a, g] = s.split("-").map(Number); return Date.UTC(y, a - 1, g) / 864e5 };

/** Bu satır günün toplam süresi mi ("7 Saat 30 Dakika")? */
export const toplamSureMi = satir => { const l = kucuk(satir.trim()); return TOPLAM_SURE.test(l) || /^saat dakika/.test(l) };

/**
 * Yılı yazılmamış gün için yıl seçer. Ajanda yapılmış işin kaydıdır: en yakın geçmiş gün seçilir, 24 Aralık'ta "15 Şubat" bu yılın şubatıdır.
 * Yalnız önümüzdeki 3 gün gelecek sayılır: 30 Aralık'ta "2 Ocak" sessizce geçen yıla yazılmaz, "daha gelmedi" denir.
 * Hiçbir yılda olmayan gün (31 Kasım) için null döner.
 */
export function yilSec(ay, gun, bugun) {
  const b = gunNo(bugun), y0 = +bugun.slice(0, 4);
  // 29 Şubat için en yakın artık yıl 8 yıl geride olabilir (2100)
  for (let y = y0 + 1; y >= y0 - 8; y--) if (gecerli(y, ay, gun) && gunNo(`${y}-${iki(ay)}-${iki(gun)}`) - b <= 3) return y;
  return null;
}

// "sa" yalnız sayıdan sonra ve tek başınaysa saattir ("5 sayfa" değil)
const SAATLI = /saat|\d\s*sa(?!\p{L})/u, SURELER = /\d+(?:[.,]\d+)?\s*(?:saat|sa(?!\p{L})|dk|dakika)/gu;
const dakika = t => {
  let m = 0; const sa = t.match(/(\d+(?:[.,]\d+)?)\s*(?:saat|sa(?!\p{L}))/u);
  // "2.15 saat" = 2 sa 15 dk; "2.5" ve "2.50" = iki buçuk saat
  if (sa) { const v = sa[1].replace(",", "."); if (/\.\d\d$/.test(v) && !/\.5$/.test(v)) { const [h, mm] = v.split("."); m += +h * 60 + +mm } else m += parseFloat(v) * 60 }
  const dk = t.match(/(\d+)\s*(dk|dakika)/); if (dk) m += +dk[1];
  return Math.round(m);
};
const DERS = [[/paragraf/, "Paragraf"], [/problem/, "Problem"], [/sosyal/, "Sosyal"], [/geo/, "Geometri"], [/mat/, "Matematik"], [/fiz/, "Fizik"], [/kim/, "Kimya"], [/bio|biyo/, "Biyoloji"], [/türk/, "Türkçe"], [/coğ/, "Coğrafya"]];
const HEP_TYT = ["Paragraf", "Problem", "Sosyal", "Türkçe", "Coğrafya"];

/** Tek satır → {raw,tur,s,d,soru,dk,sure,brans,sonuc,ad?}. tur: soru|branş|konu|deneme|koçluk|analiz|planlama|not|diğer */
export function ogeOku(satir) {
  const L = satir.trim(), l = kucuk(L).replace(/paragtaf/g, "paragraf");
  const o = { raw: L, tur: "soru", s: "", d: "", soru: 0, dk: 0, sure: 0, brans: 0, sonuc: "" };
  const par = [...l.matchAll(/\(([^)]*)\)/g)].map(x => x[1]);
  let govde = l.replace(/\([^)]*\)/g, " ");
  const net = govde.match(/=\s*([\d.,]+\s*net)/); if (net) { par.push(net[1]); govde = govde.replace(net[0], " ") }
  if (/\bfull\b/.test(govde)) { par.push("full"); govde = govde.replace(/\bfull\b/g, " ") }

  if (/deneme/.test(l) && !/analiz/.test(l)) {
    const suresiz = t => t.replace(new RegExp(SURELER, "giu"), " ").replace(/\s+/g, " ").trim(), sureli = SAATLI.test(l) || /\d\s*(dk|dakika)/.test(l);
    o.tur = "deneme"; const q = l.match(/(\d+)\s*soru/) || (sureli ? suresiz(l) : l).match(/^(\d+)/); o.soru = q ? +q[1] : 0; o.sure = dakika(l);
    o.s = /ayt/.test(l) ? "AYT" : "TYT"; o.sonuc = sureli ? suresiz(par.join(" ")) : par.join(" "); const ad = L.match(/\(([^)]*)\)/); o.ad = !ad ? "" : sureli ? suresiz(ad[1]) : ad[1]; return o;
  }
  if (/koçluk/.test(l)) { o.tur = "koçluk"; o.dk = dakika(l); o.sonuc = par.join(" "); return o }
  if (/analiz/.test(l)) { o.tur = "analiz"; o.dk = dakika(l); return o }
  if (/ajanda|program düzenleme/.test(l)) { o.tur = "planlama"; o.dk = dakika(l); return o }
  if (/offday|diş|hastalık|gezisi|maç/.test(l) && !/\d+\s*(tyt|ayt|geo|paragraf)/.test(l)) { o.tur = "not"; return o }

  for (const [r, ad] of DERS) if (r.test(govde)) { o.d = ad; break }
  o.s = /ayt/.test(govde) ? "AYT" : /tyt/.test(govde) || HEP_TYT.includes(o.d) ? "TYT" : "";
  if (!o.d) o.tur = "diğer";

  // "+" sonrası: süre ya da branş denemesi sayısı
  const arti = govde.indexOf("+"), ana = arti < 0 ? govde : govde.slice(0, arti), ek = arti < 0 ? "" : govde.slice(arti + 1);
  if (ek) { if (/dk|dakika/.test(ek) || SAATLI.test(ek)) o.dk += dakika(ek); else { const n = ek.match(/(\d+)/); if (n) { o.brans = +n[1]; o.sonuc = par.join(" ").trim() } } }
  const dkSoru = ana.match(/(\d+)\s*(dk|dakika)\s*(\d+)\s*soru/);
  if (dkSoru) { o.dk += +dkSoru[1]; o.soru = +dkSoru[3] }
  else {
    let kalan = ana;
    if (SAATLI.test(ana) || /\d+\s*(dk|dakika)/.test(ana)) { o.dk += dakika(ana); kalan = ana.replace(SURELER, "") }
    const n = kalan.match(/(\d+)/); if (n && !/^\D*\d\s+(?!soru)\p{L}+\s+branş/u.test(kalan)) o.soru = +n[1]; // "3 kim branş": üç deneme, üç soru değil
  }
  for (const p of par) {
    const sureli = /dk/.test(p) || SAATLI.test(p);
    if (o.brans && !sureli) continue;
    let not = p;
    if (sureli) { o.sure += dakika(p); not = p.replace(SURELER, "").trim() }
    if (not || !sureli) o.sonuc = (o.sonuc + " " + not).trim();
  }
  if (/tarama/.test(l)) { o.brans = 0; o.sonuc = par.join(" "); o.soru = 40 }
  if (o.tur === "soru" && !o.soru && o.brans) o.tur = "branş";
  else if (o.soru === 0 && o.dk > 0 && o.tur === "soru") o.tur = "konu";
  if (o.sonuc) o.sonuc = o.sonuc.replace(/\b(\d+)([ybn])\b/g, (_, a, b) => a + b.toUpperCase()).replace(/\bfull\b/, "Full");
  return o;
}

const bosGun = date => ({ date, lines: [], items: [], min: null, soruTop: null, videoTop: null, off: false, note: "" });
const toplamla = g => {
  g.soruCalc = g.items.reduce((a, i) => a + (i.soru || 0) + (i.brans || 0), 0);
  g.dkCalc = g.items.filter(i => i.tur !== "planlama").reduce((a, i) => a + (i.dk || 0), 0);
  return g;
};
function satirEkle(g, satir) {
  const l = kucuk(satir); g.lines.push(satir);
  if (toplamSureMi(satir)) {
    if (/bilinmiyor/.test(l)) { g.min = null; return }
    g.min = ogeOku(satir.replace(/\(.*\)/, "")).dk || 0;
    if (/offday/.test(l)) g.off = true;
    if (/rekor/.test(l)) g.note = "Yeni rekor";
    return;
  }
  const oz = l.match(SORU_OZETI);
  if (oz && !/tyt|ayt|deneme/.test(l)) { g.soruTop = +oz[1]; g.videoTop = oz[2] ? +oz[2] : 0; return }
  const o = ogeOku(satir);
  if (o.tur === "not") {
    g.note = (g.note ? g.note + " · " : "") + satir;
    if (/offday/i.test(satir) || /hastalık|gezisi|çekimi/i.test(satir)) g.off = true;
    return;
  }
  g.items.push(o);
}

/** Satırlardan bir günü baştan kurar. */
export function gunKur(date, satirlar) {
  const g = bosGun(date);
  for (const s of satirlar) if (s.trim()) satirEkle(g, s.trim());
  return toplamla(g);
}

function baslikOku(satir, bugun) {
  const l = kucuk(satir); let m;
  if ((m = l.match(GUN_BASLIGI))) {
    const ay = AY_NO[m[4]], gunler = [m[1], m[2], m[3]].filter(Boolean).map(Number);
    return { off: /offday/.test(m[6] || ""), tarihler: gunler.map(g => { const y = m[5] ? +m[5] : yilSec(ay, g, bugun); return y && gecerli(y, ay, g) ? `${y}-${iki(ay)}-${iki(g)}` : null }) };
  }
  if ((m = l.match(SAYISAL_BASLIK))) {
    const [g, ay, y] = [+m[1], +m[2], +m[3]];
    return { off: /offday/.test(m[4] || ""), tarihler: [gecerli(y, ay, g) ? `${y}-${iki(ay)}-${iki(g)}` : null] };
  }
  return null;
}

/**
 * Ajanda metnini okur.
 * @param metin  bir ya da çok gün
 * @param o.bugun "YYYY-AA-GG" (yılı yazılmamış günler buna göre yerleşir)
 * @param o.tarih verilirse başlıksız satırlar bu güne yazılır (tek gün düzenleme)
 * @returns {{gunler:object[], uyarilar:{satir:string,neden:"baslik-yok"|"gecersiz-tarih"|"tekrar-gun"}[]}}
 */
export function ajandaOku(metin, { bugun, tarih } = {}) {
  if (!bugun) throw new Error("ajandaOku: bugun gerekli");
  const gunler = new Map(), uyarilar = [];
  const gun = d => { if (!gunler.has(d)) gunler.set(d, bosGun(d)); return gunler.get(d) };
  let simdiki = tarih ? [gun(tarih)] : null;
  for (const ham of String(metin ?? "").split(/\r?\n/)) {
    const satir = ham.trim(); if (!satir || AY_BASLIGI.test(kucuk(satir))) continue;
    const b = baslikOku(satir, bugun);
    if (b) {
      if (b.tarihler.includes(null)) uyarilar.push({ satir, neden: "gecersiz-tarih" });
      const t = b.tarihler.filter(Boolean);
      if (t.some(d => gunler.has(d) && d !== tarih)) uyarilar.push({ satir, neden: "tekrar-gun" });
      simdiki = t.map(gun); if (b.off) simdiki.forEach(g => { g.off = true });
      continue;
    }
    if (!simdiki) { uyarilar.push({ satir, neden: "baslik-yok" }); continue }
    simdiki.forEach(g => satirEkle(g, satir));
  }
  return { gunler: [...gunler.values()].map(toplamla), uyarilar };
}

/** Kayıtlı günü düzenleme kutusuna koymak için metne çevirir. */
export const gunMetni = g => (g?.lines || []).join("\n");
/** "2026-12-20" → "20 Aralık 2026:" (yılı açık başlık) */
export const gunBasligi = d => { const [y, a, g] = d.split("-"); return `${+g} ${AYLAR[+a - 1]} ${y}:` };
/** Ayrıştırılan günü eski kaydın üstüne koyar: enerji ve bilinmeyen alanlar korunur. */
export const gunKaydi = (gun, eski) => ({ ...(eski || {}), ...gun });

/** Kaydın satırları. "lines" boşsa (eski, eksik kayıt) okunan alanlardan kurulur. */
export function kayitSatirlari(k) {
  if (!k) return []; if (k.lines?.length) return [...k.lines]; const L = (k.items || []).map(i => i?.raw).filter(Boolean);
  if (k.soruTop != null) L.push(`${k.soruTop} soru, ${k.videoTop || 0} dk`); if (k.note) L.push(...String(k.note).split(" · ").filter(n => ogeOku(n).tur === "not"));
  if (k.min != null) L.push(`${Math.floor(k.min / 60)} Saat ${k.min % 60} Dakika`); return L;
}

/* ---------- oturumun günü: satır, toplam süre, soru özeti ---------- */
/** "143 soru, 50 dk" satırı mı? */
export const soruOzetiMi = satir => { const l = kucuk(satir.trim()); return SORU_OZETI.test(l) && !/tyt|ayt|deneme/.test(l) };
/** Toplam satırı; sondaki ayraç ("(rekor)") kalır */
export const toplamYazisi = (min, eski = "") => { const p = /\([^)]*\)\s*$/.exec(eski)?.[0].trim(); return `${Math.floor(min / 60)} Saat ${min % 60} Dakika${p ? " " + p : ""}` };
/** Özet satırındaki sayıları değiştirir; satırın geri kalanı aynı kalır. dk null ise dakikaya dokunulmaz */
export const ozetYazisi = (satir, soru, dk = null) => { const m = /^(\s*)(\d+)(\s*soru\s*[,+]?\s*)(\d+)?/i.exec(satir); return m ? m[1] + soru + m[3] + (m[4] == null ? "" : dk ?? m[4]) + satir.slice(m[0].length) : satir };
/** Metin olarak kayıtlı sayı ("120") da sayıdır; okunamıyorsa null */
const say = v => v == null || v === "" || !Number.isFinite(+v) ? null : +v;
/** Satırlarda yazan dakikaların toplamı */
const satirDakikasi = k => { const [s, d] = (k?.items || []).reduce((a, i) => [a[0] + (+i?.sure || 0), a[1] + (+i?.dk || 0)], [0, 0]); return s + (+k?.videoTop || d) };
/** Satırdan okunamayıp yalnız alanda duran bilgiyi (öge, soru toplamı, not, boş gün) yeni kurulan güne taşır */
function tasi(g, kayit, ek = {}) {
  if (!kayit) return g; const g0 = gunKur(g.date, kayitSatirlari(kayit)), K = [...g0.items], al = f => { const i = K.findIndex(f); if (i >= 0) K.splice(i, 1); return i >= 0 }, ogeler = (kayit.items || []).filter(Boolean), kalan = ogeler.filter(i => !(i.raw && al(x => x.raw === i.raw)));
  // Satır metni (raw) taşımayan öge kendi satırıyla ders ve sayıdan eşlenir; yoksa aynı iş iki kez sayılırdı
  const ayni = (x, i) => x.d === (i.d || "") && (x.s || "TYT") === (i.s || "TYT") && x.soru === (+i.soru || 0) && x.brans === (+i.brans || 0) && (i.tur == null || x.tur === i.tur), eksik = kalan.filter(i => i.raw || !al(x => ayni(x, i))); if (eksik.length) { g.items = [...eksik, ...g.items]; toplamla(g) }
  if (kayit.soruTop != null && g0.soruTop == null) g.soruTop = +kayit.soruTop + (ek.soru || 0);
  if (kayit.videoTop != null && g0.videoTop == null) g.videoTop = +kayit.videoTop + (ek.dk || 0);
  const var_ = new Set(String(g0.note || "").split(" · ")), n = String(kayit.note || "").split(" · ").filter(x => x && !var_.has(x)); if (n.length) g.note = [g.note, ...n].filter(Boolean).join(" · ");
  if (kayit.off && !g0.off) g.off = true; return g;
}
/**
 * Günün kaydına bir oturum ekler: yalnız kendi satırı ve süresi. Kayıtta ne varsa kalır (satırı olmayan eski gün dahil).
 * Toplam satırı hep sonda; "143 soru, 50 dk" satırı varsa o da artar. Toplam hiç yazılmamışsa satırlardaki dakikalardan başlar.
 * id verilirse oturumun payı kayıt.oturum[id]'de durur: iki cihazda biten aynı oturum iki kez sayılmaz.
 */
export function gunaEkle(kayit, gun, satir, { dk = 0, soru = 0, konu = false, id = "" } = {}) {
  const eski = kayitSatirlari(kayit), top = eski.filter(toplamSureMi).at(-1), min = (say(kayit?.min) ?? satirDakikasi(kayit)) + dk;
  const L = eski.filter(x => !toplamSureMi(x)).map(x => { if (!soruOzetiMi(x)) return x; const m = kucuk(x).match(SORU_OZETI); return ozetYazisi(x, +m[1] + soru, m[2] == null ? null : +m[2] + (konu ? dk : 0)) });
  if (satir) L.push(satir); if (min) L.push(toplamYazisi(min, top)); else if (top) L.push(top);
  const g = gunKaydi(tasi(gunKur(gun, L), kayit, { soru, dk: konu ? dk : 0 }), kayit); if (id) g.oturum = { ...(kayit?.oturum || {}), [id]: { satir, dk, soru, konu } }; return g;
}
/** gunaEkle'nin tersi: oturumun satırını ve payını çıkarır. Satırı sonradan değişmişse null. */
export function gunCikar(kayit, id) {
  const o = kayit?.oturum?.[id]; if (!o) return null; const L = kayitSatirlari(kayit), i = o.satir ? L.lastIndexOf(o.satir) : -1; if (o.satir && i < 0) return null; if (i >= 0) L.splice(i, 1);
  const { [id]: _, ...kalan } = kayit.oturum, I = [...(kayit.items || [])], j = I.findLastIndex(x => x?.raw === o.satir); if (j >= 0) I.splice(j, 1);
  const y = gunaEkle({ ...kayit, lines: L, items: I, oturum: kalan }, kayit.date, "", { dk: -o.dk, soru: -o.soru, konu: o.konu });
  if (!y.min || (+kayit.min || 0) <= o.dk) { y.min = null; y.lines = y.lines.filter(x => !toplamSureMi(x)) } return y;
}
export { tasi as alanTasi };
