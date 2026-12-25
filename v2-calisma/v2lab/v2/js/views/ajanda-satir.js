// Ajanda — satır modeli ve koç raporu. Saf modül: DOM yok, depo yok, saat dışarıdan verilir.
// "Günü yaz" sayfasının iki yüzü (Dersler, Metin) aynı satırları kullanır. Dokunulmayan satır harfi harfine kalır.
import { gunKur, gunKaydi, ogeOku, toplamSureMi, toplamYazisi, soruOzetiMi, ajandaOku, kayitSatirlari as alanSatirlari } from "../ajanda-metin.js";
import { gunEkle, haftaOzeti, sure, binlik, tarihUzun, genel, denemeNet, sayi2, fetihOzeti, fetihListesi, hataTurleri, sonucVar, HATA_KODU, AJANDA_DERS, ajandaDersi } from "../core.js";
import { konuPuanlari } from "../motor.js";
import { planAdi } from "../ders.js";

const kucuk = s => String(s ?? "").toLocaleLowerCase("tr"), sayi = x => x === "" || x == null ? 0 : +x || 0;
const BIRIM = "(?:dk|dakika)", SURE = `(?:(\\d{1,2})\\s*sa(?:at)?\\s*)?(?:(\\d{1,3})\\s*${BIRIM})?`;
// "45 Ayt Fizik (50dk 3Y)" · "Ayt Fizik + 50dk" · "Tyt Kim + 7 (1Y)" · "40 Geo + 20dk"
const BICIM = new RegExp(`^(?:(\\d{1,4})\\s+)?([^\\d+()=]+?)\\s*(?:\\+\\s*(?:(\\d{1,3})|${SURE}))?\\s*(?:\\(([^()]*)\\))?$`, "i");
const PAR = new RegExp(`^${SURE}\\s*(.*)$`, "i"), YALNIZ_DK = ["koçluk", "analiz", "planlama"];
const dkYap = (sa, dk) => sayi(sa) * 60 + sayi(dk);

/* ---------- branş payları: "2 Bio + 1 Kim" ---------- */
const PAY_DERS = [["Biyoloji", "biyoloji|biyo|bio", "Bio", "biy"], ["Kimya", "kimya|kim", "Kim", "kim"], ["Fizik", "fizik|fiz", "Fizik", "fiz"], ["Matematik", "matematik|mat", "Mat", "mat"], ["Geometri", "geometri|geo", "Geo", "geo"], ["Türkçe", "türkçe|paragraf", "Türkçe", "tur"], ["Sosyal", "sosyal|tarih|coğrafya|felsefe|din", "Sosyal", "sos"]];
const PAY = `(?:\\d+)\\s*(?:${PAY_DERS.map(x => x[1]).join("|")})(?!\\p{L})`, PAYLAR = new RegExp(`${PAY}(?:\\s*(?:\\+|,|ve)?\\s*${PAY})*`, "iu"), BRANS = /branş/i;
/** Metindeki ilk pay öbeği → {yazi, yer, P:[{n, ders, kisa}]} | null. Deneme sayısı tek hanelidir; "20 Bio + 15 Kim" soru sayısıdır. */
function payOku(t) {
  const m = PAYLAR.exec(t || ""); if (!m) return null; const P = [...m[0].matchAll(/(\d+)\s*(\p{L}+)/gu)].map(([, n, ad]) => { const d = PAY_DERS.find(x => x[1].split("|").includes(kucuk(ad))); return { n: +n, ders: d[0], kisa: d[2] } });
  return P.every(p => p.n > 0 && p.n < 10) ? { yazi: m[0], yer: m.index, P } : null;
}
const ayracOku = i => /\(([^()]*)\)/.exec(i.raw || "")?.[1] ?? i.sonuc ?? "", bransMi = i => i.tur !== "deneme" && !i.d && BRANS.test(i.raw || "");
/** Dersi satırda yazmayan branşın payları: "36 Branş (35dk 2 Bio + 1 Kim)" → [{n:2, ders:"Biyoloji"}, {n:1, ders:"Kimya"}] */
export const bransPay = i => bransMi(i) ? payOku(ayracOku(i))?.P || [] : [];
/** Birden çok dersli payların şerit rengi (yatay, paya göre). Tek derste "" */
export function payRengi(P) {
  const M = new Map(); for (const p of P) M.set(p.ders, (M.get(p.ders) || 0) + p.n); if (M.size < 2) return ""; const t = [...M.values()].reduce((a, b) => a + b, 0); let a = 0;
  return `--dolgu:linear-gradient(90deg,${[...M].map(([d, n]) => { const b = a, r = `var(--${PAY_DERS.find(x => x[0] === d)[3]})`; a += n / t * 100; return `${r} ${b.toFixed(1)}% ${a.toFixed(1)}%` }).join(",")})`;
}
/** Serbest yazılmış sayılar: "36 soru 45dk 5Y" → {soru, dk, y, b, ad: geri kalan söz}; okunmayan sayı kalırsa null */
function sayilariAl(t) {
  const al = r => { const m = r.exec(t); if (!m) return 0; t = t.slice(0, m.index) + " " + t.slice(m.index + m[0].length); return +m[1] };
  const sa = al(/(\d{1,2})\s*saat(?!\p{L})/iu), dk = al(/(\d{1,3})\s*(?:dk|dakika)(?!\p{L})/iu), y = al(/(\d{1,3})\s*(?:yanlış|y)(?!\p{L})/iu), b = al(/(\d{1,3})\s*(?:boş|b)(?!\p{L})/iu), soru = al(/(\d{1,4})\s*soru(?!\p{L})/iu) || al(/(\d{1,4})(?=\s|$)/u);
  return /\d/.test(t) ? null : { soru, dk: sa * 60 + dk, y, b, ad: t.replace(/\s+/g, " ").trim() };
}
/**
 * Yeni yazılan serbest satırı oturumun yazdığı biçime çevirir; ayrıştırıcı ancak o biçimi doğru okur.
 * "Branş 2 Bio + 1 Kim 45dk" → "Branş (45dk 2 Bio + 1 Kim)" · "Branş 3 Kim 35dk" → "Tyt Kim branş + 35dk" · "20 paragraf 15 dk" → "20 paragraf (15dk)".
 * "2 bio branş 1 kim branş" → "Branş (2 Bio + 1 Kim)" · "Toplam 5 sa" → "5 Saat 0 Dakika". Eski uygulama "sa" yazımını bilmez: "saat" yazılır.
 * Emin değilse satır aynen kalır.
 */
export function satirCevir(satir) {
  const s = satir.trim().replace(/(\d)\s*sa(?!\p{L})/giu, "$1 saat"); const top = s.replace(/^toplam\s*(?:süre)?\s*[:=]?\s*(?=\d)/iu, "");
  if (toplamSureMi(top)) return s === satir.trim() && top === s ? satir : toplamYazisi(gunKur("2000-01-01", [top]).min, top);
  let t = s; if (BRANS.test(s)) { const y = s.replace(new RegExp(`(${PAY})\\s*branş\\p{L}*`, "giu"), "$1"), p = y !== s && !BRANS.test(y) && payOku(y); if (p) t = `${y.slice(0, p.yer)}Branş ${y.slice(p.yer)}` }
  const y = bicimle(t); return y === t ? s : y; // çevrilemeyen satır yazıldığı gibi kalır
}
function bicimle(satir) {
  const s = satir.trim(); if (!s || toplamSureMi(s) || /\d[.,]\d|=/.test(s)) return satir; const o = ogeOku(s); if (!["soru", "branş", "konu", "diğer"].includes(o.tur)) return satir;
  const par = A => [A.dk && A.dk + "dk", A.ek, A.y && A.y + "Y", A.b && A.b + "B"].filter(Boolean).join(" "), kur = (ad, A) => !A.ek && !A.soru ? (A.dk ? `${ad} + ${A.dk}dk` : ad) : `${A.soru ? A.soru + " " : ""}${ad}${par(A) ? ` (${par(A)})` : ""}`;
  const p = payOku(s), adli = BRANS.test(s);
  if (p && (p.P.length > 1 ? adli || p.P.every(x => x.n <= 5) : /branş\s*\(?\s*$/i.test(s.slice(0, p.yer)))) {
    const A = sayilariAl((s.slice(0, p.yer) + " " + s.slice(p.yer + p.yazi.length)).replace(/branş|[()+,]/gi, " ")), sc = /^(tyt|ayt)?$/i.exec(A?.ad ?? "?"); if (!A || !sc) return satir;
    if (p.P.length > 1) return kur("Branş", { ...A, ek: p.P.map(x => `${x.n} ${x.kisa}`).join(" + ") });
    const { ders, kisa, n } = p.P[0]; if (n > 1) return kur(/ayt/i.test(sc[0]) ? "Ayt branş" : "Branş", { ...A, ek: `${n} ${kisa}` }); // "3 kim branş": deneme sayısı kaybolmaz
    const on = ["Matematik", "Fizik", "Kimya", "Biyoloji"].includes(ders) ? (/ayt/i.test(sc[0]) ? "Ayt " : "Tyt ") : ""; return kur(`${on}${kisa} branş`, A);
  }
  if (/^\s*(\d+\s*(soru)?\s*)?branş(?!\p{L})[^()+]*$/iu.test(s)) { const A = sayilariAl(s.replace(/branş|,/gi, " ")); return A && !A.ad ? kur("Branş", A) : satir }
  // "30 soru fizik" günün soru toplamı sanılıp dersi düşerdi
  if (soruOzetiMi(s)) { const A = o.d && !/[()+]/.test(s) ? sayilariAl(s) : null, y = A?.ad ? kur(A.ad, A) : satir; return ogeOku(y).d === o.d && !soruOzetiMi(y) ? y : satir }
  // Soru ve ardından süre: ayraçsız yazılınca süre video sayılırdı
  if (/[()+]|video|konu|ders/i.test(s) || !o.soru || !o.dk || s.search(/\d+\s*(?:saat|dk|dakika)/i) < s.search(/\d/) + 1) return satir;
  const A = sayilariAl(s); if (!A?.ad || !A.dk || A.soru !== o.soru) return satir; const y = kur(A.ad, A), n = ogeOku(y);
  return n.soru === A.soru && n.sure === A.dk && !n.dk && !n.brans && n.d === o.d && n.s === o.s && n.tur === o.tur ? y : satir;
}
/** Kayıtta zaten duran satır harfi harfine kalır, yenisi çevrilir */
export function yenileriCevir(L, eski) { const E = [...eski]; return L.map(s => { const i = E.indexOf(s); if (i < 0) return satirCevir(s); E.splice(i, 1); return s }) }

/**
 * Satırı alanlarına ayırır. Emin değilse null: o satır düz yazı olarak kalır.
 * → {ad, tip:"soru"|"brans"|"dk", soru, dk, brans, yanlis|null, yer:"arti"|"par"|"", par, ders, sc}
 */
export function satirCoz(satir) {
  const m = BICIM.exec(satir.trim()); if (!m) return null;
  const o = ogeOku(satir), [, soru, ad, brans, asa, adk, par = ""] = m, [, psa, pdk, ek] = PAR.exec(par.trim());
  if (/(^|\s)(saat|sa|dk|dakika|soru)(\s|$)/i.test(ad) || o.tur === "deneme" || o.tur === "not") return null;
  const arti = dkYap(asa, adk), ic = dkYap(psa, pdk);
  // Alanlar asıl ayrıştırıcının okuduğuyla birebir aynı olmalı
  if (o.soru !== sayi(soru) || o.brans !== sayi(brans) || o.dk !== arti || o.sure !== ic || (arti && ic) || (brans && ic)) return null;
  if (!soru && !brans && !arti && !ic && !o.d && !YALNIZ_DK.includes(o.tur)) return null; // "Kitap okuma"
  const y = /^(\d{1,2})\s*y$/i.exec(ek), tip = YALNIZ_DK.includes(o.tur) ? "dk" : brans ? "brans" : "soru"; if (tip === "dk" && soru) return null;
  return { ad, tip, soru: soru || "", dk: arti || ic ? String(arti || ic) : "", brans: brans || "", yanlis: tip === "brans" ? (y ? y[1] : ek ? null : "") : null, yer: arti ? "arti" : ic ? "par" : "", par: tip === "brans" && y ? "" : ek, ders: o.d, sc: o.s };
}
/** Alanlardan satır yazar. Süre soru varsa ayraçta, yoksa artıda durur; eski uygulama ikisini de okur. */
export function satirYaz(a) {
  const soru = sayi(a.soru), dk = sayi(a.dk), br = sayi(a.brans), arti = dk && (a.tip === "dk" || (soru ? a.yer === "arti" : a.yer !== "par"));
  const ic = [dk && !arti ? dk + "dk" : "", sayi(a.yanlis) ? sayi(a.yanlis) + "Y" : "", a.par].filter(Boolean).join(" ");
  return `${soru ? soru + " " : ""}${a.ad}${arti ? ` + ${dk}dk` : ""}${br ? ` + ${br}` : ""}${ic ? ` (${ic})` : ""}`;
}
/** Alan değişince: süre "video" (+ dk) ise ve sonradan soru yazıldıysa ayraca geçer */
export function alanYaz(a, alan, v) { const y = { ...a, [alan]: v }; if (alan === "soru" && !sayi(a.soru) && sayi(v)) y.yer = "par"; if (alan === "soru" && !sayi(v)) y.yer = ""; return y }
export const alanBos = a => !sayi(a.soru) && !sayi(a.dk) && !sayi(a.brans);

const SA_DK = /^(\d+)\s*saat(?:\s*(\d+)\s*(?:dk|dakika))?\s*(\(.*\))?\s*$/;
/** Toplam satırı → {sa, dk, ek, ham}; ham: dokunulmadıysa aynen yazılır */
export function toplamCoz(satir) {
  if (!satir) return { sa: "", dk: "", ek: "", ham: "" };
  const m = SA_DK.exec(kucuk(satir)); if (m) return { sa: m[1], dk: m[2] || "0", ek: /\(.*\)\s*$/.exec(satir)?.[0].trim() || "", ham: satir };
  const min = gunKur("2000-01-01", [satir]).min; return { sa: min == null ? "" : String(Math.floor(min / 60)), dk: min == null ? "" : String(min % 60), ek: /\(.*\)\s*$/.exec(satir)?.[0].trim() || "", ham: satir };
}
export const toplamDk = t => t.sa === "" && t.dk === "" ? null : sayi(t.sa) * 60 + sayi(t.dk);
export const toplamYaz = t => { if (t.ham) return t.ham; const m = toplamDk(t); return m == null ? "" : `${Math.floor(m / 60)} Saat ${m % 60} Dakika${t.ek ? " " + t.ek : ""}` };

/* ---------- satır metni (raw) taşımayan eski ögeler ---------- */
const YAZIM = { Matematik: "Mat", Geometri: "Geo", Kimya: "Kim", Biyoloji: "Bio" }, SINAVSIZ = ["Geometri", "Paragraf", "Problem", "Sosyal", "Türkçe", "Coğrafya"];
/** Ögenin satırı. Metni yoksa ders ve sayıdan kurulur: "20 Tyt Fizik (15dk 2Y)"; içinde bilgi olmayan ögede "" */
export function ogeYazisi(i) {
  const raw = String(i?.raw ?? "").trim(); if (raw || !i) return raw; const [soru, brans, dk, sr] = [i.soru, i.brans, i.dk, i.sure].map(sayi), not = String(i.sonuc || "").replace(/[()]/g, " ").trim(), ayrac = A => { const t = A.filter(Boolean).join(" "); return t ? ` (${t})` : "" };
  if (i.tur === "deneme") return `${soru ? soru + " soru " : ""}${i.s === "AYT" ? "AYT" : "TYT"} deneme${dk + sr ? ` ${dk + sr} dk` : ""}${ayrac([String(i.ad || "").replace(/[()]/g, " ").trim() || not])}`;
  const is = { koçluk: "Koçluk", analiz: "Deneme analizi", planlama: "Program düzenleme" }[i.tur]; if (is) return `${is}${dk + sr ? ` + ${dk + sr}dk` : ""}${i.tur === "koçluk" ? ayrac([not]) : ""}`;
  if (!i.d && !soru && !brans && !dk && !sr) return "";
  const ad = i.d ? (i.s === "AYT" ? "Ayt " : i.s === "TYT" && !SINAVSIZ.includes(i.d) ? "Tyt " : "") + (YAZIM[i.d] || i.d) : i.tur === "branş" ? "Branş" : "Diğer";
  return `${soru ? soru + " " : ""}${ad}${brans ? ` + ${brans}` : dk ? ` + ${dk}dk` : ""}${ayrac([sr && sr + "dk", not])}`;
}
/** Kaydın ekranda görünen her işi satırlarıyla → {L: satırlar, E: satır → o satırı kuran, metinsiz ögeler}. Satırlarda karşılığı olmayan öge, soru toplamı ve süre de satır olur. */
function esle(k) {
  const L = alanSatirlari(k), E = new Map(), g = gunKur("2000-01-01", L), Q = [...g.items], al = f => { const i = Q.findIndex(f); return i < 0 ? null : Q.splice(i, 1)[0] }, ek = [], bag = (s, i) => { if (!String(i.raw ?? "").trim()) E.set(s, [...(E.get(s) || []), i]) };
  const kalan = (k?.items || []).filter(i => i && !(i.raw && al(x => x.raw === String(i.raw).trim())));
  for (const i of kalan) {
    const x = al(x => x.d === (i.d || "") && (x.s || "TYT") === (i.s || "TYT") && x.soru === sayi(i.soru) && x.brans === sayi(i.brans) && (i.tur == null || x.tur === i.tur)); if (x) { bag(x.raw, i); continue }
    let s = ogeYazisi(i); if (!s || (i.raw && !k.lines?.length)) continue; if (toplamSureMi(s) || soruOzetiMi(s)) s = ogeYazisi({ ...i, raw: "" }); if (s) { ek.push(s); bag(s, i) }
  }
  if (sayi(k?.soruTop) && g.soruTop == null) ek.push(`${sayi(k.soruTop)} soru, ${sayi(k.videoTop)} dk`);
  const t = L.length && toplamSureMi(L.at(-1)) ? L.length - 1 : L.length; L.splice(t, 0, ...ek); if (sayi(k?.min) && !L.some(toplamSureMi)) L.push(`${Math.floor(k.min / 60)} Saat ${k.min % 60} Dakika`); return { L, E };
}
export const kayitSatirlari = k => k ? esle(k).L : [];
export const yaziliMi = k => !!k && (!!k.off || !!k.lines?.length || (k.items || []).some(i => ogeYazisi(i)) || alanSatirlari(k).length > 0);
/** Metinsiz ögenin satırı değişmediyse satırdan okunamayan bilgisi (ders adı, dakika) yerinde kalır */
function ogeleriKoru(g, eski) {
  const { E } = esle(eski); if (!E.size) return; const S = ["soru", "dk", "sure", "brans"];
  g.items = g.items.map(i => { const o = E.get(i.raw)?.shift(); return o ? { ...i, ...Object.fromEntries(Object.entries(o).filter(([, v]) => v != null).map(([a, v]) => [a, S.includes(a) ? sayi(v) : v])), raw: i.raw } : i });
  g.soruCalc = g.items.reduce((a, i) => a + (i.soru || 0) + (i.brans || 0), 0); g.dkCalc = g.items.filter(i => i.tur !== "planlama").reduce((a, i) => a + (i.dk || 0), 0);
}
/** Günü satırlardan kurar; enerji ve tanınmayan alanlar kalır. Başlıkta "(offday)" yazan günün boşluğu da kalır. */
export function gunYap(gun, satirlar, eski) { const g = gunKur(gun, satirlar); if (eski) ogeleriKoru(g, eski); if (eski?.lines?.length) { // satırlarda geçmeyen not (eski kayıt) düzenlemeyle silinmez
    const T = new Set(String(gunKur(gun, eski.lines).note || "").split(" · ")), n = String(eski.note || "").split(" · ").filter(x => x && !T.has(x)); if (n.length) g.note = [g.note, ...n].filter(Boolean).join(" · ");
  } else if (eski) { // satırı olmayan kaydın satıra dökülemeyen notu ve video dakikası kaybolmaz
    const n = String(eski.note || "").split(" · ").filter(x => x && ogeOku(x).tur !== "not"); if (n.length) g.note = [g.note, ...n].filter(Boolean).join(" · "); if (g.videoTop == null && eski.soruTop == null && eski.videoTop != null) g.videoTop = eski.videoTop;
  }
  if (eski?.off && !gunKur(gun, kayitSatirlari(eski)).off) g.off = true; return gunKaydi(g, eski || undefined) }
export const bosKayit = gun => gunKur(gun, []);
/** Enerji dışında hiçbir verisi olmayan kayıt. Tanınmayan alan da veridir. */
export const yalnizEnerji = k => !k || Object.entries(k).every(([a, v]) => ["date", "id", "enerji", "updatedAt", "updatedBy"].includes(a) || v == null || v === "" || v === false || (v === 0 && /^(soru|dk)Calc$/.test(a)) || (typeof v === "object" && !Object.keys(v).length));

/* ---------- metin ---------- */
const bol = t => String(t ?? "").split(/\r?\n/).map(x => x.trim()).filter(Boolean), ayniMi = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export { bol as satirlaraBol, ayniMi };
/**
 * Metin yüzünün okuması. kayitlar: tarih → eldeki kayıt.
 * → {cok: başlıklı ya da birden çok gün, gunler:[{gun, eski, ayni}], uyarilar}
 */
export function metniOku(metin, tarih, bugun, kayit) {
  const { gunler, uyarilar } = ajandaOku(metin, { bugun, tarih }), L = gunler.filter(g => g.lines.length || g.off).map(g => { const y = yenileriCevir(g.lines, kayitSatirlari(kayit(g.date))); return ayniMi(y, g.lines) ? g : { ...gunKur(g.date, y), off: g.off } });
  const G = L.map(g => { const eski = kayit(g.date); return { gun: g, eski: yaziliMi(eski) ? eski : null, ayni: yaziliMi(eski) && ayniMi(g.lines, kayitSatirlari(eski)) && (g.date === tarih || !!eski.off === !!g.off) } }).sort((a, b) => a.gun.date.localeCompare(b.gun.date));
  return { cok: L.some(g => g.date !== tarih || (g.off && !gunKur(g.date, g.lines).off)) || uyarilar.length > 0, gunler: G, uyarilar };
}

/* ---------- çipler ---------- */
const HAZIR = ["Paragraf", "Problem", "Tyt Mat", "Ayt Mat", "Geo", "Tyt Fizik", "Ayt Fizik", "Tyt Kim", "Ayt Kim", "Tyt Bio", "Ayt Bio", "Türkçe", "Sosyal", "Coğrafya", "Koçluk", "Deneme analizi"];
const cipAnahtar = a => (a.ders ? `${a.ders === "Matematik" || !a.sc ? a.sc || "TYT" : a.sc}|${a.ders}` : kucuk(a.ad)) + "|" + (a.tip === "brans" ? "b" : "");
/** Son 14 günün işleri, çok yazılandan aza; ardından hiç yazılmamış dersler. → [{k, ad, etiket, tip, ders, sc, n}] */
export function cipListesi(log, bugun) {
  const C = new Map(), bas = gunEkle(bugun, -14);
  for (const g of log) if (g.date > bas && g.date <= bugun) for (const s of g.lines || []) {
    if (toplamSureMi(s)) continue; const a = satirCoz(s); if (!a) continue; const k = cipAnahtar(a);
    const c = C.get(k) || { k, tip: a.tip, ders: a.ders, sc: a.sc, n: 0, Y: new Map() }; c.n++; c.Y.set(a.ad, (c.Y.get(a.ad) || 0) + 1); C.set(k, c);
  }
  const L = [...C.values()].map(({ Y, ...c }) => ({ ...c, ad: [...Y].sort((a, b) => b[1] - a[1])[0][0] })).sort((a, b) => b.n - a.n);
  for (const ad of HAZIR) { const a = satirCoz(ad), k = cipAnahtar(a); if (!C.has(k)) L.push({ k, ad, tip: a.tip, ders: a.ders, sc: a.sc, n: 0 }) }
  return L.map(c => ({ ...c, etiket: c.tip === "brans" ? c.ad + " branş" : c.ad }));
}
export const yeniAlan = c => ({ ad: c.ad, tip: c.tip, soru: "", dk: "", brans: "", yanlis: c.tip === "brans" ? "" : null, yer: c.yer || "", par: c.par || "", ders: c.ders, sc: c.sc });
/**
 * O gün Bitti denmiş dersler öne gelir; günün satırlarında zaten olan ders öne alınmaz. Sayı konmaz.
 * bloklar: planın blokları, satirlar: günün kayıtlı satırları, yazi(ders) → oturumun o derse yazdığı satır. → {C: çipler, on: öne gelen sayısı}
 */
export function bitenlerOnde(C, bloklar, satirlar, yazi) {
  const var_ = new Set(), P = new Map(), bul = a => cipAnahtar({ ...a, tip: "" }) + (a.ders && BRANS.test(a.ad) ? "branş" : ""); // "Tyt Kim branş", "Tyt Kim" yazılınca yazılmış sayılmaz
  for (const s of satirlar) { const a = satirCoz(s), o = ogeOku(s); if (a) var_.add(bul(a)); else if (o.d && o.tur !== "deneme") var_.add(`${o.s || "TYT"}|${o.d}|`) }
  for (const b of bloklar || []) {
    if (!b?.done) continue; const a = satirCoz(yazi(b.ders) || ""); if (!a) continue; const k = bul(a); if (var_.has(k)) continue;
    const c = C.find(x => x.k === k); P.set(k + a.par, c && !a.par ? c : { k: k + a.par, ad: a.ad, etiket: a.par ? `${a.ad} ${a.par}` : a.ad, tip: a.tip, ders: a.ders, sc: a.sc, n: 0, par: a.par, yer: a.ders ? "" : "par" });
  }
  return { C: [...P.values(), ...C.filter(c => !P.has(c.k))], on: P.size };
}

/* ---------- gün görünümü ---------- */
export const KAYNAK = { Paragraf: "Türkçe", Problem: "Matematik", Coğrafya: "Sosyal", Tarih: "Sosyal", Felsefe: "Sosyal" };
/** Grafikteki renk kümesi. Tek dersli branş dersine, çok derslisi "Branş"a girer */
export const kume = i => { if (i.tur === "deneme") return "Deneme"; if (i.d) return KAYNAK[i.d] || i.d; if (!bransMi(i)) return "Diğer"; return bransDersi(i.raw) || "Branş" };
export const bransDersi = raw => { const D = new Set(bransPay({ raw }).map(p => p.ders)); return D.size === 1 ? [...D][0] : "" };
/** "3Y 1B" → "3 yanlış, 1 boş"; branş payı da virgülle ayrılır (yalnız gösterim) */
export const sozle = t => { const p = payOku(String(t)), y = String(t).replace(/(\d+)y(?!\p{L})/giu, "$1 yanlış").replace(/(\d+)b(?!\p{L})/giu, "$1 boş").replace(/(yanlış)\s+(?=\d+ boş)/g, "$1, "); return p ? y.replace(new RegExp(`(${p.yazi.replace(/[+]/g, "\\+")})\\s+(?=\\S)`), "$1, ") : y };
const ayrinti = i => [i.sure || i.dk ? (i.dk && (i.soru || i.brans) ? `${sure(i.dk + i.sure).replace(/^0 sa /, "")}${/\+|video/i.test(i.raw || "") ? " video" : ""}` : sure(i.sure + i.dk).replace(/^0 sa /, "")) : "", sozle((i.sonuc || "").replace(/=\s*/g, "")).trim()].filter(Boolean);
/* "Tyt Kim + 7": 7 soruluk branş. Günün ve haftanın toplamına da soru olarak girer */
const miktar = i => i.soru + i.brans ? `${i.soru + i.brans} soru` : "", bransEk = i => i.soru && i.brans ? [`${i.brans} soru branş`] : [], yalnizBrans = i => !i.soru && i.brans ? " branş" : "";
/** Kayıt satırlarını derse göre toplar → [{k, ad, ders, son, alt, ham:[kaydın satırları], boya?: çok dersli branşın rengi}] */
export function gunSatirlari(kayit) {
  const G = new Map(), D = [];
  (kayit?.items || []).forEach((i, n) => {
    const x = { soru: 0, brans: 0, dk: 0, sure: 0, sonuc: "", ...i }, no = ajandaDersi(x);
    if (no >= 0) { const k = AJANDA_DERS[no][0]; if (!G.has(k)) { const o = { k, L: [] }; G.set(k, o); D.push(o) } G.get(k).L.push(x); return }
    const dkY = x.dk + x.sure ? sure(x.dk + x.sure).replace(/^0 sa /, "") : "", kisa = satirCoz(x.raw || "")?.ad, ad = x.tur === "deneme" ? [x.s, "deneme"].join(" ") : x.tur === "koçluk" ? "Koçluk" : x.tur === "analiz" ? "Deneme analizi" : x.tur === "planlama" ? "Planlama" : kisa || x.raw || "Yazı yok", brans = bransMi(x) && /^(\d+\s*)?branş\s*([(+]|$)/i.test(x.raw), P = brans ? bransPay(x) : [], sonuc = sozle(brans ? ayracOku(x).replace(/\d+\s*(saat|dk|dakika)(?!\p{L})/giu, "").trim() : x.sonuc || "").trim();
    const soru = x.tur !== "deneme" && miktar(x);
    D.push({ k: "i" + n, ad: brans ? "Branş" : ad, ham: [x.raw], ders: brans && kume(x) !== "Branş" ? kume(x) : "", boya: payRengi(P), son: x.tur === "deneme" ? miktar(x) || dkY : soru || dkY, alt: x.tur === "deneme" ? [miktar(x) ? dkY : "", (x.sonuc || "").trim()].filter(Boolean).join(", ") : x.tur === "koçluk" ? (x.sonuc || "").replace(/^\d+\s*(saat|dk).*$/i, "") : (brans ? [sonuc, soru ? dkY : ""] : [soru ? dkY : "", kisa ? sonuc : ""]).filter(Boolean).join(", ") });
  });
  return D.map(o => {
    if (!o.L) return o; const L = o.L, tek = new Set(L.map(i => i.d)), ad = tek.size === 1 && KAYNAK[L[0].d] ? L[0].d : o.k;
    if (L.length === 1) { const i = L[0], m = miktar(i), a = ayrinti(i); return { k: o.k, ad: ad + yalnizBrans(i), ham: [i.raw], ders: o.k, son: m || a[0] || "", alt: [...bransEk(i), ...(m ? a : a.slice(1))].join(", ") } }
    const t = L.reduce((a, i) => ({ soru: a.soru + (+i.soru || 0), brans: a.brans + (+i.brans || 0), dk: a.dk + i.dk + i.sure }), { soru: 0, brans: 0, dk: 0 });
    return { k: o.k, ad, ham: L.map(i => i.raw), ders: o.k, son: miktar(t) || sure(t.dk).replace(/^0 sa /, ""), alt: L.map(i => i.raw).filter(Boolean).join(" · ") };
  });
}

const saatYaz = t => { const d = new Date(t ?? NaN); return isNaN(d) ? "" : `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}` };
/**
 * Oturumların konusunu ve başlangıç saatini kendi ders satırına ekler: "1 sa 30 dk, 6 yanlış · saat 09.40".
 * yazi(oturum) → oturumun ajandaya yazdığı satır. Eşleşme önce satırın kendisiyle, sonra dersle (dersi olmayan işte adla) yapılır.
 * Satırı olmayan oturum artan'da kalır; satirsiz:true ise zaten yalnız süre yazar (Deneme), değilse satırı sonradan silinmiştir.
 * → {L: satırlar, artan: [{k, ad, ders, son, alt, satirsiz}]}
 */
export function oturumEkle(L, oturumlar, yazi) {
  const ek = new Map(), artan = [], ms = o => Date.parse(new Date(o.bas ?? 0)) || 0;
  [...oturumlar].filter(o => o && +o.dk > 0).sort((a, b) => ms(a) - ms(b)).forEach((o, i) => {
    const t = yazi(o), x = t ? gunSatirlari(gunKur("2000-01-01", [t]))[0] : null, isMi = z => /^i\d+$/.test(z.k), A = x ? L.filter(y => isMi(x) ? isMi(y) && y.ad === x.ad : y.k === x.k) : [], y = A.find(z => !ek.has(z.k) && z.ham?.includes(t)) || A.find(z => !ek.has(z.k)) || A.at(-1), konu = String(o.konu || "").split("|")[2] || "", saat = saatYaz(o.bas);
    if (!y) return artan.push({ k: o.id || "o" + i, satirsiz: !t, ad: konu || planAdi(o.ders)[0] || "Oturum", ders: o.ders || "", son: sure(+o.dk).replace(/^0 sa /, ""), alt: [konu ? o.ders : planAdi(o.ders)[1], saat && "saat " + saat].filter(Boolean).join(" · ") });
    const e = ek.get(y.k) || { konu: new Set(), saat: [] }; if (konu) e.konu.add(konu); if (saat) e.saat.push(saat); ek.set(y.k, e);
  });
  return { L: L.map(y => { const e = ek.get(y.k); return e ? { ...y, alt: [y.alt, [...e.konu].join(", "), e.saat.length ? "saat " + e.saat.join(", ") : ""].filter(Boolean).join(" · ") } : y }), artan };
}

/* ---------- süre ve hafta ---------- */
/** Satırlarda yazan dakikaların toplamı. Yalnız gösterim: toplam yazılmamış günde kullanılır, kaydedilmez. */
export const satirDk = k => (k?.items || []).reduce((a, i) => a + (+i.sure || 0), 0) + (+k?.videoTop || (k?.items || []).reduce((a, i) => a + (+i.dk || 0), 0));
/** İki haftanın farkı ancak ikisinde de en az 5 gün yazılıysa söylenir */
export const KIYAS_GUN = 5;
/** Haftanın yazılı günleri → {n, sureli: süresi bilinen ya da boş gün} */
export const yaziliGun = (log, ws) => { const L = log.filter(g => g.date >= ws && g.date <= gunEkle(ws, 6) && yaziliMi(g)); return { n: L.length, sureli: L.filter(g => g.min != null || g.off).length } };

/* ---------- koç raporu (urun.md 2.5) ---------- */
const KOD_KISA = { K: "Bilmiyordum", Y: "Yanlış yöntem", İ: "İşlem", O: "Okuma", Z: "Süre" };
const farkYaz = (a, b, f) => a === b ? "" : ` (${a > b ? "+" : "-"}${f(Math.abs(a - b))})`, dkKisa = m => m < 60 ? m + " dk" : sure(m);
export { sonucVar };
/** Haftanın koç metni. Boş satır yazılmaz; süren haftada ve eksik yazılmış haftada kıyas yoktur. Biten haftaya bugünün Fetih toplamı yazılmaz. */
export function kocRaporu({ exams = [], cfg = {}, log = [], planlar = [], defter = [], seans = [], v2 = {} }, ws, bugun) {
  const H = haftaOzeti(log, ws), O = haftaOzeti(log, gunEkle(ws, -7)), we = H.we, bitti = we < bugun, son = bitti ? we : bugun, icinde = d => d >= ws && d <= son;
  const a = tarihUzun(ws), b = tarihUzun(we), S = [`Haftalık rapor (${a.split(" ")[1] === b.split(" ")[1] ? a.split(" ")[0] : a}-${b})`], Hn = yaziliGun(log, ws), On = yaziliGun(log, gunEkle(ws, -7)), kiyas = k => bitti && Hn[k] >= KIYAS_GUN && On[k] >= KIYAS_GUN;
  const eksik = bitti && Hn.n && Hn.n < KIYAS_GUN ? ` (${Hn.n} gün yazılı)` : "";
  if (H.mi) S.push(`Süre: ${dkKisa(H.mi)}${kiyas("sureli") && O.mi ? farkYaz(H.mi, O.mi, dkKisa) : eksik}`);
  if (H.so) S.push(`Soru: ${binlik(H.so)}${kiyas("n") && O.so ? farkYaz(H.so, O.so, binlik) : H.mi ? "" : eksik}`);
  const P = planlar.filter(p => icinde(p.date) && p.blocks?.length), pt = P.reduce((n, p) => n + p.blocks.length, 0), pd = P.reduce((n, p) => n + p.blocks.filter(x => x.done).length, 0);
  if (pt) S.push(`Plan: ${pd}/${pt} ders${P.length < 7 ? ` (${P.length} gün)` : ""}`);
  const E = ["TYT", "AYT"].flatMap(t => genel(exams, t)).filter(e => e.date && icinde(e.date)).sort((x, y) => x.date.localeCompare(y.date)); if (E.length) S.push(`Deneme: ${E.map(e => `${e.kind} ${e.name || ""} ${sonucVar(e) ? sayi2(denemeNet(e)) : "(sonuç yazılmadı)"}`.replace(/\s+/g, " ")).join(" · ")}`);
  const f = fetihOzeti(exams, cfg, bugun), test = fetihListesi(exams, cfg).reduce((n, e) => n + e.mistakes.reduce((m, x) => m + (x.testler || []).filter(z => z.date && icinde(z.date)).length, 0), 0); if (f.t) S.push(bitti ? `Fetih: o hafta ${test} test` : `Fetih: bu hafta ${test} test, toplam ${f.d}/${f.t}`);
  const R = defter.flatMap(q => q.reviews || []).filter(r => r.date && icinde(r.date)); if (R.length) S.push(`Defter: ${R.length} tekrar, ${R.filter(r => r.ok).length} doğru`);
  const K = konuPuanlari({ exams, cfg, defter, log, seans, v2 }, son).filter(t => t.kayip >= .05).sort((x, y) => y.kayip - x.kayip).slice(0, 3);
  if (K.length) S.push("En çok kaybettiren (deneme başına net):", ...K.map(t => `- ${t.sc} ${t.grup} ${t.kayip.toFixed(1).replace(".", ",")}`));
  const h = hataTurleri(exams.filter(e => e.date && icinde(e.date)), { ...cfg, fetihStart: "" }).sayi, kod = HATA_KODU.filter(([k]) => h[k]).map(([k]) => `${KOD_KISA[k]} ${h[k]}`); if (kod.length) S.push("Hata: " + kod.join(" · "));
  const od = (v2.odak || []).map(k => String(k).split("|").pop()).filter(Boolean); if (od.length) S.push("Odak: " + od.join(", "));
  return S.join("\n");
}
