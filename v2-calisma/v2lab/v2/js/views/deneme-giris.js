// Deneme girişi. SAHİBİ: deneme-giris mühendisi. CSS: css/deneme-giris.css.
//   denemeGir({tur:"TYT"|"AYT"|"BRANS", seri?, sirada?})   yeni deneme. sirada() → [ad, is] | null: kayıttan (varsa konulardan) sonraki bildirimin düğmesi
//   denemeGir({id})                               düzenle: tanınmayan alanlar ve yanlışlar korunur
//   denemeGir({pending:i})                        cfg.pending satırından; kayıtla aynı adımda o satır kalkar
//   konuGir({id})                                 konusu yazılmamış her soruya tek dokunuşla konu
// Satır modeli: iki hücre yazılır, üçüncüsü (h) hesaplanır. Olağan: Y ve B yazılır, D çıkar. D elle yazılırsa B çıkar.
import { html, ham, simge, dn, sayfaAc, acikSayfa, bildir, bildirimKapat, duyur, bolmeli, sayac, katla, konuAdi, $, $$ } from "../ui.js";
import { db, exams, cfg, bugun, adres, git, yerel, sakla } from "../ortak.js";
import { SABLON, net, sayi2, denemeKaydi, denemeKimligi, denemeYB, denemeNet, fullDeneme, seri, bransi, eksikNolar, yanlisEkle, yanlisYeri, konuHaritasi, kimlik, kisaAdi } from "../core.js";
import { yilSec } from "../ajanda-metin.js";
import { metinBirlestir } from "../birles.js";

const HUCRE = [["d", "Doğru"], ["y", "Yanlış"], ["b", "Boş"]], AD = Object.fromEntries(HUCRE);
const TURLER = [["TYT", "TYT"], ["AYT", "AYT"], ["BRANS", "Branş"]], YOL = { TYT: "tyt", AYT: "ayt", BRANS: "brans" };
const dolu = v => v !== "" && v != null, metin = v => dolu(v) ? String(v) : "";
const ve = L => L.length < 2 ? L[0] || "" : L.slice(0, -1).join(", ") + " ve " + L.at(-1);
/** [7,8,9,12] → "7, 8, 9, 12"; altıdan çoksa "1–9, 12" */
const nolar = L => { if (L.length < 7) return L.join(", "); const P = []; for (const n of L) { const s = P.at(-1); if (s && s[1] === n - 1) s[1] = n; else P.push([n, n]) } return P.map(([a, b]) => a === b ? a : b === a + 1 ? `${a}, ${b}` : `${a}–${b}`).join(", ") };

/* ================= satır hesabı ================= */
const satirYap = (ders, soru, s = {}) => ({ ders: ders || "", soru: +soru || 0, d: metin(s.d), y: metin(s.y), b: metin(s.b), h: "", t: false });
/** Soru sayısını aşan ikili: "Yanlış + boş en çok 40." */
function hata(r) {
  if (!r.soru) return ""; const h = r.h || "d", K = ["d", "y", "b"].filter(k => k !== h && dolu(r[k]));
  if (K.reduce((a, k) => a + +r[k], 0) <= r.soru) return ""; const [a, b] = ["d", "y", "b"].filter(k => k !== h); return `${AD[a]} + ${AD[b].toLocaleLowerCase("tr")} en çok ${r.soru}.`;
}
const eksik = r => !HUCRE.every(([k]) => dolu(r[k])) && !hata(r), bosSatir = r => !HUCRE.some(([k]) => dolu(r[k]));
function turet(r) { if (!r.h || !r.soru) return; const [a, c] = ["d", "y", "b"].filter(k => k !== r.h), v = dolu(r[a]) && dolu(r[c]) ? r.soru - r[a] - r[c] : -1; r[r.h] = v < 0 ? "" : String(v) }
function hucreYaz(r, k, x) {
  r.h ||= "d"; const bilinen = z => z !== r.h && dolu(r[z]);
  if (k === "d") r.h = x === "" ? "d" : !bilinen("y") && bilinen("b") ? "y" : "b";
  else if (k === "y") { if (r.h === "y") r.h = "d" } else if (r.h === "b") r.h = !dolu(r.y) && dolu(r.d) ? "y" : "d";
  r[k] = x; r.t = true; turet(r);
}
/** Net için doğru ve yanlış yeter: eski kayıtta boş sayısı eksik olabilir */
const netli = r => dolu(r.d) && dolu(r.y) && !hata(r);
const hesapli = (r, k) => r.h ? r.h === k : k === "d" && !eksik(r) && +r.d === r.soru - r.y - r.b;

/* ================= form ================= */
const satirlar = (tur, s) => tur === "BRANS" ? (s?.parts || []).map(p => satirYap(p.ders, p.soru)) : SABLON[tur].map(([d, n]) => satirYap(d, n));
/** Deneme numarası eski kayıtta metin olabilir ("5"): hep sayıya çevrilip karşılaştırılır */
const noSayi = e => +e?.no || null, sonrakiNo = id => Math.max(0, ...bransi(exams(), id).map(noSayi)) + 1;
const muhur = d => { d.b0 = ""; d.b0 = JSON.stringify(d); return d }, degisti = d => JSON.stringify({ ...d, b0: "" }) !== d.b0;
function yeniForm(tur, { seriId, bekleyen } = {}) {
  const S = cfg().series || [], s = tur === "BRANS" ? seri(cfg(), seriId) || S[0] : null;
  const d = { tur, id: "", S: satirlar(tur, s), ad: "", yayin: "", yeniY: false, tarih: bugun(), not: "", seri: s?.id || "", no: s ? sonrakiNo(s.id) : null, doldur: true, oteki: {}, sil: [], adim: "", bekleyen: bekleyen?.p || null, b0: "" };
  if (bekleyen) { if (bekleyen.tarih) d.tarih = bekleyen.tarih; if (bekleyen.yayin) d.yayin = bekleyen.yayin } return muhur(d);
}
function duzenFormu(e) {
  const d = { tur: SABLON[e.kind] ? e.kind : "BRANS", id: e.id, S: (e.scores || []).map(s => satirYap(s.ders, s.soru, s)), ad: e.name || "", yayin: e.publisher || "", yeniY: false, tarih: e.date || "", not: e.note || "", seri: e.series || "", no: noSayi(e), doldur: false, oteki: {}, sil: [], adim: "", bekleyen: null, b0: "" };
  d.taban = { ad: d.ad, yayin: d.yayin, tarih: d.tarih, not: d.not, no: d.no }; return muhur(d);
}
/** Kayıt öteki cihazda değişti: dokunulmamış alanlar yeni hali alır, yazılanlar durur. Yalnız değiştirilen alan kaydedilir.
    Yazılan notun tabanı açılıştaki hal kalır: kaydederken öteki cihazın notu buradan anlaşılır. */
function formTazele(d, e) {
  const F = duzenFormu(e), T = d.taban; for (const k of Object.keys(T)) if (d[k] === T[k]) d[k] = F[k];
  d.taban = d.not === F.not ? F.taban : { ...F.taban, not: T.not }; d.S = F.S.map((r, i) => d.S[i]?.t && d.S[i].ders === r.ders ? d.S[i] : r); d.b0 = F.b0;
  const n = d.sil.length; d.sil = yerBul(e, d.sil).flatMap((mi, i) => mi < 0 ? [] : [{ ...d.sil[i], mi }]); return n - d.sil.length;
}
/** "Limit TYT 21 Aralık" → {tur, tarih, yayin}. Bulunamayan alan boş kalır. */
function bekleyenOku(p) {
  let t = " " + (p.text || "") + " ", tarih = ""; const AYLAR = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"], iki = n => String(n).padStart(2, "0");
  const koy = (g, ay, y) => { const yil = y ? +y < 100 ? 2000 + +y : +y : yilSec(ay, g, bugun()); if (!yil || ay < 1 || ay > 12) return; const v = `${yil}-${iki(ay)}-${iki(g)}`; if (!isNaN(Date.parse(v)) && v <= bugun() && v >= ILK_GUN) tarih = v };
  t = t.replace(/(\d{1,2})\s+(\p{L}+)(?:\s+(\d{4}))?/u, (m, g, a, y) => { const i = AYLAR.indexOf(katla(a)); if (i < 0) return m; koy(+g, i + 1, y); return " " });
  if (!tarih) t = t.replace(/(\d{1,2})[./](\d{1,2})(?:[./](\d{4}|\d{2}))?/, (m, g, a, y) => { koy(+g, +a, y); return " " });
  const s = (cfg().series || []).find(s => s.label && katla(t).includes(katla(s.label))), tur = /\bAYT\b/i.test(t) ? "AYT" : /bran[sş]/i.test(t) || (s && !/\bTYT\b/i.test(t)) ? "BRANS" : "TYT";
  t = t.replace(/\b(TYT|AYT)\b/gi, " ").replace(/(^|\s)(genel|deneme(si|yi)?|bran[sş])(?=\s)/gi, " ").replace(/\s+/g, " ").replace(/^[\s,.·:–-]+|[\s,.·:–-]+$/g, "");
  return { p: { text: p.text, added: p.added }, tur, tarih, seriId: s?.id, yayin: tur === "BRANS" ? "" : yayinBul(tur, t) };
}
/** Yayın adları: önce bu türün, en son kullanılandan eskiye */
const yayinlar = tur => { const L = exams().filter(e => e.kind !== "BRANS" && e.publisher).sort((a, b) => (b.kind === tur) - (a.kind === tur) || (b.date || "").localeCompare(a.date || "")), G = new Map(); for (const e of L) if (!G.has(katla(e.publisher))) G.set(katla(e.publisher), e.publisher); return [...G.values()] };
/** Yazılan ad bilinen yayına uyuyorsa onu verir: "Limit" → "Limit Yayınları" (tek aday varsa) */
const yayinBul = (tur, t) => { const L = yayinlar(tur), k = katla(t), U = L.filter(y => k && katla(y).startsWith(k + " ")); return L.find(y => katla(y) === k) || (U.length === 1 ? U[0] : t) };
/**
 * Beklenen soruların kayıttaki sıraları, bulunamayan -1. L: [{mid} | {mi, m}]. Sıra tek başına kimlik değildir: öteki cihaz aradan soru silmiş olabilir.
 * Kimliği olan kimliğiyle, olmayan yanlisYeri ile bulunur; bir satır iki soruya verilmez. gevsek: sonradan no ya da fotoğraf almış satır, tek adaysa sayılır.
 */
function yerBul(e, L, gevsek) {
  const M = e?.mistakes || [], A = new Set(), ver = i => i >= 0 && !A.has(i) ? (A.add(i), i) : -1, kim = y => y.mid || y.m?.id, uy = (a, b) => !b || String(a || "") === String(b);
  const R = L.map(y => ver(kim(y) ? M.findIndex(m => m.id === kim(y)) : yanlisYeri(e, y.mi, y.m)));
  return R.map((x, i) => { const y = L[i]; if (x >= 0 || kim(y)) return x; const bos = M.map((_, j) => j).filter(j => !A.has(j)), ayni = bos.find(j => !yanlisYeri({ mistakes: [M[j]] }, 0, y.m)); if (ayni != null || !gevsek) return ver(ayni ?? -1);
    const U = bos.filter(j => { const m = M[j]; return m.ders === y.m.ders && m.durum === y.m.durum && (m.grup || m.konu || "") === (y.m.grup || y.m.konu || "") && uy(m.soruNo, y.m.soruNo) && uy(m.img, y.m.img) }); return ver(U.length === 1 ? U[0] : -1) });
}
const bosluklar = d => { const s = seri(cfg(), d.seri); return d.tur === "BRANS" && !d.id && s?.fillGaps && d.no ? eksikNolar(bransi(exams(), d.seri).map(e => ({ ...e, no: noSayi(e) })), d.seri, d.no) : [] };
/** Atlanan numara için yazılmış, içinde hiçbir şey olmayan Full kayıt: gerçek sonuç yerine geçebilir */
const yerTutar = e => !!e.full && !denemeYB(e) && !e.mistakes?.length;
/** Aynı numaralı başka kayıt; birden çoksa önce yerine geçilemeyen */
const ayniNo = d => { if (d.tur !== "BRANS" || !d.no) return null; const L = bransi(exams(), d.seri).filter(e => noSayi(e) === d.no && e.id !== d.id); return L.find(e => !yerTutar(e)) || L[0] || null };
const ayniAd = d => { const a = katla(d.ad).trim(); return exams().some(e => e.kind === d.tur && (e.date || "") === d.tarih && katla(e.name).trim() === a) };
/** Kimlik doluysa yenisini verir. Numarası ya da adı sonradan değişen kayıt eski kimliğinde kalır; yeni giriş onun üstüne yazmaz. */
/** Sayıların kısa izi. Aynı ad ve tarihle iki cihazda girilen deneme: sayılar aynıysa tek kayıt, farklıysa iki kayıt olur, biri ötekini silmez. */
const sayiIzi = e => { let h = 2166136261; for (const c of (e.scores || []).map(s => [s.ders, s.d, s.y, s.b].join()).join(";")) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36).slice(-5).padStart(5, "0") };
const bosKimlik = (tx, k) => { let y = k; while (tx.al("exams", y)) y = k + "-" + kimlik(5); return y };
const kayit = d => ({ id: "", kind: d.tur, series: d.seri, publisher: d.tur === "BRANS" ? seri(cfg(), d.seri)?.publisher || "" : d.yayin.trim(), name: d.tur === "BRANS" ? d.no + ". Deneme" : d.ad.trim(), ...(d.tur === "BRANS" ? { no: d.no } : {}), date: d.tarih, note: d.not.trim(), scores: d.S.map(({ ders, soru, d, y, b }) => ({ ders, soru, d, y, b })), mistakes: [] });

/** Bundan eski deneme olamaz: klavyeyle "26" yazılan yıl alanda 0026 olur */
const ILK_GUN = "2015-01-01";
function gecerli(d) {
  if (d.tur === "BRANS" && !d.id && !d.seri) return "Önce seri ekle.";
  if (!d.id && !d.S.length) return "Bu seride ders yok. Ayarlar'da ekle.";
  const H = d.S.find(r => (r.t || !d.id) && hata(r)); if (H) return `${H.ders}: ${hata(H)}`;
  const E = d.S.filter(r => (r.t || !d.id) && eksik(r)); if (E.length) { if (!d.id && d.S.every(bosSatir)) return "Yanlış ve boş sayılarını yaz."; return E.length < 4 ? `${ve(E.map(r => r.ders))} eksik.` : `${E.length} ders eksik.` }
  if (d.tur === "BRANS") { if (!d.no && !(d.id && !d.taban.no)) return "Deneme numarasını yaz."; const a = ayniNo(d); if (a && (d.id ? d.no !== d.taban.no : !yerTutar(a))) return `${d.no}. deneme zaten var.` }
  else if (!d.ad.trim() && !(d.id && !d.taban.ad)) return "Kısa ad yaz.";
  if (!d.tarih && !(d.id && !d.taban.tarih)) return "Tarih seç."; if (d.tarih > bugun() && d.tarih !== d.taban?.tarih) return "Tarih bugünden sonra olamaz."; if (d.tarih && d.tarih < ILK_GUN && d.tarih !== d.taban?.tarih) return d.tarih < "1000" ? `Yılı dört haneyle yaz: ${bugun().slice(0, 4)}.` : "Tarih 2015'ten eski olamaz.";
  if (!d.id && d.tur !== "BRANS" && ayniAd(d)) return "Bu ad ve tarihte bir deneme var."; return true;
}

/* ================= tuşlar ================= */
const ilkBos = d => { if (d.id) return null; const i = d.S.findIndex(eksik); return i < 0 ? null : { i, k: dolu(d.S[i].y) ? "b" : "y" } };
/** Etkin hücre s.v = {i,k,taze,en}. taze: ilk rakam eskisinin yerine geçer. en: gelinmiş en ileri satır. */
function gitHucre(s, h) { s.v = { i: h?.i ?? null, k: h?.k ?? null, taze: true, en: Math.max(s.v?.en ?? 0, h?.i ?? (s.d.id ? 0 : s.d.S.length)) } }
function ilerle(s, { acik = false } = {}) {
  const d = s.d, { i, k } = s.v, r = d.S[i]; let h;
  if (!r.soru) h = k === "y" ? { i, k: "b" } : k === "b" ? { i, k: "d" } : null;
  else if (k === "y" && !(r.h === "b" && dolu(r.d))) h = { i, k: "b" }; else if (k === "d" && r.h !== "y" && !dolu(r.y)) h = { i, k: "y" };
  if (!h && i + 1 < d.S.length) h = { i: i + 1, k: "y" }; if (!h && !eksik(r)) h = ilkBos(d);
  gitHucre(s, h); if (h) duyur(`${d.S[h.i].ders}, ${AD[h.k].toLocaleLowerCase("tr")}`); else { duyur(gecerli(d) === true ? "Sayılar tamam." : gecerli(d)); s.kunye = true; if (acik && d.tur !== "BRANS" && !d.ad) $('[data-girdi="ad"]', s.el)?.focus() }
}
function rakam(s, n, sert) {
  const v = s.v, r = s.d.S[v.i]; if (!r || !v.k) return; const x = v.taze || r[v.k] === "0" || hata(r) ? n : (r[v.k] + n).slice(0, 3); hucreYaz(r, v.k, x); v.taze = false;
  // Kalan yer: boş yazılırken yanlış düşülür. İkinci rakam sığmıyorsa geçilir.
  const yer = r.soru ? r.soru - (v.k === "b" && r.h !== "y" ? +r.y || 0 : 0) : 99; if (hata(r)) return duyur(hata(r)); if (x === "0" || +x * 10 > yer) { ilerle(s, { acik: sert }); s.oto = performance.now() }
}
function geriSil(s) { const v = s.v, r = s.d.S[v.i]; if (!r || !v.k) return; if (!dolu(r[v.k]) || r.h === v.k) return onceki(s); hucreYaz(r, v.k, v.taze ? "" : r[v.k].slice(0, -1)); v.taze = false }
function onceki(s) { const { i, k } = s.v; if (i == null) return; gitHucre(s, k === "b" ? { i, k: "y" } : i ? { i: i - 1, k: "b" } : { i, k: "y" }) }
function full(s) { const { i } = s.v, r = s.d.S[i]; if (!r?.soru) return; Object.assign(r, { y: "0", b: "0", h: "d", t: true }); turet(r); s.v.k = "b"; ilerle(s) }

/** İleri. Rakam zaten kendiliğinden geçirdiyse alışkanlıkla gelen İleri bir hücre daha atlatmaz. */
function ileri(s) { const oto = performance.now() - (s.oto || -1e4) < 600; s.oto = 0; if (oto && s.v.taze) return; ilerle(s, { acik: true }) }

/* ================= çizim ================= */
const GERISIL = ham('<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.6 5h10.4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8.600a2 2 0 0 1-1.500-.7L2.500 12l4.600-6.300A2 2 0 0 1 8.600 5ZM11 9.500l5 5M16 9.500l-5 5"/></svg>');
const TUS = [["1"], ["2"], ["3"], ["full", "Full", "Full, yanlış ve boş yok"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["ileri", "İleri", "İleri"], ["onceki", simge("geri"), "Önceki hücre"], ["0"], ["geriSil", GERISIL, "Rakamı sil"]];
function satirCiz(s, r, i) {
  const d = s.d, v = s.v, h = (r.t || !d.id) && hata(r), et = v.i === i && v.k, gecti = !et && i <= v.en, top = +r.d + +r.y + +r.b;
  const not = h || (d.id && !r.t ? eksik(r) ? "Kayıtta eksik" : top !== r.soru ? `Toplam ${top}, soru ${r.soru}` : "" : gecti && eksik(r) ? bosSatir(r) ? "Boş bırakıldı" : !dolu(r.y) ? "Yanlışı yaz" : "Boşu yaz" : "");
  return html`<li class="dg-r" data-k="r${i}" ${dn(r.ders)} ${et ? ham("data-et") : ""} ${h ? ham("data-hata") : ""}><span class="dg-d"><i class="rk"></i><span><b>${r.ders || "Ders"}</b><small class="${not ? "not" : ""}">${not || (r.soru ? r.soru + " soru" : "")}</small></span></span>${HUCRE.map(([k, ad]) => html`<input class="dg-h num${hesapli(r, k) ? " hes" : ""}" type="text" inputmode="none" autocomplete="off" data-is="hucre" data-girdi="hucre" data-i="${i}" data-hk="${k}" value="${r[k]}" placeholder="–" aria-label="${r.ders} ${ad.toLocaleLowerCase("tr")}" ${v.i === i && v.k === k ? ham("data-sec") : ""} ${h ? ham('aria-invalid="true"') : ""}>`)}<span class="dg-n num">${netli(r) ? sayi2(net(r.d, r.y)) : "–"}</span></li>`;
}
function toplamCiz(d) {
  const T = d.S.filter(netli), top = k => T.reduce((a, r) => a + +r[k], 0);
  return html`<p class="dg-top num" data-k="top"><b>${T.length ? sayi2(net(top("d"), top("y"))) : "–"}</b><span>net${T.length && T.length < d.S.length ? html`<small>${T.length} / ${d.S.length} ders</small>` : T.length ? html`<small>${top("y")} yanlış, ${top("b")} boş</small>` : ""}</span></p>`;
}
function yayinCiz(d) {
  let L = yayinlar(d.tur).slice(0, 10); if (d.yayin && !d.yeniY && !L.some(y => katla(y) === katla(d.yayin))) L = [d.yayin, ...L]; const yaz = d.yeniY || !L.length;
  return html`${L.length ? html`<div class="dg-a" data-k="yayin"><span class="dg-e" id="dg-yy">Yayın</span><div class="cips" role="group" aria-labelledby="dg-yy">${L.map(y => html`<button type="button" class="cip" data-k="y-${y}" data-is="yayin" data-v="${y}" aria-pressed="${String(!d.yeniY && katla(y) === katla(d.yayin))}"><b>${y}</b></button>`)}<button type="button" class="cip" data-k="y+" data-is="yeniYayin" aria-pressed="${String(!!d.yeniY)}">Yeni yayın</button></div></div>` : ""}${yaz ? html`<label class="et" data-k="yayin-yaz">${L.length ? "Yeni yayın" : "Yayın"}<input class="alan" type="text" data-girdi="yayinYaz" value="${d.yayin}" maxlength="80" autocomplete="off" enterkeyhint="next"></label>` : ""}`;
}
/** Yayının adından kısa ad önerisi; dokunulmadan yazılmaz */
const adOneri = d => { const y = d.yayin.trim(); if (d.id || d.ad || !y || y.length > 22) return ""; const n = exams().filter(e => e.kind === d.tur && katla(e.publisher) === katla(y)).length; return n ? `${y} ${n + 1}` : y };
const silinecek = d => new Set(yerBul(db.al("exams", d.id), d.sil).filter(i => i >= 0));
function kunyeCiz(d) {
  const tarih = html`<label class="et" data-k="tarih">Tarih<input class="alan" type="date" data-girdi="tarih" value="${d.tarih}" max="${bugun()}">${!d.tarih && d.id && db.hamTarih(d.id) ? html`<small>Yazılan: ${db.hamTarih(d.id)}</small>` : ""}</label>`, not = d.id ? html`<label class="et" data-k="not">Not<textarea class="alan" rows="2" data-girdi="not">${d.not}</textarea></label>` : "", n = d.id ? (db.al("exams", d.id)?.mistakes || []).length - silinecek(d).size : 0;
  const sorular = n || d.sil.length ? html`<ul class="gl" data-k="sorular"><li><button type="button" class="st" data-is="sorular"><span class="st-o"><b>Sorular</b></span><span class="st-s num"><b>${n}</b></span>${simge("ileri", "ok")}</button></li></ul>` : "";
  if (d.tur === "BRANS") return html`${d.no == null && d.id ? "" : sayac({ ad: "no", etiket: "Deneme no", deger: d.no })}${tarih}${not}${sorular}`;
  const o = adOneri(d); return html`${yayinCiz(d)}<div class="dg-iki" data-k="iki"><div class="dg-ad"><label class="et">Kısa ad<input class="alan" type="text" data-girdi="ad" value="${d.ad}" maxlength="80" autocomplete="off" autocapitalize="words" enterkeyhint="done"></label></div>${tarih}${o ? html`<button type="button" class="oner" data-k="oneri" data-is="adOneri" data-v="${o}">${o} yaz</button>` : ""}</div>${not}${sorular}`;
}
function seriCiz(d) {
  if (d.tur !== "BRANS" || d.id) return ""; const S = cfg().series || [];
  if (!S.length) return html`<div class="bos" data-k="seri"><p>Branş serisi yok.</p><button type="button" class="d" data-is="ayar">Ayarları aç</button></div>`;
  return html`<div class="dg-a" data-k="seri"><span class="dg-e" id="dg-ss">Seri</span><div class="cips sar" role="group" aria-labelledby="dg-ss">${S.map(s => html`<button type="button" class="cip" data-k="s-${s.id}" data-is="seri" data-v="${s.id}" ${dn(s.parts?.[0]?.ders || s.label)} aria-pressed="${String(s.id === d.seri)}"><i class="rk"></i><b>${s.label || s.id}</b></button>`)}</div></div>`;
}
function ciz(d, s) {
  if (s.vd !== d) { s.vd = d; s.v = null; gitHucre(s, ilkBos(d)); if (!d.id) s.v.en = s.v.i ?? d.S.length }
  if (d.adim === "sorular") return sorularCiz(d);
  const G = bosluklar(d), a = !d.id && ayniNo(d), yt = a && yerTutar(a), v = s.v, acik = v.k != null;
  return html`<div class="dg" data-k="dg" data-tus="${acik ? 1 : 0}" ${d.id ? ham("data-duz") : ""} ${d.tur === "BRANS" ? ham("data-br") : ""}><div class="dg-k"><div class="dg-u">${d.id || d.bekleyen ? "" : bolmeli({ is: "tur", secenekler: TURLER, secili: d.tur, etiket: "Deneme türü", sinif: "tam" })}</div><section class="dg-s" aria-label="Sayılar">${seriCiz(d)}${d.S.length ? html`<div class="dg-bas" aria-hidden="true" data-k="bas"><span></span><span>Doğru</span><span>Yanlış</span><span>Boş</span><span>Net</span></div><ul class="dg-l" data-k="l-${d.tur}-${d.seri}">${d.S.map((r, i) => satirCiz(s, r, i))}</ul>` : ""}
    ${G.length ? html`<label class="dg-bos" data-k="bosluk"><span>Aradaki ${nolar(G)} Full sayılsın</span><input type="checkbox" class="anahtar" role="switch" data-is="doldur" ${d.doldur ? ham("checked") : ""}></label>` : ""}${yt ? html`<p class="dg-not" data-k="full">${d.no}. deneme Full sayılmıştı. Bu sonuç yerine geçer.</p>` : ""}</section><section class="dg-t" aria-label="Deneme bilgisi">${d.S.length || d.id ? kunyeCiz(d) : ""}</section></div>
    ${d.S.length ? html`<div class="dg-p" data-k="pad">${toplamCiz(d)}<div class="dg-tus" role="group" aria-label="Sayı tuşları">${TUS.map(([t, y, et]) => html`<button type="button" class="t-${t}" data-is="${/\d/.test(t) ? "rakam" : t}" data-v="${t}" ${et ? html`aria-label="${et}"` : ""} ${acik ? "" : ham('aria-disabled="true"')}>${y || t}</button>`)}</div></div>` : ""}</div>`;
}
function sorularCiz(d) {
  const M = db.al("exams", d.id)?.mistakes || [], X = silinecek(d);
  return html`<div class="dg-q" data-k="q"><ul class="gl">${M.map((m, i) => { const s = X.has(i), alt = [m.ders, m.durum === "Yanlış" ? "Yanlış" : "Boş", m.soruNo ? m.soruNo + ". soru" : "", (m.testler || []).length ? m.testler.length + " test" : "", m.defter ? "Defterde" : ""].filter(Boolean).join(", "); return html`<li data-k="m${i}"><div class="st${s ? " sili" : ""}" ${dn(m.ders)}><i class="rk"></i><span class="st-o"><b>${konuAdi(m)}</b><small>${s ? "Kaydedince silinir" : alt}</small></span><button type="button" class="d ${s ? "sade" : "sil"}" data-is="soruSil" data-i="${i}" aria-label="${konuAdi(m)} ${s ? "kalsın" : "sil"}">${s ? "Kalsın" : "Sil"}</button></div></li>` })}</ul></div>`;
}

/* ================= bağlama: klavye, odak, kaydırma ================= */
/** Yazmayı bitirir: odak sayfanın dışına düşerse donanım klavyesi susar, o yüzden başlığa gider */
const odakBirak = el => $(".sy-ust h2", el)?.focus({ preventScroll: true });
const metinMi = t => t.matches?.("textarea,select,input:not(.dg-h):not([type=checkbox])");
function bagla(el, s) {
  // Tuşa basmak odağı hücreden almaz
  el.addEventListener("pointerdown", e => { if (e.target.closest(".dg-tus")) e.preventDefault() });
  el.addEventListener("focusin", e => { const t = e.target; if (t.matches(".dg-h")) { const i = +t.dataset.i, k = t.dataset.hk; if (s.v.i !== i || s.v.k !== k) { gitHucre(s, { i, k }); s.ciz() } } else if (metinMi(t) && s.v?.k) { s.v.i = s.v.k = null; s.ciz() } });
  el.addEventListener("beforeinput", e => { if (!e.target.matches?.(".dg-h")) return; e.preventDefault(); if (/^delete/.test(e.inputType)) geriSil(s); else for (const c of (e.data || e.dataTransfer?.getData("text") || "").replace(/\D/g, "").slice(0, 3)) rakam(s, c); s.ciz() });
  el.addEventListener("keydown", e => {
    if (acikSayfa() !== s) return; const t = e.target, m = e.metaKey || e.ctrlKey;
    if (m && e.key === "Enter") { e.preventDefault(); $('[data-is="_kaydet"]', el)?.click(); return } if (m || e.altKey) return;
    if (metinMi(t)) { if (e.key === "Enter" && t.nodeName === "INPUT") { e.preventDefault(); odakBirak(el) } return } if (!s.v?.k || (/^(Enter| )$/.test(e.key) && t.nodeName === "BUTTON")) return;
    const { i, k } = s.v, K = ["d", "y", "b"], c = K.indexOf(k), n = s.d.S.length; let is = null;
    if (/^\d$/.test(e.key)) is = () => rakam(s, e.key, true); else if (e.key === "Backspace" || e.key === "Delete") is = () => geriSil(s); else if (e.key === "Enter") is = () => ileri(s); else if (e.key.toLowerCase() === "f") is = () => full(s);
    else if (e.key === "ArrowDown") is = () => gitHucre(s, { i: Math.min(n - 1, i + 1), k }); else if (e.key === "ArrowUp") is = () => gitHucre(s, { i: Math.max(0, i - 1), k }); else if (e.key === "ArrowRight") is = () => gitHucre(s, { i, k: K[Math.min(2, c + 1)] }); else if (e.key === "ArrowLeft") is = () => gitHucre(s, { i, k: K[Math.max(0, c - 1)] });
    if (is) { e.preventDefault(); is(); s.ciz() }
  });
}
/** Etkin satırı kaydırma alanının içine getirir. Boy değişince de çağrılır: açılış, döndürme, alt satırın uzaması. */
function gorunsun(el) {
  const li = $(".dg-h[data-sec]", el)?.closest("li"), k = li && [li.closest(".dg-s"), li.closest(".dg-k")].find(x => x && /auto|scroll/.test(getComputedStyle(x).overflowY)); if (!k) return;
  const a = k.getBoundingClientRect(), b = li.getBoundingClientRect(), bas = $(".dg-bas", el)?.offsetHeight || 0, ust = b.top - a.top - bas - 8, alt = b.bottom - a.bottom + 8; if (ust < 0) k.scrollTop += ust; else if (alt > 0) k.scrollTop += Math.min(alt, ust);
}
function sonra(el, s) {
  if (s.gor) { s.gor = false; $(".dg-iki", el)?.scrollIntoView({ block: "nearest" }) }
  if (!s.bagli) { s.bagli = true; bagla(el, s); s.ro = new ResizeObserver(() => gorunsun(el)) } const v = s.v; if (!v || s.d.adim) return;
  const kap = $(".dg-k", el); if (s.kap !== kap) { s.kap = kap; s.ro.disconnect(); s.ro.observe(kap); s.ro.observe($(".dg-s", el)) }
  for (const x of $$(".dg-h", el)) { const y = s.d.S[x.dataset.i]?.[x.dataset.hk] ?? ""; if (x.value !== y) x.value = y }
  const iz = v.i + "|" + v.k; if (s.iz === iz && !s.kunye) return; s.iz = iz; const a = $(".dg-h[data-sec]", el), od = document.activeElement;
  if (od?.matches?.(".dg-h") && od !== a) a ? a.focus({ preventScroll: true }) : odakBirak(el);
  if (a) gorunsun(el); else if (s.kunye) $(".dg-t", el)?.scrollIntoView({ block: "nearest" }); s.kunye = false;
}

/* ================= kayıt ================= */
let sonKayit = null; const denemeAdi = e => `${e.kind === "BRANS" ? seri(cfg(), e.series)?.label || "Branş" : e.kind} ${kisaAdi(e)}`.trim();
function yeniKaydet(d, s) {
  const e = denemeKaydi(kayit(d)), S = seri(cfg(), d.seri), G = d.doldur ? bosluklar(d) : [], yazilan = [], fullIds = [], b = d.bekleyen, eski = ayniNo(d), taslak = structuredClone(d), taslakAdi = "taslak-" + s.def.ad; let konu = null;
  const g = db.toplu(`${denemeAdi(e)} kaydedildi`, tx => {
    if (eski && yerTutar(eski)) { const { full, ...x } = tx.al("exams", eski.id) || {}; e.id = eski.id; tx.yaz("exams", e.id, { ...x, ...e, note: e.note || x.note || "" }) } else { e.id = bosKimlik(tx, e.id + "-" + sayiIzi(e)); tx.yaz("exams", e.id, e) }
    for (const n of G) { const f = fullDeneme(S, n), id = bosKimlik(tx, f.id); tx.yaz("exams", id, { ...f, id, publisher: f.publisher || "" }); yazilan.push(n); fullIds.push(id) }
    if (b) tx.guncelle("meta", "config", c => { const i = (c.pending || []).findIndex(p => p.text === b.text && p.added === b.added); if (i >= 0) c.pending.splice(i, 1); return c });
  });
  yerel.koy(IKIZ, [e.id, ...fullIds, ...yerel.al(IKIZ, [])].slice(0, 20));
  // Kayıt nereden geri alınırsa alınsın (bildirim, ⌘Z, "…") yazılanlar gitmez: taslağa döner, form dolu açılır
  const birak = db.dinle("*", () => {
    if (db.gecmis().some(x => x.id === g)) return; birak(); if (db.al("exams", e.id) || db.durum().hal !== "hazir") return;
    setTimeout(() => {
      konu?.kapat(); if (yerel.al(taslakAdi)) return; yerel.koy(taslakAdi, taslak); if (acikSayfa()) return;
      const i = b ? (cfg().pending || []).findIndex(p => p.text === b.text && p.added === b.added) : -1; denemeGir(i >= 0 ? { pending: i } : { tur: d.tur });
    });
  });
  const yol = adres("denemeler", YOL[e.kind], e.id), once = location.hash, geri = () => { if (!db.geriAl(g)) return false; if (location.hash === yol) git(once, { yerine: true }) };
  s.sonuc = () => { const sirada = s.def.sirada; git(yol); const m = `${denemeAdi(e)} kaydedildi. ${sayi2(denemeNet(e))} net.${yazilan.length ? ` ${nolar(yazilan)} Full sayıldı.` : ""}`; if (denemeYB(e)) setTimeout(() => { if (!acikSayfa() && db.al("exams", e.id)) konu = konuGir({ id: e.id, sirada, geri }); bildir(sonKayit = m, { geri }) }, 240); else { const eylem = sirada?.(); bildir(sonKayit = eylem ? m.replace(denemeAdi(e) + " kaydedildi", "Kaydedildi") : m, { geri, eylem }) } };
}
/* Aynı deneme öteki cihazda da girildiyse: ikisi de durur ve haber verilir. Biri atlanan numara için yazılmış Full ise gerçek sonuç kalır. */
const IKIZ = "yeni-kayitlar", ayniDeneme = (a, b) => a.kind === b.kind && a.id !== b.id && (a.kind === "BRANS" ? a.series === b.series && !!noSayi(a) && noSayi(a) === noSayi(b) : (a.date || "") === (b.date || "") && katla(a.name).trim() === katla(b.name).trim());
function ikizBak() {
  if (document.hidden || db.durum().hal !== "hazir") return; const L = yerel.al(IKIZ, []); if (!L.length) return;
  for (const id of L) {
    const e = db.al("exams", id), o = e && exams().find(x => ayniDeneme(e, x)); if (!o) continue; yerel.koy(IKIZ, L.filter(x => x !== id && x !== o.id));
    const yt = [e, o].filter(yerTutar); if (yt.length) return void bildir(`${denemeAdi(e)} Full sayılmıştı. Yazılan sonuç kaldı.`, { geri: db.sil("exams", yt[0].id, { etiket: `${denemeAdi(e)} Full kaydı silindi` }) });
    return void bildir(`${denemeAdi(e)} iki cihazda girilmiş. İkisi de duruyor.`, acikSayfa() ? {} : { eylem: ["Ötekini aç", () => git(adres("denemeler", YOL[o.kind], o.id))] });
  }
}
db.dinle("exams", ikizBak); document.addEventListener("visibilitychange", ikizBak); ikizBak();
/** Formdaki değişiklikleri kaydın son haline işler; dokunulmayan her alan olduğu gibi kalır. iz.not: not iki cihazda değişmişti, ikisi de kaldı */
function duzenle(e, d, iz = {}) {
  const b = d.taban, sayi = x => +x || 0, B0 = d.b0 ? JSON.parse(d.b0).S : [];
  if (d.tur === "BRANS") { if (d.no !== b.no) { e.no = d.no; e.name = d.no + ". Deneme" } } else { if (d.ad !== b.ad) e.name = d.ad.trim(); if (d.yayin !== b.yayin) e.publisher = d.yayin.trim() }
  if (d.tarih !== b.tarih) e.date = d.tarih; if (d.not !== b.not) { const n = d.not.trim(), y = metinBirlestir(b.not, n, e.note, "note"); iz.not = n !== b.not && y !== n; e.note = y } e.scores ||= []; let deg = false;
  d.S.forEach((r, i) => { if (!r.t || HUCRE.every(([k]) => B0[i]?.[k] === r[k])) return; const x = e.scores[i]?.ders === r.ders ? e.scores[i] : e.scores.find(z => z.ders === r.ders); if (!x) return; Object.assign(x, { d: sayi(r.d), y: sayi(r.y), b: sayi(r.b) }); delete x.kayitNet; deg = true });
  if (deg && e.full && denemeYB(e)) delete e.full; if (d.sil.length) { const X = new Set(yerBul(e, d.sil)); e.mistakes = (e.mistakes || []).filter((_, i) => !X.has(i)) } return e;
}
/** asil: kaydın bilinen son hali. Kayıt silinmişse ve öğrenci isterse onunla geri yazılır. */
function duzenKaydet(d, s, asil) {
  const yok = !db.al("exams", d.id); if (!yok && !degisti(d)) return; const et = { etiket: yok ? "Deneme yeniden kaydedildi" : "Deneme düzenlendi" };
  const iz = {}, g = yok ? db.yaz("exams", d.id, duzenle(structuredClone(asil), d, iz), et) : db.guncelle("exams", d.id, e => duzenle(e, d, iz), et);
  if (g || iz.not) s.sonuc = () => { const e = db.al("exams", d.id), n = e && !e.ignoreMissCheck && d.S.some(r => r.t) ? yuvalar(e).length : 0; bildir((yok ? "Yeniden kaydedildi" : "Kaydedildi") + (iz.not ? ". Yazı iki cihazda değişmiş. İkisi de duruyor." : ""), { geri: g, ...(n ? { eylem: ["Konuları yaz", () => konuGir({ id: d.id })] } : {}) }) };
}

const isler = {
  hucre: (el, e, s) => { gitHucre(s, { i: +el.dataset.i, k: el.dataset.hk }) },
  rakam: (el, e, s) => rakam(s, el.dataset.v), ileri: (el, e, s) => { if (s.v.k) ileri(s) }, onceki: (el, e, s) => onceki(s), geriSil: (el, e, s) => geriSil(s), full: (el, e, s) => full(s),
  // Her türün taslağı ayrı durur: geçiş yazılanı silmez
  tur: (el, e, s) => { const v = el.dataset.v; if (v === s.d.tur) return; yerel.koy("taslak-" + s.def.ad, degisti(s.d) ? s.d : null); s.def.ad = "deneme-" + v; s.def.durum = yeniForm(v); const t = yerel.al("taslak-" + s.def.ad); s.d = t || structuredClone(s.def.durum); if (t) taslakDe(s) },
  seri: (el, e, s) => { const d = s.d, v = el.dataset.v; if (v === d.seri) return; d.oteki[d.seri] = { S: d.S, no: d.no }; const o = d.oteki[v]; delete d.oteki[v]; d.seri = v; d.S = o?.S || satirlar("BRANS", seri(cfg(), v)); d.no = o?.no ?? sonrakiNo(v); s.v = null; gitHucre(s, ilkBos(d)); s.v.en = s.v.i ?? d.S.length },
  doldur: (el, e, s) => { s.d.doldur = el.checked }, yayin: (el, e, s) => { const v = el.dataset.v; s.d.yayin = !s.d.yeniY && katla(s.d.yayin) === katla(v) ? "" : v; s.d.yeniY = false; s.gor = true },
  yeniYayin: (el, e, s) => { s.d.yeniY = !s.d.yeniY; s.d.yayin = ""; if (s.d.yeniY) { s.ciz(); $('[data-girdi="yayinYaz"]', s.el)?.focus() } }, adOneri: (el, e, s) => { s.d.ad = el.dataset.v },
  eksi: (el, e, s) => { s.d.no = Math.max(1, (s.d.no || 2) - 1) }, artir: (el, e, s) => { s.d.no = Math.min(999, (s.d.no || 0) + 1) },
  ayar: (el, e, s) => { s.kapat(); git("#/ayarlar") }, sorular: (el, e, s) => { s.d.adim = "sorular"; $(".sy-ic", s.el).scrollTop = 0 },
  soruSil: (el, e, s) => { const mi = +el.dataset.i, m = db.al("exams", s.d.id)?.mistakes?.[mi], v = yerBul(db.al("exams", s.d.id), s.d.sil).indexOf(mi); if (v >= 0) s.d.sil.splice(v, 1); else if (m) s.d.sil.push({ mi, m: { id: m.id, ders: m.ders, grup: m.grup, konu: m.konu, durum: m.durum, soruNo: m.soruNo, img: m.img } }) },
};
const girdi = {
  hucre: (v, el, e, s) => { const r = s.d.S[+el.dataset.i], x = v.replace(/\D/g, "").slice(0, 3); if (r && x !== r[el.dataset.hk]) hucreYaz(r, el.dataset.hk, x) },
  ad: (v, el, e, s) => { s.d.ad = v }, yayinYaz: (v, el, e, s) => { s.d.yayin = v }, tarih: (v, el, e, s) => { s.d.tarih = v }, not: (v, el, e, s) => { s.d.not = v }, sayi: (v, el, e, s) => { s.d.no = +v.replace(/\D/g, "") || null },
};
const taslakDe = s => bildir("Taslak geri geldi", { eylem: ["Baştan başla", () => { s.d = structuredClone(s.def.durum); s.ciz() }] });

/** el.dataset de gelebilir: değerler metindir */
export function denemeGir({ tur, id, seri: seriId, pending, sirada } = {}) {
  let durum, ad, asil = null, birak = null; const P = pending !== undefined && pending !== "" ? (cfg().pending || [])[+pending] : null;
  if (id) { const e = db.al("exams", id); if (!e) return bildir("Bu deneme artık yok."); asil = e; durum = duzenFormu(e); ad = "deneme-d-" + id }
  else if (P) { const b = bekleyenOku(P); durum = yeniForm(b.tur, { seriId: b.seriId, bekleyen: b }); ad = "deneme-b-" + katla(P.text).replace(/[^a-z0-9]+/g, "-") }
  else { tur = SABLON[tur] || tur === "BRANS" ? tur : "TYT"; durum = yeniForm(tur, { seriId }); ad = "deneme-" + tur }
  if (!id && $(".bil span")?.textContent === sonKayit) bildirimKapat(); // önceki kaydın "Geri al"ı yeni formun altında durmaz; "…" menüsünde kalır
  const s = sayfaAc({
    ad, sirada, boy: "buyuk", durum, ciz, sonra, gecerli, dolu: degisti, isler: { ...isler }, girdi, baslik: d => d.adim ? "Sorular" : d.id ? (d.tur === "BRANS" ? "Branşı düzenle" : "Denemeyi düzenle") : d.tur === "BRANS" ? "Branş gir" : "Deneme gir",
    geri: d => !!d.adim, geriGit: d => { d.adim = "" }, kapandi() { birak?.(); s.ro?.disconnect(); s.sonuc?.() },
    kaydet: d => { if (d.id && !db.al("exams", d.id)) { silinmis(); return false } return yazdir(d) },
  });
  const yazdir = d => { try { d.id ? duzenKaydet(d, s, asil) : yeniKaydet(d, s) } catch (e) { console.error(e); bildir("Kaydedilemedi. Tekrar dene."); return false } };
  // Düzenlenen deneme başka cihazda silindiyse sayfa kapanmaz, yazılanlar durur
  const silinmis = () => bildir("Bu deneme silinmiş.", { eylem: ["Yeniden kaydet", () => { if (s.acik && gecerli(s.d) === true && yazdir(s.d) !== false) s.kapat() }] });
  // Odaktaki alanı yeniden çizim değiştirmez. Öğrenci dokunmadıysa öteki cihazın yazısı orada da görünür, yoksa eskisinin üstüne yazardı
  const odaktaki = () => { const a = document.activeElement, v = s.el.contains(a) && { ad: s.d.ad, yayinYaz: s.d.yayin, not: s.d.not }[a.dataset.girdi]; if (typeof v !== "string" || a.value === v) return; const son = a.selectionStart === a.value.length, i = son ? v.length : Math.min(a.selectionStart, v.length); a.value = v; a.setSelectionRange(i, i) };
  if (id) birak = db.dinle("exams/" + id, e => { if (!s.acik || db.durum().hal !== "hazir") return; if (e) { const n = formTazele(s.d, e), k = asil.mistakes.length - e.mistakes.length; asil = e; s.def.durum = duzenFormu(e); if (s.v?.i >= s.d.S.length) gitHucre(s, null); if (n > Math.max(0, k)) bildir("Sileceğin soru öteki cihazda değişmiş.") } else silinmis(); s.ciz(); odaktaki() });
  if (id && s.taslakti) { formTazele(s.d, asil); s.ciz() } return s;
}

/* ================= konular: kaçan her soruya bir konu ================= */
/** Konusu yazılmamış sorular, ders sırasıyla: [{ders,durum,n,mid | mi,m}] */
/** Boş yuvanın kimliği yerinden türer: iki cihaz aynı yuvayı doldurursa tek kayıt olur */
export function yuvaKimligi(ders, durum, n, dolu) { const k = `m-${katla(ders).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "ders"}-${durum === "Yanlış" ? "y" : "b"}-${n}`; let y = k, i = 2; while (dolu.has(y)) y = `${k}-${i++}`; dolu.add(y); return y }
function yuvalar(e) {
  const M = e.mistakes || [], L = [], dr = m => m.durum === "Yanlış" || !m.durum ? "Yanlış" : "Boş", ad = m => +m.adet || 1, D = new Set((e.scores || []).map(s => s.ders)), dolu = new Set(M.map(m => m.id).filter(Boolean));
  // Skor satırı olmayan dersin yanlışı ("Problem") en yakın derse sayılır
  const ev = m => D.has(m.ders) ? m.ders : D.has("Matematik") && /problem|geometri/i.test(m.ders || "") ? "Matematik" : D.size === 1 ? [...D][0] : null;
  for (const s of e.scores || []) {
    const B = M.map((m, i) => ({ m, i })).filter(x => ev(x.m) === s.ders), say = t => B.filter(x => dr(x.m) === t).reduce((a, x) => a + ad(x.m), 0), y = +s.y || 0, b = +s.b || 0; let kalan = Math.max(0, y + b - say("Yanlış") - say("Boş"));
    for (const [t, n] of [["Yanlış", y], ["Boş", b]]) { let sira = say(t); B.filter(x => dr(x.m) === t && !x.m.grup && !x.m.konu).forEach(x => L.push({ ders: s.ders, durum: t, n: ++sira, mi: x.i, m: x.m })); for (let i = Math.max(0, Math.min(kalan, n - say(t))); i > 0; i--) { ++sira; L.push({ ders: s.ders, durum: t, n: sira, mid: yuvaKimligi(s.ders, t, sira, dolu) }); kalan-- } }
  }
  const S = {}; L.forEach(x => { const k = x.ders + x.durum; S[k] = (S[k] || 0) + 1; x.n = S[k] }); return L;
}
const konulu = m => m && (m.grup || m.konu) ? m : null;
const dersKonulari = sakla((E, c, kapsam) => new Map(konuHaritasi(E, c, kapsam).map(([ders, L]) => [ders, L.map(g => g.grup).filter(Boolean)])));
const ILK = 14; let sonDok = { v: "", t: 0 };
function konulariBul(e, y, q) { const T = dersKonulari(exams(), cfg(), e.kind === "AYT" ? "AYT" : "TYT").get(y.ders) || [], k = katla(q).trim(); return { T, L: k ? T.filter(t => katla(t).includes(k)).sort((a, b) => katla(b).startsWith(k) - katla(a).startsWith(k)) : T, ayni: k ? T.find(t => katla(t) === k) : null } }

export function konuGir({ id, sirada, geri } = {}) {
  const e0 = db.al("exams", id); if (!e0) return bildir("Bu deneme artık yok."); const L0 = yuvalar(e0); if (!L0.length) return bildir("Bu denemede konusu eksik soru yok.");
  let birak = null, bitti = null, asil = e0, noT = null; const E = () => db.al("exams", id), yazili = (e0.mistakes || []).reduce((a, m) => a + (m.grup || m.konu ? +m.adet || 1 : 0), 0); // bu açılıştan önce yazılanlar sayaçta kalır
  /** Her yuvanın kayıttaki sorusu, yoksa null */
  const kayitlar = (d, e = E()) => yerBul(e, d.L, true).map(i => i < 0 ? null : e.mistakes[i]);
  /** Yuvalar yeni hallerini bekler: sıra ve soru birlikte tazelenir */
  const tazele = (d, R, e = E()) => d.L.forEach((y, i) => { if (y.mid || !(R[i] >= 0) || !e?.mistakes[R[i]]) return; y.mi = R[i]; y.m = e.mistakes[R[i]] });
  /** Sorusu artık olmayan yuvalar: soru öteki cihazda silindi ya da o dersin bütün yanlışları orada yazıldı */
  const giden = (d, e, K) => {
    const yer = {}, G = new Set(); yuvalar(e).forEach(x => { if (x.mid) yer[x.ders + x.durum] = (yer[x.ders + x.durum] || 0) + 1 });
    // Yer azaldıysa ekrandaki yuva en son düşer
    for (const i of [d.i, ...d.L.keys()].filter((i, j) => !j || i !== d.i)) { const y = d.L[i], k = y.ders + y.durum; if (K[i] || y.ekle) continue; if (y.mid && yer[k] > 0) yer[k]--; else G.add(i) } return G;
  };
  const yaziliVar = (d, y) => y.no !== undefined || !!y.img || !!d.q.trim();
  /** Sorunun kendisini bulup yazar. Soru silinmişse hiçbir şey yazmaz, yazılanlar yuvada durur. → {g} | null */
  const isle = (d, y, f, etiket) => {
    const n = d.L.indexOf(y); let yer = -1;
    const g = db.guncelle("exams", id, e => {
      yer = yerBul(e, d.L, true)[n];
      if (yer < 0) { if (!y.mid || !(y.ekle || yuvalar(e).some(x => x.mid && x.ders === y.ders && x.durum === y.durum))) return e; e = yanlisEkle(e, { ...y.m, ders: y.ders, grup: "", konu: "", durum: y.durum, id: y.mid }); yer = e.mistakes.length - 1 }
      const m = e.mistakes[yer]; if (y.no !== undefined) { if (y.no) m.soruNo = +y.no; else delete m.soruNo } if (y.img) m.img = y.img; f?.(m);
      if (m.id === y.mid && !["grup", "konu", "soruNo", "img", "hk", "not", "defter"].some(k => m[k]) && !m.testler?.length) e.mistakes.splice(yer, 1); return e; // açılıp boş kalan satır kayda girmez
    }, { etiket });
    if (yer < 0) return null; if (y.img) y.ek = y.img; delete y.no; delete y.img; delete y.ekle; if (!y.mid) { y.mi = yer; y.m = E().mistakes[yer] } if (g) { d.yazdi = true; if ($(".bil", s.el)) bildirimKapat() } return { g }; // ilk yazmadan sonra kaydın "Geri al"ı geçmez
  };
  const yokDe = () => bildir(E() ? "Yazılmadı. Bu soru listede artık yok." : "Bu deneme silinmiş.");
  /** Yazılan soru numaraları kayda geçer: uygulama kapansa da kaybolmaz */
  const noYaz = () => { clearTimeout(noT); noT = null; for (const y of s?.d.L || []) if (y.no !== undefined && E()) isle(s.d, y, null, "Soru no yazıldı") };
  const gizlen = () => { if (document.hidden) noYaz() };
  const yaz = (s, grup) => {
    const d = s.d, y = d.L[d.i], r = isle(d, y, m => { m.grup = m.konu = grup }, "Konu yazıldı"); if (!r) return yokDe();
    if (r.g) d.g.push(r.g); d.q = ""; d.hepsi = false; const a = $('[data-girdi="ara"]', s.el); if (a) { a.value = ""; if (!s.klavye) a.blur() }
    const n = sonrakiYuva(d); if (n < 0) { bitti = { n: d.L.length, g: r.g }; s.kapat() } else { d.i = n; const z = d.L[n]; duyur(`${z.ders}, ${z.n}. ${z.durum.toLocaleLowerCase("tr")}`); $(".kg-c", s.el)?.scrollTo?.(0, 0) }
  };
  const sonrakiYuva = d => { const e = E(), n = d.L.length; if (!e) return -1; const K = kayitlar(d, e), G = giden(d, e, K); for (let j = 1; j <= n; j++) { const i = (d.i + j) % n; if (!konulu(K[i]) && !G.has(i)) return i } return -1 };
  const s = sayfaAc({
    ad: "", taslak: false, boy: "buyuk", baslik: "Konular", durum: { i: 0, q: "", hepsi: false, g: [], L: L0 }, dolu: () => false, kaydetAdi: "Sonra", kaydet() { },
    ciz(d, s) {
      const e = E(); if (!e) return html`<div class="kg yok" data-k="yok"><div class="kg-c"><p>Bu deneme silinmiş.</p><button type="button" class="d" data-is="yeniden">Yeniden kaydet</button></div></div>`;
      const K = kayitlar(d, e), G = giden(d, e, K), y = d.L[d.i], m = K[d.i], v = konulu(m), gitti = G.has(d.i), n = K.filter(konulu).length, { T, L, ayni } = konulariBul(e, y, d.q), k = d.q.trim(), C = k || d.hepsi ? L : L.slice(0, ILK), Y = d.L.map((x, i) => [x, i]).filter(([, i]) => !G.has(i) || i === d.i), dersler = [...new Set(Y.map(([x]) => x.ders))], kucuk = y.img || (!v && m?.img && m.img === y.ek ? m.img : ""), buyuk = m?.img && !kucuk ? m.img : "";
      return html`<div class="kg" data-k="kg"><nav class="kg-l" aria-label="Sorular">${dersler.map(ders => { const D = Y.filter(([x]) => x.ders === ders); return html`<section data-k="${ders}" ${dn(ders)}><h3>${ders}</h3><ol>${D.map(([x, i], j) => { const z = K[i], w = konulu(z); return html`${x.durum !== D[j - 1]?.[0].durum ? html`<li class="kg-e" data-k="e${i}" aria-hidden="true">${x.durum}</li>` : ""}<li data-k="${i}"><button type="button" class="kg-s${w ? " var" : ""}" data-is="yuva" data-i="${i}" ${i === d.i ? ham('aria-current="true"') : ""} aria-label="${ders}, ${x.n}. ${x.durum.toLocaleLowerCase("tr")}, ${G.has(i) ? "listede yok" : w ? konuAdi(w) : "konu yok"}"><i>${x.n}</i><span><b>${x.durum}</b><small>${G.has(i) ? "Listede yok" : w ? konuAdi(w) : z?.soruNo ? `${z.soruNo}. soru, konu yok` : "Konu yok"}</small></span></button></li>` })}</ol></section>` })}</nav>
        <div class="kg-c" data-k="c"><header ${dn(y.ders)}><i class="rk"></i><div><h3 class="t2">${y.ders}</h3><p class="i2 num">${y.n}. ${y.durum.toLocaleLowerCase("tr")}, ${v ? konuAdi(v) : `${yazili + n} / ${yazili + d.L.length - G.size} yazıldı`}</p></div><button type="button" class="yuv dolu" data-is="geriAl" aria-label="Son konuyu geri al" ${d.g.length ? "" : ham("hidden")}>${simge("gerial")}</button>${d.L.length > 1 ? html`<button type="button" class="d" data-is="atla">Atla</button>` : ""}</header>
          ${gitti ? html`<div class="kg-yok" data-k="gitti"><p>Bu soru listede artık yok.</p><button type="button" class="d" data-is="yenidenEkle">Yeniden ekle</button></div>` : ""}
          <div class="kg-ek" data-k="ek"><label class="kg-no"><span class="gizli">Soru no</span><input class="alan num" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-girdi="no" value="${y.no ?? m?.soruNo ?? y.m?.soruNo ?? ""}" placeholder="Soru no" ${v ? ham("disabled") : ""} enterkeyhint="done"></label>${kucuk ? html`<span class="kg-f" data-k="f-${kucuk}"><img data-foto="${kucuk}" alt="Eklenen fotoğraf"><button type="button" class="yuv" data-is="fotoSil" aria-label="Fotoğrafı kaldır">${simge("kapat")}</button></span>` : v || buyuk ? "" : html`<label class="d kg-fe" data-k="fe">${simge("foto")}<span>${d.bekle === d.i ? "Ekleniyor" : "Fotoğraf"}</span><input type="file" accept="image/*" data-girdi="foto" aria-label="Fotoğraf ekle"></label>`}</div>
          ${buyuk ? html`<img class="kg-b" data-k="b-${buyuk}" data-foto="${buyuk}" alt="Soru fotoğrafı">` : ""}
          <input class="alan ara" data-k="ara" type="search" data-girdi="ara" value="${d.q}" placeholder="Konu ara ya da yaz" aria-label="Konu ara ya da yaz" autocomplete="off" enterkeyhint="done">
          <div class="cips sar" data-k="cips" role="group" aria-label="${y.ders} konuları">${C.map(t => html`<button type="button" class="cip" data-k="k-${t}" data-is="konu" data-v="${t}" ${v && (v.grup || v.konu) === t ? ham('aria-pressed="true"') : ""}>${t}</button>`)}${k && !ayni ? html`<button type="button" class="oner" data-k="yeni" data-is="konu" data-v="${k}">${k} ekle</button>` : ""}${!k && !d.hepsi && T.length > ILK ? html`<button type="button" class="d sade" data-k="hepsi" data-is="hepsi">Tümü (${T.length})</button>` : ""}</div>${!T.length && !k ? html`<p class="i2" data-k="yok">Bu derste kayıtlı konu yok. Adını yaz.</p>` : ""}</div></div>`;
    },
    isler: {
      yuva: (el, e, s) => { noYaz(); s.d.i = +el.dataset.i; s.d.q = ""; s.d.hepsi = false }, atla: (el, e, s) => { noYaz(); const n = sonrakiYuva(s.d); s.d.i = n < 0 ? (s.d.i + 1) % s.d.L.length : n; s.d.q = ""; s.d.hepsi = false }, hepsi: (el, e, s) => { s.d.hepsi = true },
      // Çift dokunuş sıradaki soruya aynı konuyu yazmasın
      konu: (el, e, s) => { const t = performance.now(), v = el.dataset.v; if (sonDok.v === v && t - sonDok.t < 350) return; sonDok = { v, t }; yaz(s, v) },
      geriAl: (el, e, s) => { noYaz(); const d = s.d, g = d.g.pop(), R = yerBul(E(), d.L, true), once = kayitlar(d).map(konulu); if (!g || !db.geriAl(g)) return void bildir("Geri alınamadı. Kayıt sonradan değişmiş."); if (!E()) return; tazele(d, R); const K = kayitlar(d), i = K.findIndex((m, i) => once[i] && !konulu(m)); if (i >= 0) d.i = i },
      fotoSil: (el, e, s) => { const d = s.d, y = d.L[d.i]; if (y.img) { db.foto.vazgec(y.img); delete y.img; return } const r = isle(d, y, m => { delete m.img }, "Fotoğraf kaldırıldı"); if (r) bildir("Fotoğraf kaldırıldı", { geri: r.g }); else yokDe() },
      yenidenEkle: (el, e, s) => { const d = s.d, y = d.L[d.i]; if (!y.mid) { y.no ??= y.m?.soruNo ? String(y.m.soruNo) : undefined; y.img ||= y.m?.img; y.mid = "m" + kimlik(9) } y.ekle = true; if (y.no !== undefined || y.img) isle(d, y, null, "Soru yeniden eklendi") },
      yeniden: () => { const g = db.yaz("exams", id, structuredClone(asil), { etiket: "Deneme yeniden kaydedildi" }); noYaz(); bildir("Deneme yeniden kaydedildi", { geri: g }) },
    },
    girdi: {
      ara: (v, el, e, s) => { s.d.q = v }, no: (v, el, e, s) => { s.d.L[s.d.i].no = v.replace(/\D/g, "").replace(/^0+/, ""); clearTimeout(noT); noT = setTimeout(noYaz, 700) },
      foto: async (v, el, e, s) => {
        const f = el.files?.[0], d = s.d, i = d.i, y = d.L[i]; el.value = ""; if (!f) return; d.bekle = i; s.ciz();
        try { const b = await db.foto.ekle(f); if (y.img || kayitlar(d)[i]?.img) db.foto.vazgec(b); else { y.img = b; const r = isle(d, y, null, "Fotoğraf eklendi"); if (!s.acik) { if (r) bildir("Fotoğraf eklendi", { geri: r.g }); else { db.foto.vazgec(b); bildir("Fotoğraf eklenmedi. Soru silinmiş.") } } else if (!r) yokDe() } } catch (x) { console.warn(x); bildir("Fotoğraf eklenmedi. Tekrar dene.") }
        if (d.bekle === i) d.bekle = null; s.ciz();
      },
    },
    sonra(el, s) {
      if (!s.bagli) {
        s.bagli = true; el.addEventListener("focusout", e => { if (e.target.dataset?.girdi === "no") noYaz() });
        el.addEventListener("keydown", e => { if (e.key !== "Enter" || e.target.nodeName !== "INPUT" || e.isComposing) return; e.preventDefault(); if (e.target.type !== "search") return odakBirak(el); const d = s.d, k = d.q.trim(); if (!k) return odakBirak(el); const { L, ayni } = konulariBul(E(), d.L[d.i], k); s.klavye = true; yaz(s, ayni || L[0] || k); s.klavye = false; s.ciz() });
      }
      $(".sy-ust .yuv", el).setAttribute("aria-label", "Kapat"); // yazılanlar zaten kayıtlı, vazgeçilecek bir şey yok
      if (s.gi !== s.d.i) { s.gi = s.d.i; const n = $(".kg-no input", el); if (n) n.value = n.getAttribute("value"); const l = $(".kg-l", el), b = $(".kg-s[aria-current]", el); if (l && b) { const a = l.getBoundingClientRect(), r = b.getBoundingClientRect(), y = l.scrollWidth > l.clientWidth + 1; l.scrollTo({ left: y ? l.scrollLeft + r.left - a.left - (a.width - r.width) / 2 : 0, top: y ? 0 : l.scrollTop + r.top - a.top - (a.height - r.height) / 2 }) } }
    },
    kapandi() {
      noYaz(); birak?.(); document.removeEventListener("visibilitychange", gizlen); removeEventListener("pagehide", noYaz); s?.d.L.forEach(y => { if (y.img) db.foto.vazgec(y.img) }); if (!E()) return; const eylem = sirada?.();
      if (bitti) bildir(bitti.n === 1 ? "Konu yazıldı." : "Son konu yazıldı.", { eylem, geri: bitti.g && (() => { if (!db.geriAl(bitti.g)) return false; setTimeout(() => acikSayfa() || konuGir({ id, sirada })) }) }); // Geri al yalnız son konuyu alır: cümle de onu söyler else if (eylem) bildir("Kaydedildi", { eylem, geri: s.d.g.length || s.d.yazdi ? null : geri });
    },
  });
  document.addEventListener("visibilitychange", gizlen); addEventListener("pagehide", noYaz);
  birak = db.dinle("exams/" + id, e => {
    if (!s.acik) return; if (!e) { if (db.durum().hal === "hazir") s.ciz(); else s.kapat(); return } const d = s.d; asil = e; tazele(d, yerBul(e, d.L, true), e);
    // Ekrandaki soru gitti: yazılmış bir şey yoksa sıradakine geçilir, varsa durur ve yeniden eklenebilir
    if (giden(d, e, kayitlar(d, e)).has(d.i) && !yaziliVar(d, d.L[d.i])) { const n = sonrakiYuva(d); if (n >= 0) { d.i = n; d.hepsi = false; bildir("O soru listede artık yok. Sıradakine geçildi.") } } s.ciz();
  }); return s;
}
