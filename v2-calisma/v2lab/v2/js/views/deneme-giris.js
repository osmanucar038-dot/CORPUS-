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
/** "Limit TYT 21 Aralık" → {tur, tarih, yayin}. Bulunamayan alan boş kalır. */
function bekleyenOku(p) {
  let t = " " + (p.text || "") + " ", tarih = ""; const AYLAR = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"], iki = n => String(n).padStart(2, "0");
  const koy = (g, ay, y) => { const yil = y ? +y < 100 ? 2000 + +y : +y : yilSec(ay, g, bugun()); if (!yil || ay < 1 || ay > 12) return; const v = `${yil}-${iki(ay)}-${iki(g)}`; if (!isNaN(Date.parse(v)) && v <= bugun()) tarih = v };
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
const bosluklar = d => { const s = seri(cfg(), d.seri); return d.tur === "BRANS" && !d.id && s?.fillGaps && d.no ? eksikNolar(bransi(exams(), d.seri).map(e => ({ ...e, no: noSayi(e) })), d.seri, d.no) : [] };
/** Atlanan numara için yazılmış, içinde hiçbir şey olmayan Full kayıt: gerçek sonuç yerine geçebilir */
const yerTutar = e => !!e.full && !denemeYB(e) && !e.mistakes?.length;
/** Aynı numaralı başka kayıt; birden çoksa önce yerine geçilemeyen */
const ayniNo = d => { if (d.tur !== "BRANS" || !d.no) return null; const L = bransi(exams(), d.seri).filter(e => noSayi(e) === d.no && e.id !== d.id); return L.find(e => !yerTutar(e)) || L[0] || null };
const ayniAd = d => { const a = katla(d.ad).trim(); return exams().some(e => e.kind === d.tur && (e.date || "") === d.tarih && katla(e.name).trim() === a) };
/** Kimlik doluysa yenisini verir. Numarası ya da adı sonradan değişen kayıt eski kimliğinde kalır; yeni giriş onun üstüne yazmaz. */
const bosKimlik = (tx, k) => { let y = k; while (tx.al("exams", y)) y = k + "-" + kimlik(5); return y };
const kayit = d => ({ id: "", kind: d.tur, series: d.seri, publisher: d.tur === "BRANS" ? seri(cfg(), d.seri)?.publisher || "" : d.yayin.trim(), name: d.tur === "BRANS" ? d.no + ". Deneme" : d.ad.trim(), ...(d.tur === "BRANS" ? { no: d.no } : {}), date: d.tarih, note: d.not.trim(), scores: d.S.map(({ ders, soru, d, y, b }) => ({ ders, soru, d, y, b })), mistakes: [] });

function gecerli(d) {
  if (d.tur === "BRANS" && !d.id && !d.seri) return "Önce seri ekle.";
  if (!d.id && !d.S.length) return "Bu seride ders yok. Ayarlar'da ekle.";
  const H = d.S.find(r => (r.t || !d.id) && hata(r)); if (H) return `${H.ders}: ${hata(H)}`;
  const E = d.S.filter(r => (r.t || !d.id) && eksik(r)); if (E.length) { if (!d.id && d.S.every(bosSatir)) return "Yanlış ve boş sayılarını yaz."; return E.length < 4 ? `${ve(E.map(r => r.ders))} eksik.` : `${E.length} ders eksik.` }
  if (d.tur === "BRANS") { if (!d.no && !(d.id && !d.taban.no)) return "Deneme numarasını yaz."; const a = ayniNo(d); if (a && (d.id ? d.no !== d.taban.no : !yerTutar(a))) return `${d.no}. deneme zaten var.` }
  else if (!d.ad.trim() && !(d.id && !d.taban.ad)) return "Kısa ad yaz.";
  if (!d.tarih && !(d.id && !d.taban.tarih)) return "Tarih seç."; if (d.tarih > bugun() && d.tarih !== d.taban?.tarih) return "Tarih bugünden sonra olamaz.";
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
function kunyeCiz(d) {
  const tarih = html`<label class="et" data-k="tarih">Tarih<input class="alan" type="date" data-girdi="tarih" value="${d.tarih}" max="${bugun()}"></label>`, not = d.id ? html`<label class="et" data-k="not">Not<textarea class="alan" rows="2" data-girdi="not">${d.not}</textarea></label>` : "", n = d.id ? (db.al("exams", d.id)?.mistakes || []).length : 0;
  const sorular = n ? html`<ul class="gl" data-k="sorular"><li><button type="button" class="st" data-is="sorular"><span class="st-o"><b>Sorular</b></span><span class="st-s num"><b>${n - d.sil.length}</b></span>${simge("ileri", "ok")}</button></li></ul>` : "";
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
  const M = db.al("exams", d.id)?.mistakes || [];
  return html`<div class="dg-q" data-k="q"><ul class="gl">${M.map((m, i) => { const s = d.sil.some(x => x.mi === i), alt = [m.ders, m.durum === "Yanlış" ? "Yanlış" : "Boş", m.soruNo ? m.soruNo + ". soru" : "", (m.testler || []).length ? m.testler.length + " test" : "", m.defter ? "Defterde" : ""].filter(Boolean).join(", "); return html`<li data-k="m${i}"><div class="st${s ? " sili" : ""}" ${dn(m.ders)}><i class="rk"></i><span class="st-o"><b>${konuAdi(m)}</b><small>${s ? "Kaydedince silinir" : alt}</small></span><button type="button" class="d ${s ? "sade" : "sil"}" data-is="soruSil" data-i="${i}" aria-label="${konuAdi(m)} ${s ? "kalsın" : "sil"}">${s ? "Kalsın" : "Sil"}</button></div></li>` })}</ul></div>`;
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
  const e = denemeKaydi(kayit(d)), S = seri(cfg(), d.seri), G = d.doldur ? bosluklar(d) : [], yazilan = [], b = d.bekleyen, eski = ayniNo(d), taslak = structuredClone(d), taslakAdi = "taslak-" + s.def.ad; let konu = null;
  const g = db.toplu(`${denemeAdi(e)} kaydedildi`, tx => {
    if (eski && yerTutar(eski)) { const { full, ...x } = tx.al("exams", eski.id) || {}; e.id = eski.id; tx.yaz("exams", e.id, { ...x, ...e }) } else { e.id = bosKimlik(tx, e.id); tx.yaz("exams", e.id, e) }
    for (const n of G) { const f = fullDeneme(S, n), id = bosKimlik(tx, f.id); tx.yaz("exams", id, { ...f, id, publisher: f.publisher || "" }); yazilan.push(n) }
    if (b) tx.guncelle("meta", "config", c => { const i = (c.pending || []).findIndex(p => p.text === b.text && p.added === b.added); if (i >= 0) c.pending.splice(i, 1); return c });
  });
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
/** Formdaki değişiklikleri kaydın son haline işler; dokunulmayan her alan olduğu gibi kalır */
function duzenle(e, d) {
  const b = d.taban, sayi = x => +x || 0;
  if (d.tur === "BRANS") { if (d.no !== b.no) { e.no = d.no; e.name = d.no + ". Deneme" } } else { if (d.ad !== b.ad) e.name = d.ad.trim(); if (d.yayin !== b.yayin) e.publisher = d.yayin.trim() }
  if (d.tarih !== b.tarih) e.date = d.tarih; if (d.not !== b.not) e.note = d.not.trim(); e.scores ||= []; let deg = false;
  d.S.forEach((r, i) => { if (!r.t) return; const x = e.scores[i]?.ders === r.ders ? e.scores[i] : e.scores.find(z => z.ders === r.ders); if (!x) return; Object.assign(x, { d: sayi(r.d), y: sayi(r.y), b: sayi(r.b) }); delete x.kayitNet; deg = true });
  if (deg && e.full && denemeYB(e)) delete e.full; if (d.sil.length) { const X = new Set(d.sil.map(z => yanlisYeri(e, z.mi, z.m))); e.mistakes = (e.mistakes || []).filter((_, i) => !X.has(i)) } return e;
}
/** asil: kaydın bilinen son hali. Kayıt silinmişse ve öğrenci isterse onunla geri yazılır. */
function duzenKaydet(d, s, asil) {
  const yok = !db.al("exams", d.id); if (!yok && !degisti(d)) return; const et = { etiket: yok ? "Deneme yeniden kaydedildi" : "Deneme düzenlendi" };
  const g = yok ? db.yaz("exams", d.id, duzenle(structuredClone(asil), d), et) : db.guncelle("exams", d.id, e => duzenle(e, d), et);
  if (g) s.sonuc = () => { const e = db.al("exams", d.id), n = e && !e.ignoreMissCheck && d.S.some(r => r.t) ? yuvalar(e).length : 0; bildir("Kaydedildi", { geri: g, ...(n ? { eylem: ["Konuları yaz", () => konuGir({ id: d.id })] } : {}) }) };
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
  soruSil: (el, e, s) => { const mi = +el.dataset.i, m = db.al("exams", s.d.id)?.mistakes?.[mi], v = s.d.sil.findIndex(x => x.mi === mi); if (v >= 0) s.d.sil.splice(v, 1); else if (m) s.d.sil.push({ mi, m: { ders: m.ders, grup: m.grup, konu: m.konu, durum: m.durum, soruNo: m.soruNo, img: m.img } }) },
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
  if (id) birak = db.dinle("exams/" + id, e => { if (!s.acik || db.durum().hal !== "hazir") return; if (e) asil = e; else silinmis(); s.ciz() }); return s;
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
const noAl = y => y.no ?? y.m?.soruNo ?? "";
const yuvaKaydi = (e, y) => { const m = y.mid ? (e.mistakes || []).find(m => m.id === y.mid) : e.mistakes?.[y.mi]; return m && (m.grup || m.konu) ? m : null };
const dersKonulari = sakla((E, c, kapsam) => new Map(konuHaritasi(E, c, kapsam).map(([ders, L]) => [ders, L.map(g => g.grup).filter(Boolean)])));
const ILK = 14; let sonDok = { v: "", t: 0 };
function konulariBul(e, y, q) { const T = dersKonulari(exams(), cfg(), e.kind === "AYT" ? "AYT" : "TYT").get(y.ders) || [], k = katla(q).trim(); return { T, L: k ? T.filter(t => katla(t).includes(k)).sort((a, b) => katla(b).startsWith(k) - katla(a).startsWith(k)) : T, ayni: k ? T.find(t => katla(t) === k) : null } }

export function konuGir({ id, sirada, geri } = {}) {
  const e0 = db.al("exams", id); if (!e0) return bildir("Bu deneme artık yok."); const L0 = yuvalar(e0); if (!L0.length) return bildir("Bu denemede konusu eksik soru yok.");
  let birak = null, bitti = null; const E = () => db.al("exams", id), yazili = (e0.mistakes || []).reduce((a, m) => a + (m.grup || m.konu ? +m.adet || 1 : 0), 0); // bu açılıştan önce yazılanlar sayaçta kalır
  const yaz = (s, grup) => {
    if ($(".bil", s.el)) bildirimKapat(); // ilk konudan sonra kaydın "Geri al"ı geçmez: geri alma başlıktaki simgede
    const d = s.d, y = d.L[d.i], v = yuvaKaydi(E(), y), et = { etiket: "Konu yazıldı" }; let g;
    if (v || y.mi != null) g = db.guncelle("exams", id, e => { const i = y.mid ? e.mistakes.findIndex(m => m.id === y.mid) : yanlisYeri(e, y.mi, y.m), m = e.mistakes[i]; if (m) { m.grup = m.konu = grup; if (y.no) m.soruNo = +y.no; if (y.img) m.img = y.img } return e }, et);
    else g = db.guncelle("exams", id, e => yanlisEkle({ ...e, mistakes: e.mistakes || [] }, { ders: y.ders, grup, konu: grup, durum: y.durum, id: y.mid, ...(y.no ? { soruNo: +y.no } : {}), ...(y.img ? { img: y.img } : {}) }), et);
    if (y.mi != null) y.m = E().mistakes[y.mi]; if (y.img) y.kul = true; if (g) d.g.push(g); d.q = ""; d.hepsi = false; const a = $('[data-girdi="ara"]', s.el); if (a) { a.value = ""; if (!s.klavye) a.blur() }
    const n = sonrakiYuva(d); if (n < 0) { bitti = { n: d.L.length, g }; s.kapat() } else { d.i = n; const z = d.L[n]; duyur(`${z.ders}, ${z.n}. ${z.durum.toLocaleLowerCase("tr")}`); $(".kg-c", s.el)?.scrollTo?.(0, 0) }
  };
  const sonrakiYuva = d => { const e = E(), n = d.L.length; for (let j = 1; j <= n; j++) { const i = (d.i + j) % n; if (!yuvaKaydi(e, d.L[i])) return i } return -1 };
  const s = sayfaAc({
    ad: "", taslak: false, boy: "buyuk", baslik: "Konular", durum: { i: 0, q: "", hepsi: false, g: [], L: L0 }, dolu: () => false, kaydetAdi: "Sonra", kaydet() { },
    ciz(d, s) {
      const e = E(); if (!e) { setTimeout(() => s.kapat()); return html`<p class="i2">Bu deneme artık yok.</p>` } const y = d.L[d.i], v = yuvaKaydi(e, y), n = d.L.filter(x => yuvaKaydi(e, x)).length, { T, L, ayni } = konulariBul(e, y, d.q), k = d.q.trim(), G = k || d.hepsi ? L : L.slice(0, ILK), dersler = [...new Set(d.L.map(x => x.ders))];
      return html`<div class="kg" data-k="kg"><nav class="kg-l" aria-label="Sorular">${dersler.map(ders => html`<section data-k="${ders}" ${dn(ders)}><h3>${ders}</h3><ol>${d.L.map((x, i) => [x, i]).filter(([x]) => x.ders === ders).map(([x, i]) => { const m = yuvaKaydi(e, x); return html`${x.n === 1 ? html`<li class="kg-e" data-k="e${i}" aria-hidden="true">${x.durum}</li>` : ""}<li data-k="${i}"><button type="button" class="kg-s${m ? " var" : ""}" data-is="yuva" data-i="${i}" ${i === d.i ? ham('aria-current="true"') : ""} aria-label="${ders}, ${x.n}. ${x.durum.toLocaleLowerCase("tr")}, ${m ? konuAdi(m) : "konu yok"}"><i>${x.n}</i><span><b>${x.durum}</b><small>${m ? konuAdi(m) : "Konu yok"}</small></span></button></li>` })}</ol></section>`)}</nav>
        <div class="kg-c" data-k="c"><header ${dn(y.ders)}><i class="rk"></i><div><h3 class="t2">${y.ders}</h3><p class="i2 num">${y.n}. ${y.durum.toLocaleLowerCase("tr")}, ${v ? konuAdi(v) : `${yazili + n} / ${yazili + d.L.length} yazıldı`}</p></div><button type="button" class="yuv dolu" data-is="geriAl" aria-label="Son konuyu geri al" ${d.g.length ? "" : ham("hidden")}>${simge("gerial")}</button>${d.L.length > 1 ? html`<button type="button" class="d" data-is="atla">Atla</button>` : ""}</header>
          <div class="kg-ek" data-k="ek"><label class="kg-no"><span class="gizli">Soru no</span><input class="alan num" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-girdi="no" value="${v ? v.soruNo ?? "" : noAl(y)}" placeholder="Soru no" ${v ? ham("disabled") : ""} enterkeyhint="done"></label>${y.img && !v ? html`<span class="kg-f" data-k="f-${y.img}"><img data-foto="${y.img}" alt="Eklenen fotoğraf"><button type="button" class="yuv" data-is="fotoSil" aria-label="Fotoğrafı kaldır">${simge("kapat")}</button></span>` : v || y.m?.img ? "" : html`<label class="d kg-fe" data-k="fe">${simge("foto")}<span>${d.bekle === d.i ? "Ekleniyor" : "Fotoğraf"}</span><input type="file" accept="image/*" data-girdi="foto" aria-label="Fotoğraf ekle"></label>`}</div>
          ${(v || y.m)?.img ? html`<img class="kg-b" data-k="b-${(v || y.m).img}" data-foto="${(v || y.m).img}" alt="Soru fotoğrafı">` : ""}
          <input class="alan ara" data-k="ara" type="search" data-girdi="ara" value="${d.q}" placeholder="Konu ara ya da yaz" aria-label="Konu ara ya da yaz" autocomplete="off" enterkeyhint="done">
          <div class="cips sar" data-k="cips" role="group" aria-label="${y.ders} konuları">${G.map(t => html`<button type="button" class="cip" data-k="k-${t}" data-is="konu" data-v="${t}" ${v && (v.grup || v.konu) === t ? ham('aria-pressed="true"') : ""}>${t}</button>`)}${k && !ayni ? html`<button type="button" class="oner" data-k="yeni" data-is="konu" data-v="${k}">${k} ekle</button>` : ""}${!k && !d.hepsi && T.length > ILK ? html`<button type="button" class="d sade" data-k="hepsi" data-is="hepsi">Tümü (${T.length})</button>` : ""}</div>${!T.length && !k ? html`<p class="i2" data-k="yok">Bu derste kayıtlı konu yok. Adını yaz.</p>` : ""}</div></div>`;
    },
    isler: {
      yuva: (el, e, s) => { s.d.i = +el.dataset.i; s.d.q = ""; s.d.hepsi = false }, atla: (el, e, s) => { const n = sonrakiYuva(s.d); s.d.i = n < 0 ? (s.d.i + 1) % s.d.L.length : n; s.d.q = ""; s.d.hepsi = false }, hepsi: (el, e, s) => { s.d.hepsi = true },
      // Çift dokunuş sıradaki soruya aynı konuyu yazmasın
      konu: (el, e, s) => { const t = performance.now(), v = el.dataset.v; if (sonDok.v === v && t - sonDok.t < 350) return; sonDok = { v, t }; yaz(s, v) },
      geriAl: (el, e, s) => { const g = s.d.g.pop(), once = s.d.L.map(y => !!yuvaKaydi(E(), y)); if (!g || !db.geriAl(g)) return void bildir("Geri alınamadı. Kayıt sonradan değişmiş."); const e2 = E(); if (!e2) return; const i = s.d.L.findIndex((y, i) => once[i] && !yuvaKaydi(e2, y)); if (i >= 0) s.d.i = i },
      fotoSil: (el, e, s) => { const y = s.d.L[s.d.i]; db.foto.vazgec(y.img); delete y.img },
    },
    girdi: {
      ara: (v, el, e, s) => { s.d.q = v }, no: (v, el, e, s) => { s.d.L[s.d.i].no = v.replace(/\D/g, "").replace(/^0+/, "") },
      foto: async (v, el, e, s) => { const f = el.files?.[0], i = s.d.i, y = s.d.L[i]; el.value = ""; if (!f) return; s.d.bekle = i; s.ciz(); try { const b = await db.foto.ekle(f); if (!s.acik || y.img || yuvaKaydi(E() || {}, y)) db.foto.vazgec(b); else y.img = b } catch (x) { console.warn(x); bildir("Fotoğraf eklenmedi. Tekrar dene.") } if (s.d.bekle === i) s.d.bekle = null; s.ciz() },
    },
    sonra(el, s) {
      if (!s.bagli) { s.bagli = true; el.addEventListener("keydown", e => { if (e.key !== "Enter" || e.target.nodeName !== "INPUT" || e.isComposing) return; e.preventDefault(); if (e.target.type !== "search") return odakBirak(el); const d = s.d, k = d.q.trim(); if (!k) return odakBirak(el); const { L, ayni } = konulariBul(E(), d.L[d.i], k); s.klavye = true; yaz(s, ayni || L[0] || k); s.klavye = false; s.ciz() }) }
      $(".sy-ust .yuv", el).setAttribute("aria-label", "Kapat"); // yazılanlar zaten kayıtlı, vazgeçilecek bir şey yok
      if (s.gi !== s.d.i) { s.gi = s.d.i; const n = $(".kg-no input", el); if (n && !n.disabled) n.value = noAl(s.d.L[s.d.i]); const l = $(".kg-l", el), b = $(".kg-s[aria-current]", el); if (l && b) { const a = l.getBoundingClientRect(), r = b.getBoundingClientRect(), y = l.scrollWidth > l.clientWidth + 1; l.scrollTo({ left: y ? l.scrollLeft + r.left - a.left - (a.width - r.width) / 2 : 0, top: y ? 0 : l.scrollTop + r.top - a.top - (a.height - r.height) / 2 }) } }
    },
    kapandi() { birak?.(); s?.d.L.forEach(y => { if (y.img && !y.kul) db.foto.vazgec(y.img) }); const eylem = sirada?.(); if (bitti) bildir(bitti.n === 1 ? "Konu yazıldı." : eylem ? "Konular yazıldı." : "Bütün konular yazıldı.", { eylem, geri: () => { if (!db.geriAl(bitti.g)) return false; setTimeout(() => acikSayfa() || konuGir({ id, sirada })) } }); else if (eylem) bildir("Kaydedildi", { eylem, geri: s.d.g.length ? null : geri }) },
  });
  birak = db.dinle("exams/" + id, () => s.acik && s.ciz()); return s;
}
