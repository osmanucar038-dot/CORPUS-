// Ajanda — satır modeli ve koç raporu. Saf modül: DOM yok, depo yok, saat dışarıdan verilir.
// "Günü yaz" sayfasının iki yüzü (Dersler, Metin) aynı satırları kullanır. Dokunulmayan satır harfi harfine kalır.
import { gunKur, gunKaydi, ogeOku, toplamSureMi, ajandaOku } from "../ajanda-metin.js";
import { gunEkle, haftaOzeti, sure, binlik, tarihUzun, genel, denemeNet, sayi2, fetihOzeti, fetihListesi, hataTurleri, HATA_KODU, AJANDA_DERS, ajandaDersi } from "../core.js";
import { konuPuanlari } from "../motor.js";

const kucuk = s => String(s ?? "").toLocaleLowerCase("tr"), sayi = x => x === "" || x == null ? 0 : +x || 0;
const BIRIM = "(?:dk|dakika)", SURE = `(?:(\\d{1,2})\\s*saat\\s*)?(?:(\\d{1,3})\\s*${BIRIM})?`;
// "45 Ayt Fizik (50dk 3Y)" · "Ayt Fizik + 50dk" · "Tyt Kim + 7 (1Y)" · "40 Geo + 20dk"
const BICIM = new RegExp(`^(?:(\\d{1,4})\\s+)?([^\\d+()=]+?)\\s*(?:\\+\\s*(?:(\\d{1,3})|${SURE}))?\\s*(?:\\(([^()]*)\\))?$`, "i");
const PAR = new RegExp(`^${SURE}\\s*(.*)$`, "i"), YALNIZ_DK = ["koçluk", "analiz", "planlama"];
const dkYap = (sa, dk) => sayi(sa) * 60 + sayi(dk);

/**
 * Satırı alanlarına ayırır. Emin değilse null: o satır düz yazı olarak kalır.
 * → {ad, tip:"soru"|"brans"|"dk", soru, dk, brans, yanlis|null, yer:"arti"|"par"|"", par, ders, sc}
 */
export function satirCoz(satir) {
  const m = BICIM.exec(satir.trim()); if (!m) return null;
  const o = ogeOku(satir), [, soru, ad, brans, asa, adk, par = ""] = m, [, psa, pdk, ek] = PAR.exec(par.trim());
  if (/(^|\s)(saat|dk|dakika|soru)(\s|$)/i.test(ad) || o.tur === "deneme" || o.tur === "not") return null;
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

/** Kaydın satırları. "lines" boşsa (eski, eksik kayıt) okunan alanlardan kurulur. */
export function kayitSatirlari(k) {
  if (!k) return []; if (k.lines?.length) return [...k.lines]; const L = (k.items || []).map(i => i.raw).filter(Boolean);
  if (k.soruTop != null) L.push(`${k.soruTop} soru, ${k.videoTop || 0} dk`); if (k.note) L.push(...String(k.note).split(" · ").filter(n => ogeOku(n).tur === "not"));
  if (k.min != null) L.push(`${Math.floor(k.min / 60)} Saat ${k.min % 60} Dakika`); return L;
}
export const yaziliMi = k => !!k && (kayitSatirlari(k).length > 0 || !!k.off);
/** Günü satırlardan kurar; enerji ve tanınmayan alanlar kalır. Başlıkta "(offday)" yazan günün boşluğu da kalır. */
export function gunYap(gun, satirlar, eski) { const g = gunKur(gun, satirlar); if (eski?.off && !gunKur(gun, kayitSatirlari(eski)).off) g.off = true; return gunKaydi(g, eski || undefined) }
export const bosKayit = gun => gunKur(gun, []);

/* ---------- metin ---------- */
const bol = t => String(t ?? "").split(/\r?\n/).map(x => x.trim()).filter(Boolean), ayniMi = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export { bol as satirlaraBol, ayniMi };
/**
 * Metin yüzünün okuması. kayitlar: tarih → eldeki kayıt.
 * → {cok: başlıklı ya da birden çok gün, gunler:[{gun, eski, ayni}], uyarilar}
 */
export function metniOku(metin, tarih, bugun, kayit) {
  const { gunler, uyarilar } = ajandaOku(metin, { bugun, tarih }), L = gunler.filter(g => g.lines.length || g.off);
  const G = L.map(g => { const eski = kayit(g.date); return { gun: g, eski: yaziliMi(eski) ? eski : null, ayni: yaziliMi(eski) && ayniMi(g.lines, kayitSatirlari(eski)) && (g.date === tarih || !!eski.off === !!g.off) } }).sort((a, b) => a.gun.date.localeCompare(b.gun.date));
  return { cok: L.some(g => g.date !== tarih) || uyarilar.length > 0, gunler: G, uyarilar };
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
export const yeniAlan = c => ({ ad: c.ad, tip: c.tip, soru: "", dk: "", brans: "", yanlis: c.tip === "brans" ? "" : null, yer: "", par: "", ders: c.ders, sc: c.sc });

/* ---------- gün görünümü ---------- */
export const KAYNAK = { Paragraf: "Türkçe", Problem: "Matematik", Coğrafya: "Sosyal", Tarih: "Sosyal", Felsefe: "Sosyal" };
/** Grafikteki renk kümesi */
export const kume = i => i.tur === "deneme" ? "Deneme" : i.d ? KAYNAK[i.d] || i.d : "Diğer";
/** "3Y 1B" → "3 yanlış 1 boş" (yalnız gösterim) */
export const sozle = t => String(t).replace(/\b(\d+)y\b/gi, "$1 yanlış").replace(/\b(\d+)b\b/gi, "$1 boş");
const ayrinti = i => [i.sure || i.dk ? (i.dk && (i.soru || i.brans) ? `${i.dk + i.sure} dk video` : sure(i.sure + i.dk).replace(/^0 sa /, "")) : "", sozle((i.sonuc || "").replace(/=\s*/g, "")).trim()].filter(Boolean);
const miktar = i => i.soru && i.brans ? `${i.soru} soru, ${i.brans} deneme` : i.soru ? `${i.soru} soru` : i.brans ? `${i.brans} deneme` : "";
/** Kayıt satırlarını derse göre toplar → [{k, ad, ders, son, alt}] */
export function gunSatirlari(kayit) {
  const G = new Map(), D = [];
  (kayit?.items || []).forEach((i, n) => {
    const x = { soru: 0, brans: 0, dk: 0, sure: 0, sonuc: "", ...i }, no = ajandaDersi(x);
    if (no >= 0) { const k = AJANDA_DERS[no][0]; if (!G.has(k)) { const o = { k, L: [] }; G.set(k, o); D.push(o) } G.get(k).L.push(x); return }
    const dkY = sure(x.dk + x.sure).replace(/^0 sa /, ""), ad = x.tur === "deneme" ? [x.s, "deneme"].join(" ") : x.tur === "koçluk" ? "Koçluk" : x.tur === "analiz" ? "Deneme analizi" : x.tur === "planlama" ? "Planlama" : satirCoz(x.raw || "")?.ad || x.raw || "Yazı yok";
    const soru = x.tur !== "deneme" && miktar(x);
    D.push({ k: "i" + n, ad, ders: "", son: x.tur === "deneme" ? miktar(x) : soru || (x.dk + x.sure ? dkY : ""), alt: x.tur === "deneme" ? (x.sonuc || "").trim() : soru && x.dk + x.sure ? dkY : x.tur === "koçluk" ? (x.sonuc || "").replace(/^\d+\s*(saat|dk).*$/i, "") : "" });
  });
  return D.map(o => {
    if (!o.L) return o; const L = o.L, tek = new Set(L.map(i => i.d)), ad = tek.size === 1 && KAYNAK[L[0].d] ? L[0].d : o.k;
    if (L.length === 1) { const i = L[0], m = miktar(i), a = ayrinti(i); return { k: o.k, ad, ders: o.k, son: m || a[0] || "", alt: (m ? a : a.slice(1)).join(", ") } }
    const t = L.reduce((a, i) => ({ soru: a.soru + (+i.soru || 0), brans: a.brans + (+i.brans || 0), dk: a.dk + i.dk + i.sure }), { soru: 0, brans: 0, dk: 0 });
    return { k: o.k, ad, ders: o.k, son: miktar(t) || sure(t.dk).replace(/^0 sa /, ""), alt: L.map(i => i.raw).filter(Boolean).join(" · ") };
  });
}

/* ---------- koç raporu (urun.md 2.5) ---------- */
const KOD_KISA = { K: "Bilmiyordum", Y: "Yanlış yöntem", İ: "İşlem", O: "Okuma", Z: "Süre" };
const farkYaz = (a, b, f) => a === b ? "" : ` (${a > b ? "+" : "-"}${f(Math.abs(a - b))})`, dkKisa = m => m < 60 ? m + " dk" : sure(m);
/** Haftanın koç metni. Boş satır yazılmaz; süren haftada önceki haftayla kıyas yoktur. */
export function kocRaporu({ exams = [], cfg = {}, log = [], planlar = [], defter = [], seans = [], v2 = {} }, ws, bugun) {
  const H = haftaOzeti(log, ws), O = haftaOzeti(log, gunEkle(ws, -7)), we = H.we, bitti = we < bugun, son = bitti ? we : bugun, icinde = d => d >= ws && d <= son;
  const a = tarihUzun(ws), b = tarihUzun(we), S = [`Haftalık rapor (${a.split(" ")[1] === b.split(" ")[1] ? a.split(" ")[0] : a}-${b})`], kiyas = bitti && O.n > 0;
  if (H.mi) S.push(`Süre: ${dkKisa(H.mi)}${kiyas && O.mi ? farkYaz(H.mi, O.mi, dkKisa) : ""}`);
  if (H.so) S.push(`Soru: ${binlik(H.so)}${kiyas && O.so ? farkYaz(H.so, O.so, binlik) : ""}`);
  const P = planlar.filter(p => icinde(p.date) && p.blocks?.length), pt = P.reduce((n, p) => n + p.blocks.length, 0), pd = P.reduce((n, p) => n + p.blocks.filter(x => x.done).length, 0);
  if (pt) S.push(`Plan: ${pd}/${pt} ders${P.length < 7 ? ` (${P.length} gün)` : ""}`);
  const E = ["TYT", "AYT"].flatMap(t => genel(exams, t)).filter(e => e.date && icinde(e.date)).sort((x, y) => x.date.localeCompare(y.date)); if (E.length) S.push(`Deneme: ${E.map(e => `${e.kind} ${e.name || ""} ${sayi2(denemeNet(e))}`.replace(/\s+/g, " ")).join(" · ")}`);
  const f = fetihOzeti(exams, cfg, bugun), test = fetihListesi(exams, cfg).reduce((n, e) => n + e.mistakes.reduce((m, x) => m + (x.testler || []).filter(z => z.date && icinde(z.date)).length, 0), 0); if (f.t) S.push(`Fetih: bu hafta ${test} test, toplam ${f.d}/${f.t}`);
  const R = defter.flatMap(q => q.reviews || []).filter(r => r.date && icinde(r.date)); if (R.length) S.push(`Defter: ${R.length} tekrar, ${R.filter(r => r.ok).length} doğru`);
  const K = konuPuanlari({ exams, cfg, defter, log, seans, v2 }, son).filter(t => t.kayip >= .05).sort((x, y) => y.kayip - x.kayip).slice(0, 3);
  if (K.length) S.push("En çok kaybettiren (deneme başına net):", ...K.map(t => `- ${t.sc} ${t.grup} ${t.kayip.toFixed(1).replace(".", ",")}`));
  const h = hataTurleri(exams.filter(e => e.date && icinde(e.date)), { ...cfg, fetihStart: "" }).sayi, kod = HATA_KODU.filter(([k]) => h[k]).map(([k]) => `${KOD_KISA[k]} ${h[k]}`); if (kod.length) S.push("Hata: " + kod.join(" · "));
  const od = (v2.odak || []).map(k => String(k).split("|").pop()).filter(Boolean); if (od.length) S.push("Odak: " + od.join(", "));
  return S.join("\n");
}
