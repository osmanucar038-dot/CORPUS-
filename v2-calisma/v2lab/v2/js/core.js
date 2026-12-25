// CORPUS 2 — saf hesaplar. DOM, ağ ve saat yok: "bugun" ("YYYY-AA-GG") hep dışarıdan verilir.
// Değiştiren işlevler girdiyi bozmaz, yeni nesne döner. Sayılar eski uygulamayla aynıdır (test/core.test.js).

/* ---------- sabitler: kayıtlardaki yazımla birebir ---------- */
export const SABLON = {
  TYT: [["Türkçe", 40], ["Tarih", 5], ["Coğrafya", 5], ["Felsefe", 5], ["Din Kültürü", 5], ["Matematik", 30], ["Geometri", 10], ["Fizik", 7], ["Kimya", 7], ["Biyoloji", 6]],
  AYT: [["Matematik", 30], ["Geometri", 10], ["Fizik", 14], ["Kimya", 13], ["Biyoloji", 13]],
};
export const HATA_TIPLERI = ["Konu Eksiği", "Konu / Soru Tipi", "DİKKAT HATASI", "BİLİNMEYEN KONU"];
export const CALISMA = ["Tekrar / Çalışma Bekliyor", "Konu Öğrenildi", "Soru Çözümü Yapıldı"];
export const KONU_DURUM = ["Biliyorum", "Eksik var", "Çalışıyorum", "Bilmiyorum", "Çalışmıyorum"];
export const KONU_DURUM_ACIKLAMA = ["Konu tamam, kayıp soru pratiği", "Konu biliniyor, eksik kısımlar var", "Şu an işleniyor", "Konu hiç bilinmiyor", "Özel olarak çalışılmıyor"];
export const HATA_KODU = [["K", "Bilmiyordum"], ["Y", "Yanlış yöntem"], ["İ", "İşlem hatası"], ["O", "Yanlış okuma"], ["Z", "Süre yetmedi"]];
export const HATA_KODU_ACIKLAMA = { K: "Konuyu ya da kuralı bilmiyordum.", Y: "Konuyu biliyordum ama çözüm yolunu bulamadım.", İ: "Yol doğruydu, hesapta ya da işarette hata yaptım.", O: "Soruyu yanlış okudum: değildir, birim, ne sorulduğu.", Z: "Vaktim kalmadı, soruya bakamadım." };
export const ENERJI = ["", "Çok düşük", "Düşük", "Orta", "İyi", "Çok iyi"];
export const DEFTER_ARALIK = [1, 3, 7, 21];
export const PLAN_DERSLERI = ["Geometri", "TYT Matematik", "Problem", "AYT Matematik", "TYT Fizik", "AYT Fizik", "TYT Kimya", "AYT Kimya", "TYT Biyoloji", "AYT Biyoloji", "Branş (2 Bio + 1 Kim)", "Sosyal branş", "Türkçe / Paragraf", "Dil bilgisi", "Coğrafya", "Deneme", "Deneme analizi", "Defter tekrarı", "Fetih testi", "Diğer"];
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

const adet0 = m => +m.adet || 0;
const topla = (L, f) => L.reduce((a, x) => a + f(x), 0);
const kop = x => structuredClone(x);
export const kimlik = (n = 14) => { const r = crypto.getRandomValues(new Uint8Array(n)); return Array.from(r, x => "0123456789abcdefghijklmnopqrstuvwxyz"[x % 36]).join("") };

/* ---------- tarih ---------- */
const iki = n => String(n).padStart(2, "0"), tarihYaz = d => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
/** Cihazın yerel günü */
export const bugun = (simdi = new Date()) => tarihYaz(simdi);
export const gunEkle = (gun, n) => { const d = new Date(gun + "T12:00:00"); d.setDate(d.getDate() + n); return tarihYaz(d) };
/** Haftanın pazartesisi */
export const haftaBasi = gun => gunEkle(gun, -((new Date(gun + "T12:00:00").getDay() + 6) % 7));
export const gunAdi = gun => ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"][new Date(gun + "T12:00:00").getDay()];

/* ---------- biçim ---------- */
/** 87.5 → "87,50" */
export const sayi2 = n => (Math.round(n * 100) / 100).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** 0.425 → "%42,5" */
export const yuzde = n => "%" + (Math.round(n * 1000) / 10).toLocaleString("tr-TR", { minimumFractionDigits: 1 });
export const binlik = n => n.toLocaleString("tr-TR");
/** "24 Ara 2026" */
/** Ekranda okunabilen gün mü? Bozuk tarih ("24.12.2026") adın yanında yazılmaz. */
export const gecerliGun = s => /^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(s || "");
export const tarihKisa = s => { if (!gecerliGun(s)) return ""; const [y, m, d] = s.split("-"); return `${+d} ${AY[+m - 1].slice(0, 3)} ${y}` };
/** "24 Aralık" */
export const tarihUzun = s => { if (!gecerliGun(s)) return ""; const [, m, d] = s.split("-"); return `${+d} ${AY[+m - 1]}` };
/** 490 → "8 sa 10 dk", null → "—" */
export const sure = m => m == null ? "—" : `${Math.floor(m / 60)} sa${m % 60 ? " " + (m % 60) + " dk" : ""}`;
/** 490 → "8 Saat 10 Dakika" */
export const sureUzun = m => `${Math.floor(m / 60)} Saat ${m % 60} Dakika`;

/* ---------- deneme ---------- */
export const net = (d, y) => (+d || 0) - (+y || 0) * 0.25;
export const denemeNet = e => topla(e.scores, s => net(s.d, s.y));
export const denemeSoru = e => topla(e.scores, s => +s.soru || 0);
export const denemeYB = e => topla(e.scores, s => (+s.y || 0) + (+s.b || 0));
export const denemeEksik = e => topla(e.mistakes, adet0);
export const denemeBilinmeyen = e => topla(e.mistakes.filter(m => m.tip === "BİLİNMEYEN KONU"), adet0);
const okunmaz = v => v != null && v !== "" && !(+v >= 0 && +v <= 999);
/** Denemenin sonucu yazılmış mı? Boş ya da okunamayan sonuç 0 net sayılmaz; her ekran bu kuralla "–" yazar */
export const sonucVar = e => { const D = (e.scores || []).flatMap(s => [s?.d, s?.y, s?.b]); return !D.some(okunmaz) && D.some(v => +v > 0) };
/** {soru,d,y,b,net} */
export const denemeToplam = e => ({ soru: denemeSoru(e), d: topla(e.scores, s => +s.d || 0), y: topla(e.scores, s => +s.y || 0), b: topla(e.scores, s => +s.b || 0), net: denemeNet(e) });
const tariheGore = (a, b) => (a.date || "").localeCompare(b.date || "") || (a.no || 0) - (b.no || 0);
/** Genel denemeler, eskiden yeniye. tur: "TYT" | "AYT" */
export const genel = (exams, tur) => exams.filter(e => e.kind === tur).sort(tariheGore);
/** Branş serisinin denemeleri, numara sırasıyla */
export const bransi = (exams, seriId) => exams.filter(e => e.kind === "BRANS" && e.series === seriId).sort((a, b) => (a.no || 0) - (b.no || 0));
export const seri = (cfg, id) => (cfg.series || []).find(s => s.id === id);
/** Denemenin adı; yazılmamışsa branşta numarası, hiçbiri yoksa "" */
export const kisaAdi = e => String(e.name ?? "").trim() || (e.kind === "BRANS" && e.no ? e.no + ". Deneme" : "");
export const etiket = (e, cfg) => { const g = gecerliGun(e.date) ? tarihKisa(e.date) : "", ad = kisaAdi(e); return e.kind === "BRANS" ? `${seri(cfg, e.series)?.label || e.series || "Branş"} ${ad || g}`.trim() : `${e.kind} ${ad}`.trim() + (g ? ` (${g})` : "") };
/** Bir dersin neti; o ders yoksa null */
export const dersNet = (e, ders) => { const s = e.scores.find(x => x.ders === ders); return s ? net(s.d, s.y) : null };
/** Seri özeti: {adet,ort,basari,son,degisim,netler} */
export function seriOzet(exams, s) {
  const n = bransi(exams, s.id).map(denemeNet), ort = n.length ? topla(n, x => x) / n.length : 0;
  return { adet: n.length, ort, basari: s.soru ? ort / s.soru : 0, son: n.at(-1) ?? null, degisim: n.length > 1 ? n.at(-1) - n.at(-2) : null, netler: n };
}
/** Karşılaştırma tablosu: satır başına {ders,soru,netler[],degisim,ort,basari}, son satır TOPLAM NET */
export function karsilastir(liste, tur) {
  if (!liste.length) return [];
  const son = liste.at(-1), once = liste.at(-2), ort = v => v.length ? topla(v, x => x) / v.length : 0;
  const L = [...new Set([...(SABLON[tur] || []).map(t => t[0]), ...liste.flatMap(e => e.scores.map(s => s.ders))])].map(ders => {
    const netler = liste.map(e => dersNet(e, ders)), a = ort(netler.filter(x => x != null)), soru = +(liste.map(e => e.scores.find(s => s.ders === ders)).find(Boolean)?.soru) || 0;
    const x = dersNet(son, ders), y = once ? dersNet(once, ders) : null;
    return { ders, soru, netler, degisim: x != null && y != null ? x - y : null, ort: a, basari: soru ? a / soru : null };
  });
  const N = liste.map(denemeNet), soru = denemeSoru(liste[0]);
  L.push({ ders: "TOPLAM NET", toplam: true, soru, netler: N, degisim: once ? N.at(-1) - N.at(-2) : null, ort: ort(N), basari: soru ? ort(N) / soru : null });
  return L;
}
/** Kontrol gerektiren kayıtlar: [{id,tur:"kayit-net"|"konu-sayisi"|"dyb",metin}] */
export function uyarilar(exams, cfg) {
  const w = [];
  for (const e of exams) {
    const kotu = e.scores.filter(s => s.kayitNet != null && Math.abs(s.kayitNet - net(s.d, s.y)) > 0.001), ad = etiket(e, cfg);
    if (kotu.length) w.push({ id: e.id, tur: "kayit-net", metin: `${ad}: Excel'deki net D−Y×0,25 ile uyuşmuyor (${kotu.map(s => `${s.ders} ${sayi2(s.kayitNet)}→${sayi2(net(s.d, s.y))}`).join(", ")})` });
    if (!e.ignoreMissCheck && (e.mistakes.length || e.kind !== "BRANS")) { const m = denemeEksik(e), yb = denemeYB(e); if (m !== yb) w.push({ id: e.id, tur: "konu-sayisi", metin: `${ad}: konu listesinde ${m} soru var, D/Y/B tablosunda ${yb} yanlış+boş` }) }
    for (const s of e.scores) if ((+s.d || 0) + (+s.y || 0) + (+s.b || 0) !== (+s.soru || 0)) w.push({ id: e.id, tur: "dyb", metin: `${ad}: ${s.ders} D+Y+B toplamı soru sayısına eşit değil` });
  }
  return w;
}
/** n'den önce eksik kalan deneme numaraları */
export const eksikNolar = (exams, seriId, n) => { const var_ = new Set(bransi(exams, seriId).map(e => +e.no)); return Array.from({ length: Math.max(0, n - 1) }, (_, i) => i + 1).filter(i => !var_.has(i)) };
/** Boş deneme taslağı (kaydedilmemiş). Skor hücreleri "" ile başlar. */
export function denemeTaslak(tur, { exams = [], cfg = {}, seriId, bugun: g }) {
  const bos = ([ders, soru]) => ({ ders, soru, d: "", y: "", b: "" });
  if (tur !== "BRANS") return { id: "", kind: tur, series: "", publisher: "", name: "", date: g, note: "", scores: SABLON[tur].map(bos), mistakes: [] };
  const s = seri(cfg, seriId) || (cfg.series || [])[0], no = (s ? +bransi(exams, s.id).at(-1)?.no || 0 : 0) + 1;
  return { id: "", kind: "BRANS", series: s?.id || "", publisher: s?.publisher || "", name: no + ". Deneme", no, date: g, note: "", scores: (s?.parts || []).map(p => bos([p.ders, p.soru])), mistakes: [] };
}
export const denemeKimligi = e => e.kind === "BRANS" ? `br-${e.series}-${iki(e.no)}` : `${e.kind.toLowerCase()}-${(e.name || "x").toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi, "-")}-${e.date || kimlik(7)}`;
/** Formdaki denemeyi kayda çevirir: boş Y/B = 0, boş D = soru − Y − B; bilinmeyen alanlar korunur, kayitNet düşer. */
export function denemeKaydi(e) {
  const n = x => x === "" || x == null ? null : +x || 0, out = kop(e);
  // Eski kural: tek bir hücre bile boşsa eksikler tamamlanır
  out.scores = e.scores.filter(s => s.ders).map(s => { const soru = +s.soru || 0, y = n(s.y) ?? 0, b = n(s.b) ?? 0; return { ders: s.ders, soru, d: n(s.d) ?? Math.max(0, soru - y - b), y, b } });
  out.mistakes = e.mistakes.filter(m => m.grup || m.konu).map(m => { const x = { id: "m" + kimlik(9), ...kop(m), grup: m.grup || m.konu, konu: m.konu || m.grup, tip: m.tip || "", durum: m.durum || "Yanlış", adet: +m.adet || 1, calisma: m.calisma || CALISMA[0] }; if (!x.hk) delete x.hk; return x });
  Object.assign(out, { series: e.series || "", publisher: e.publisher || "", date: e.date || "", note: e.note || "" });
  if (e.kind === "BRANS") out.no = +e.no; else delete out.no;
  if (!e.ignoreMissCheck) delete out.ignoreMissCheck;
  if (out.full && denemeYB(out)) delete out.full; // yanlışı olan deneme artık Full değil
  out.id = e.id || denemeKimligi(e); return out;
}
/** Atlanan branş denemesi için "Full" kayıt */
export const fullDeneme = (s, no) => ({ id: `br-${s.id}-${iki(no)}`, kind: "BRANS", series: s.id, publisher: s.publisher, name: no + ". Deneme", no, date: "", full: true, note: "Boş bırakıldı, Full işlendi", scores: s.parts.map(p => ({ ders: p.ders, soru: p.soru, d: p.soru, y: 0, b: 0 })), mistakes: [] });

/* ---------- yanlışlar ---------- */
/** "eid|mi": defter.from ile aynı biçim */
export const yanlisRef = (e, mi) => e.id + "|" + mi;
const imza = m => [m.ders, m.grup, m.konu, m.durum, m.soruNo || "", m.img || ""].join("\u0001");
/** Ekran çizildikten sonra liste kaymışsa yanlışın yeni sırasını bulur; bulamazsa -1. */
export function yanlisYeri(e, mi, beklenen) {
  const m = e?.mistakes?.[+mi]; if (!beklenen) return m ? +mi : -1;
  if (beklenen.id) { const i = e?.mistakes?.findIndex(x => x.id === beklenen.id) ?? -1; if (i >= 0) return i } // kimlik varsa soru düzenlenmiş de olsa odur
  const s = imza(beklenen), ayni = x => imza(x) === s && !(x.id && beklenen.id); if (m && ayni(m)) return +mi;
  const L = e?.mistakes?.map((x, i) => [x, i]).filter(([x]) => ayni(x)) || []; return L.length === 1 ? L[0][1] : -1;
}
const yanlisDegis = (e, mi, f) => { const c = kop(e), m = c.mistakes[+mi]; if (m) f(m); return c };
/** Denemeye yanlış ekler (kimlikli: iki cihazın eklemesi karışmaz) */
export const yanlisEkle = (e, alanlar) => ({ ...kop(e), mistakes: [...kop(e.mistakes), { ders: "", grup: "", konu: "", tip: e.kind === "BRANS" ? "" : "Konu Eksiği", durum: "Yanlış", adet: 1, calisma: CALISMA[0], id: "m" + kimlik(9), ...alanlar }] });
export const kodVer = (e, mi, kod) => yanlisDegis(e, mi, m => { if (kod) m.hk = kod; else delete m.hk });
export const calismaVer = (e, mi, v) => yanlisDegis(e, mi, m => { m.calisma = v });
/** Fetih testi ekler. Yanlışın bütün testleri bittiyse çalışma durumu "Soru Çözümü Yapıldı" olur. */
export const testEkle = (e, mi, { date, d = null, y = null, b = null, id = "t" + kimlik(9) }) => yanlisDegis(e, mi, m => {
  m.testler = [...(m.testler || []), { date, d, y, b, id }];
  if (m.testler.length >= (+m.adet || 1) && (!m.calisma || m.calisma === CALISMA[0])) m.calisma = CALISMA[2];
});
export const testSil = (e, mi, sira) => yanlisDegis(e, mi, m => { (m.testler || []).splice(+sira, 1) });
/** Kod bekleyen, fotoğraflı yanlışlar: [{e,m,i,k}] yeniden eskiye */
export const kodListesi = (exams, cfg) => exams.filter(e => (e.date || "") >= (cfg.fetihStart || "")).sort((a, b) => (b.date || "").localeCompare(a.date || "")).flatMap(e => e.mistakes.map((m, i) => ({ e, m, i, k: yanlisRef(e, i) })).filter(x => !x.m.hk && x.m.img));
/** Hata türleri: {sayi:{K,Y,İ,O,Z},toplam,kodsuz} */
export function hataTurleri(exams, cfg) {
  const sayi = Object.fromEntries(HATA_KODU.map(([k]) => [k, 0])); let toplam = 0, kodsuz = 0;
  exams.filter(e => (e.date || "") >= (cfg.fetihStart || "")).forEach(e => e.mistakes.forEach(m => { const a = +m.adet || 1; if (m.hk) { sayi[m.hk] = (sayi[m.hk] || 0) + a; toplam += a } else kodsuz += a }));
  return { sayi, toplam, kodsuz };
}

/* ---------- konular ---------- */
export const konuAnahtari = (kapsam, ders, grup) => `${kapsam}|${ders}|${grup}`;
export const konuDurumu = (cfg, kapsam, ders, grup) => (cfg.topics || {})[konuAnahtari(kapsam, ders, grup)];
export const durumSira = t => t ? KONU_DURUM.indexOf(t.s) : -1;
const grupSay = rows => {
  const g = { gY: 0, gB: 0, bY: 0, bB: 0, u: 0, tot: 0, done: 0 };
  for (const { e, m } of rows) {
    const a = adet0(m); g[(e.kind === "BRANS" ? "b" : "g") + (m.durum === "Yanlış" ? "Y" : "B")] += a; g.tot += a;
    if (m.tip === "BİLİNMEYEN KONU") g.u += a; if (m.calisma && m.calisma !== CALISMA[0]) g.done += a;
  }
  return g;
};
const konuSirala = L => L.sort((a, b) => b.tot - a.tot || (a.ders || "").localeCompare(b.ders || "", "tr"));
/**
 * Konu özeti. kapsam "TYT" genel TYT + bütün branşları, "AYT" yalnız AYT'yi toplar.
 * → [{ders,grup,gY,gB,bY,bB,u,tot,done,rows:[{e,m,i}],sc,t}] çok kaybettirenden aza
 */
export function konuOzeti(exams, cfg, kapsam) {
  const G = new Map();
  for (const e of exams.filter(e => kapsam === "AYT" ? e.kind === "AYT" : e.kind !== "AYT")) e.mistakes.forEach((m, i) => {
    const k = m.ders + "|" + m.grup; if (!G.has(k)) G.set(k, { ders: m.ders, grup: m.grup, rows: [] }); G.get(k).rows.push({ e, m, i });
  });
  return konuSirala([...G.values()].map(g => ({ ...g, ...grupSay(g.rows), sc: kapsam, t: konuDurumu(cfg, kapsam, g.ders, g.grup) })));
}
/** Konu özetini süzer ve yeniden sayar. s: {ders,tip,kod("-"=kodsuz),calisma,kaynak:"g"|"b",seriId,tur} */
export const konuSuz = (gruplar, s = {}) => konuSirala(gruplar.filter(g => !s.ders || g.ders === s.ders).map(g => {
  const rows = g.rows.filter(({ e, m }) => (!s.kod || (s.kod === "-" ? !m.hk : m.hk === s.kod)) && (!s.tip || m.tip === s.tip) && (!s.calisma || (m.calisma || CALISMA[0]) === s.calisma) && (!s.kaynak || (s.kaynak === "g") === (e.kind !== "BRANS")) && (!s.seriId || e.series === s.seriId) && (!s.tur || e.kind === s.tur));
  return { ...g, rows, ...grupSay(rows) };
}).filter(g => g.tot));
/** Kayıplar hangi durumdaki konulardan: {durum:[5 sayı], yok, toplam} */
export function kayipDagilimi(gruplar) { const durum = [0, 0, 0, 0, 0]; let yok = 0; gruplar.forEach(g => { const i = durumSira(g.t); if (i < 0) yok += g.tot; else durum[i] += g.tot }); return { durum, yok, toplam: topla(gruplar, g => g.tot) } }
/** Konu haritası: kaybı olmayan ama durumu yazılmış konular da girer. → [[ders,[grup…]]…] */
export function konuHaritasi(exams, cfg, kapsam) {
  const G = konuOzeti(exams, cfg, kapsam), var_ = new Set(G.map(g => g.ders + "|" + g.grup)), D = new Map();
  for (const [k, t] of Object.entries(cfg.topics || {})) { const [sc, ders, ...g] = k.split("|"), grup = g.join("|"); if (sc === kapsam && !var_.has(ders + "|" + grup)) G.push({ ders, grup, rows: [], ...grupSay([]), sc, t }) }
  G.forEach(g => D.set(g.ders, [...(D.get(g.ders) || []), g]));
  return [...D].sort((a, b) => topla(b[1], g => g.tot) - topla(a[1], g => g.tot));
}
/** Konu durumunu/notunu yazar. d: {s?,n?}; "" siler; ikisi de boşsa kayıt kalkar. → yeni config */
export function konuYaz(cfg, anahtar, d, bugun) {
  const c = kop(cfg), t = { ...(c.topics?.[anahtar] || {}) }; c.topics ||= {};
  for (const k of ["s", "n"]) if (k in d) { const v = (d[k] || "").trim(); if (v) t[k] = v; else delete t[k] }
  if (t.s || t.n) c.topics[anahtar] = { ...t, u: bugun }; else delete c.topics[anahtar]; return c;
}

/* ---------- Fetih ---------- */
export const testSayisi = m => (m.testler || []).length;
/** "Bilmiyorum" konusu mu? Konunun durumu varsa o, yoksa yanlışın "BİLİNMEYEN KONU" tipi belirler. */
export const fetihBilinmeyen = (m, e, cfg) => { const t = konuDurumu(cfg, e.kind === "AYT" ? "AYT" : "TYT", m.ders, m.grup); return t?.s ? t.s === "Bilmiyorum" : m.tip === "BİLİNMEYEN KONU" };
/** Bir yanlışın adedi dersin soru sayısını geçemez: "adet" kutusuna yazılmış bir soru numarası (1000) haritayı kilitlemesin. Kayıt değişmez. */
const adetSinirli = (m, e) => { const a = +m.adet || 1; return a > 1 ? Math.max(1, Math.floor(Math.min(a, +e.scores?.find(s => s.ders === m.ders)?.soru || 40))) : 1 };
/** Yanlışın haritadaki altıgen sayısı. Defterdeki 0; testi olmayan "Bilmiyorum" konusu 0; yoksa adet. */
export const fetihAdet = (m, e, cfg) => m.defter || (!testSayisi(m) && fetihBilinmeyen(m, e, cfg)) ? 0 : adetSinirli(m, e);
/** {t: altıgen, d: fethedilen} */
export function fetihSay(liste, cfg) { let t = 0, d = 0; liste.forEach(e => e.mistakes.forEach(m => { const a = fetihAdet(m, e, cfg); t += a; d += Math.min(a, testSayisi(m)) })); return { t, d } }
/** Haritaya giren denemeler, yeniden eskiye. kaynak: "hepsi" | "genel" | "brans" */
export const fetihListesi = (exams, cfg, kaynak = "hepsi") => exams.filter(e => e.date && e.date >= (cfg.fetihStart || "") && (kaynak === "hepsi" || (kaynak === "brans") === (e.kind === "BRANS")) && e.mistakes.some(m => fetihAdet(m, e, cfg) > 0)).sort((a, b) => b.date.localeCompare(a.date) || (b.no || 0) - (a.no || 0));
/** Dersler ve altıgenleri. Bölge sırası: dersin ilk göründüğü deneme. → [{ders,t,d,tamam,karolar:[{e,m,mi,k,on}]}] */
export function fetihBolgeleri(liste, cfg) {
  const G = new Map();
  for (const e of [...liste].sort(tariheGore)) e.mistakes.forEach((m, mi) => { const g = m.ders || "?"; if (!G.has(g)) G.set(g, []); const n = fetihAdet(m, e, cfg); for (let k = 0; k < n; k++) G.get(g).push({ e, m, mi, k, on: k < testSayisi(m) }) });
  return [...G].filter(([, L]) => L.length).map(([ders, karolar]) => { const d = karolar.filter(z => z.on).length; return { ders, karolar, t: karolar.length, d, tamam: d === karolar.length } });
}
/** {t,d,kalan,oran,hafta: son 7 gündeki test, bolgeTamam, bolge} */
export function fetihOzeti(exams, cfg, bugun, kaynak) {
  const L = fetihListesi(exams, cfg, kaynak), { t, d } = fetihSay(L, cfg), B = fetihBolgeleri(L, cfg), hb = gunEkle(bugun, -7); let hafta = 0;
  L.forEach(e => e.mistakes.forEach(m => (m.testler || []).forEach(z => { if (z.date > hb) hafta++ })));
  return { t, d, kalan: t - d, oran: t ? d / t : 0, hafta, bolge: B.length, bolgeTamam: B.filter(b => b.tamam).length };
}
export const ALTIGEN_YON = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // D, GD, GB, B, KB, KD
/** Bölgeleri bitişik altıgenlere yerleştirir: her bölgeye hucreler:[[q,r]…] ekler (karolar ile aynı sıra). */
export function fetihYerlesimi(bolgeler) {
  const dolu = new Set(), an = (q, r) => q + "," + r, uzak = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
  const komsu = ([q, r]) => ALTIGEN_YON.map(([a, b]) => [q + a, r + b]);
  const puan = (h, ek) => uzak(...h) - 10 * komsu(h).filter(x => dolu.has(an(...x)) || ek?.has(an(...x))).length;
  const enIyi = (H, ek) => { let en = null, p = Infinity; for (const h of H) { const x = puan(h, ek); if (x < p) { p = x; en = h } } return en };
  // Kapalı cebe düşen bölge sığmazsa orada başlamaz
  const sigar = (h, n) => { const g = new Set([an(...h)]), s = [h]; for (let i = 0; i < s.length && s.length < n; i++) for (const x of komsu(s[i])) if (!dolu.has(an(...x)) && !g.has(an(...x))) { g.add(an(...x)); s.push(x) } return s.length >= n };
  return bolgeler.map(b => {
    let bas = [0, 0];
    if (dolu.size) { const A = new Map(); for (const k of dolu) for (const h of komsu(k.split(",").map(Number))) if (!dolu.has(an(...h))) A.set(an(...h), h); const H = [...A.values()]; do { bas = enIyi(H); H.splice(H.indexOf(bas), 1) } while (!sigar(bas, b.t)) }
    const hucreler = [bas], benim = new Set([an(...bas)]), sinir = new Map(), ac = h => komsu(h).forEach(x => { const k = an(...x); if (!dolu.has(k) && !benim.has(k) && !sinir.has(k)) sinir.set(k, x) }); ac(bas);
    while (hucreler.length < b.t) { const h = enIyi(sinir.values(), benim); hucreler.push(h); benim.add(an(...h)); sinir.delete(an(...h)); ac(h) }
    benim.forEach(k => dolu.add(k)); return { ...b, hucreler };
  });
}
/** Koça gönderilecek test takibi metni */
export function fetihRaporu(exams, cfg, bugun, kaynak) {
  const L = fetihListesi(exams, cfg, kaynak), { t, d } = fetihSay(L, cfg);
  const S = [`Deneme yanlışları için test takibi (${tarihKisa(bugun)})`, `Toplam: ${d}/${t} yanlış için test çözüldü (%${t ? Math.round(d / t * 100) : 0})`, ""];
  L.forEach(e => {
    const s = fetihSay([e], cfg); S.push(`${e.kind === "BRANS" ? (seri(cfg, e.series)?.label || "") + " branş " + kisaAdi(e) : e.kind + " " + (kisaAdi(e) || "adsız deneme")}${tarihKisa(e.date) && ` (${tarihKisa(e.date)})`}: ${s.d}/${s.t}`);
    e.mistakes.forEach(m => { const n = fetihAdet(m, e, cfg), x = Math.min(n, testSayisi(m)); if (x < n) S.push(`  - Kalan: ${m.konu || m.grup || "Konusu yazılmamış"}${m.ders ? ` (${m.ders})` : ""} ${n - x} test`) });
  });
  return S.join("\n");
}

/* ---------- defter ---------- */
/** Bugün tekrar bekleyenler, en eskisi önce */
export const defterBekleyen = (defter, bugun) => defter.filter(q => !q.done && q.next && q.next <= bugun).sort((a, b) => a.next.localeCompare(b.next));
/** Doğru: 1-3-7-21 günlük sonraki kutu, dördüncüde öğrenildi. Yanlış: başa döner. */
export function defterTekrar(q, ok, bugun) {
  const c = kop(q); c.reviews = [...(c.reviews || []), { date: bugun, ok }];
  if (!ok) { c.box = 0; c.next = gunEkle(bugun, 1); return c }
  c.box = (c.box || 0) + 1; if (c.box >= DEFTER_ARALIK.length) { c.done = true; c.next = null } else c.next = gunEkle(bugun, DEFTER_ARALIK[c.box]); return c;
}
export const defterYeni = (alanlar, bugun) => ({ id: kimlik(), img: "", soruNo: "", sinav: "", ders: "", unite: "", konu: "", sinif: "", grup: "", durum: "Yanlış", kaynak: "", not: "", created: bugun, box: 0, next: gunEkle(bugun, 1), reviews: [], done: false, ...alanlar });
/** Kart kimliği sorudan türer: iki cihaz aynı soruyu çevrimdışı taşırsa aynı belgeye yazar. Kimliksiz eski soruda içerik ve kaçıncı eşi olduğu kullanılır. Kimlik başka bir sorunun kartındaysa sıradaki denenir */
const ozut = s => { let k = ""; for (let t = 0; t < 2; t++) { let a = 0xdeadbeef ^ t, b = 0x41c6ce57 ^ t; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); k += (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, "0").slice(-7) } return k };
export function kartKimligi(e, mi) {
  const M = e.mistakes, m = M[+mi], s = imza(m), kok = e.id + "\u0002" + (m.id || s + "\u0002" + M.slice(0, +mi).filter(x => !x.id && imza(x) === s).length);
  for (let n = 0; ; n++) { const k = ozut(n ? kok + "\u0002" + n : kok); if (!M.some((x, i) => i !== +mi && x.defter === k)) return k }
}
/** Yanlışı deftere taşır → {q, e}; ikisi birlikte yazılmalı, q yalnız o kimlikte kart yoksa. Zaten defterdeyse null. */
export function deftereTasi(e, mi, bugun) {
  const m = e.mistakes[+mi]; if (!m || m.defter) return null;
  const q = defterYeni({ id: kartKimligi(e, mi), not: m.not || "", img: m.img || "", soruNo: m.soruNo || "", sinav: e.kind === "AYT" ? "AYT" : "TYT", ders: m.ders || "", unite: m.grup || "", konu: m.konu || "", grup: m.grup || "", durum: m.durum || "Yanlış", kaynak: [e.kind === "BRANS" ? "Branş" : e.kind, kisaAdi(e), tarihKisa(e.date) && `(${tarihKisa(e.date)})`].filter(Boolean).join(" "), hk: m.hk || "", from: yanlisRef(e, mi) }, bugun);
  return { q, e: yanlisDegis(e, mi, x => { x.defter = q.id }) };
}
/** Defterden silinen soruyu gösteren denemeler (m.defter kaldırılmış): yazılırsa yanlış Fetih'e döner. */
export const defterBagiKaldir = (exams, qid) => exams.filter(e => e.mistakes.some(m => m.defter === qid)).map(e => { const c = kop(e); c.mistakes.forEach(m => { if (m.defter === qid) delete m.defter }); return c });

/* ---------- plan ---------- */
/** tek:true olan blok yalnız kendi gününde durur, sonraki günlere taşınmaz. */
/** O günün planı. Yoksa bugün ve sonrası için son planın blokları, bitmemiş olarak gelir (auto:true, kayıtlı değil). */
export function planGetir(planlar, gun, bugun) {
  const p = planlar.find(p => p.date === gun); if (p || gun < bugun) return p;
  const s = planlar.filter(p => p.date < gun && p.blocks?.some(b => !b.tek)).sort((a, b) => b.date.localeCompare(a.date))[0];
  return s && { date: gun, blocks: s.blocks.filter(b => !b.tek).map(b => ({ ...b, done: false })), ifthen: s.ifthen || "", auto: true };
}
export const planIsaretle = (p, blokId, done) => { const c = kop(p), b = c.blocks.find(x => x.id === blokId); if (b) b.done = done; return c };
/** Boş günün başlangıç planı */
export const planTaslak = gun => ({ date: gun, blocks: ["Geometri", "Branş (2 Bio + 1 Kim)", "AYT Matematik"].map(ders => ({ id: kimlik(7), ders, is: "", done: false })), ifthen: "" });
/** "Benzerlik s. 40–60 (1 sa)" → ["Benzerlik s. 40–60", "1 sa"] */
export const isSuresi = t => { const x = /^(.*?)\s*\(([^()]*\b(?:sa|dk))\)\s*$/.exec(t || ""); return x ? [x[1], x[2]] : [t || "", ""] };

/* ---------- ajanda ---------- */
const E = (d, s) => i => i.d === d && (s === "AYT" ? i.s === "AYT" : i.s !== "AYT");
export const AJANDA_DERS = [["TYT Matematik", i => E("Matematik")(i) || i.d === "Problem"], ["AYT Matematik", E("Matematik", "AYT")], ["Geometri", i => i.d === "Geometri"], ["TYT Fizik", E("Fizik")], ["AYT Fizik", E("Fizik", "AYT")], ["TYT Kimya", E("Kimya")], ["AYT Kimya", E("Kimya", "AYT")], ["TYT Biyoloji", E("Biyoloji")], ["AYT Biyoloji", E("Biyoloji", "AYT")], ["Türkçe", i => i.d === "Türkçe" || i.d === "Paragraf"], ["Sosyal", i => ["Coğrafya", "Sosyal", "Tarih", "Felsefe"].includes(i.d)]];
/** Kaydın AJANDA_DERS sırası; ders değilse -1 */
export const ajandaDersi = i => AJANDA_DERS.findIndex(([, f]) => f(i));
export const gunSoru = g => g.soruTop != null ? g.soruTop : g.soruCalc || 0;
const dersToplam = L => { const v = AJANDA_DERS.map(() => 0); L.forEach(g => g.items.forEach(i => { const k = ajandaDersi(i); if (k >= 0) v[k] += (+i.soru || 0) + (+i.brans || 0) })); return v };
/** {ws,we,so: soru,vi: video/koçluk dk,mi: toplam dk,avg: günlük ort dk,n: kayıtlı gün} */
export function haftaOzeti(log, ws) {
  const L = log.filter(d => haftaBasi(d.date) === ws), mi = topla(L, d => d.min || 0);
  return { ws, we: gunEkle(ws, 6), so: topla(L, gunSoru), vi: topla(L, d => d.videoTop || d.dkCalc || 0), mi, avg: Math.round(mi / 7), n: L.length };
}
/** Koça gönderilen hafta metni */
export function haftaMetni(w) {
  const a = tarihUzun(w.ws), b = tarihUzun(w.we), ayni = a.split(" ")[1] === b.split(" ")[1];
  return `Hafta Özeti (${ayni ? a.split(" ")[0] : a}-${b}):\nToplam Soru Sayısı: ${binlik(w.so)} Soru\nToplam Video/Koçluk Dakikası: ${binlik(w.vi)} Dakika\nToplam Saat: ${sureUzun(w.mi)}\nGünlük Ortalama Çalışma: ${sureUzun(w.avg)}`;
}
/** Kayıtlı haftalar, eskiden yeniye: haftaOzeti + dersler[11] */
export const haftalar = log => [...new Set(log.map(d => haftaBasi(d.date)))].sort().map(ws => ({ ...haftaOzeti(log, ws), dersler: dersToplam(log.filter(d => haftaBasi(d.date) === ws)) }));
/** Ajanda ekranının sayıları */
export function ajandaOzeti(log, bugun) {
  const L = [...log].sort((a, b) => a.date.localeCompare(b.date)), calis = L.filter(d => !d.off && d.min), y = gunEkle(bugun, -7), o = gunEkle(bugun, -14);
  const son = L.filter(d => d.date > y), once = L.filter(d => d.date > o && d.date <= y), dk = X => topla(X, d => d.min || 0), so = X => topla(X, gunSoru), bol = Math.max(1, calis.length);
  return {
    gun: L.length, calisilan: calis.length, bos: L.filter(d => d.off || !d.min).length, dk: dk(L), soru: so(L), gunlukDk: Math.round(dk(calis) / bol), gunlukSoru: Math.round(so(L) / bol),
    son7: { dk: dk(son), soru: so(son) }, onceki7: { dk: dk(once), soru: so(once) }, rekor: L.reduce((a, d) => (d.min || 0) > (a?.min || 0) ? d : a, null), dersler: dersToplam(L),
  };
}
/** Genel deneme günleri (grafikte işaretlenir) */
export const denemeGunleri = (exams, log) => new Set([...exams.filter(e => e.kind !== "BRANS" && e.date).map(e => e.date), ...log.filter(d => d.items.some(i => i.tur === "deneme" && i.soru >= 80)).map(d => d.date)]);
/** Enerji seçimi için o günün kaydı (yoksa boş gün) */
export const enerjiVer = (kayit, gun, v) => ({ ...(kayit ? kop(kayit) : { date: gun, lines: [], items: [], min: null, soruTop: null, videoTop: null, off: false, note: "" }), enerji: v });

/* ---------- şimdi ne çalışayım ---------- */
// Alışkanlık sırası; ikinci alan ajandadaki karşılığı
const ALISKANLIK = [["Geometri", "Geometri"], ["Defter tekrarı"], ["Branş (2 Bio + 1 Kim)", "TYT Biyoloji"], ["AYT Matematik", "AYT Matematik"], ["Problem", "TYT Matematik"], ["TYT Fizik", "TYT Fizik"], ["AYT Fizik", "AYT Fizik"], ["AYT Kimya", "AYT Kimya"], ["Coğrafya", "Sosyal"], ["AYT Biyoloji", "AYT Biyoloji"], ["TYT Matematik", "TYT Matematik"], ["Fetih testi"], ["Sosyal branş", "Sosyal"], ["Dil bilgisi", "Türkçe"], ["Türkçe / Paragraf", "Türkçe"]];
/** Önce plandaki bitmemiş bloklar, plan yoksa ya da bittiyse alışkanlık sırası. → [{ders,is,neden,blokId?}] */
export function oneriler({ exams, cfg, log, planlar, defter }, bugun) {
  const p = planGetir(planlar, bugun, bugun), acik = (p?.blocks || []).filter(b => !b.done);
  if (acik.length) return acik.map((b, i) => ({ ders: b.ders, is: b.is || "", blokId: b.id, neden: i ? "Plandan başka bir ders." : "Planda sıradaki ders." }));
  const biten = new Set((p?.blocks || []).map(b => b.ders)), yapilan = new Set((log.find(d => d.date === bugun)?.items || []).map(i => AJANDA_DERS[ajandaDersi(i)]?.[0]));
  const dn = defterBekleyen(defter, bugun).length, fn = fetihOzeti(exams, cfg, bugun).kalan;
  return ALISKANLIK.filter(([d, a]) => !biten.has(d) && !(a && yapilan.has(a)) && (d !== "Defter tekrarı" || dn) && (d !== "Fetih testi" || fn))
    .map(([ders]) => ({ ders, is: "", neden: ders === "Defter tekrarı" ? `${dn} soru bugün tekrar bekliyor.` : ders === "Fetih testi" ? `${fn} yanlış test bekliyor.` : "" }));
}
