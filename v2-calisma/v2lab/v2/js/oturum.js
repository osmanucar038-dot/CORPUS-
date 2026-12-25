// CORPUS 2 — çalışma oturumu. Tek motor: plan tiki, ajanda satırı, toplam süre, seans kaydı ve Fetih testi aynı adımda yazılır, tek "Geri al" hepsini geri alır.
// Süre hep saatten hesaplanır (başlangıç damgası + duraklar), sayaçtan değil; kilit, yenileme ve başka cihaz sayıyı bozmaz.
import { db, v2, bugun, exams as examAl, log as logAl, seans as seansAl, planlar as planAl } from "./ortak.js";
import { gunEkle, kimlik, planGetir, planIsaretle, testEkle, yanlisYeri, konuYaz, isSuresi } from "./core.js";
import { gunaEkle } from "./ajanda-metin.js";

export const UZUN_DK = 240, KISA_MS = 60e3, VARSAYILAN_DK = 40;

/* ---------- saf hesap ---------- */
export const gecenMs = (s, t = Date.now()) => { const son = s.duraklar?.at(-1), bit = son && son[1] == null ? son[0] : t; return Math.max(0, bit - s.bas - (s.duraklar || []).reduce((a, [x, y]) => a + (y == null ? 0 : y - x), 0)) };
export const duruyor = s => !!s?.duraklar?.length && s.duraklar.at(-1)[1] == null;
/** Ekranda görünen bütün sayılar: {gecen, kalan, fazla, oran 0–1, bitis:Date, son1:bool (son dakika), saniye} */
export function sayilar(s, t = Date.now()) {
  const ms = gecenMs(s, t), kalanMs = s.hedefDk * 6e4 - ms;
  return { gecen: Math.floor(ms / 6e4), kalan: Math.max(0, Math.ceil(kalanMs / 6e4)), fazla: kalanMs < 0 ? Math.floor(-kalanMs / 6e4) : 0, bitti: kalanMs <= 0, oran: Math.min(1, ms / (s.hedefDk * 6e4)), bitis: new Date(t + Math.max(0, kalanMs)), son1: kalanMs > 0 && kalanMs <= 6e4, saniye: Math.max(0, Math.ceil(kalanMs / 1e3)) };
}
/** "(1.5 sa)" | "1 sa 30 dk" | "45 dk" → dakika | 0 */
export const metinDk = t => { const x = String(t || "").replace(/,/g, "."); const sa = /(\d+(?:\.\d+)?)\s*sa/.exec(x), dk = /(\d+)\s*dk/.exec(x); return Math.round((sa ? +sa[1] * 60 : 0) + (dk ? +dk[1] : 0)) };
/** Plan bloğunun dakikası; yazılmamışsa 0 */
export const blokDk = b => metinDk(isSuresi(b?.is || "")[1]);

// Plan adı → ajanda satırındaki yazım. Eski ayrıştırıcının tanıdığı biçimler.
const SATIR = { "Geometri": "Geo", "Problem": "Problem", "Türkçe / Paragraf": "Paragraf", "Türkçe": "Türkçe", "Dil bilgisi": "Türkçe", "Sosyal branş": "Sosyal", "Coğrafya": "Coğrafya", "Tarih": "Sosyal", "Felsefe": "Sosyal", "Din Kültürü": "Sosyal", "Matematik": "Mat", "Fizik": "Fizik", "Kimya": "Kim", "Biyoloji": "Bio" };
// "Branş (3 Kim)" tek derstir: "Tyt Kim branş". Çok dersli blokta sayılar ders ders bilinmez; adlar ayraçta kalır: "Branş (45dk 2 Bio + 1 Kim)".
const bransEki = ders => { const m = /^Branş\s*\((.+)\)\s*$/.exec(ders); return m ? m[1].trim() : "" };
const satirAdi = (ders, sc) => { if (/^Branş/.test(ders)) { const t = /^\d*\s*(\p{L}+)$/u.exec(bransEki(ders))?.[1], a = t && Object.entries(SATIR).find(([d, x]) => [d, x].some(z => z.toLocaleLowerCase("tr") === t.toLocaleLowerCase("tr")))?.[1]; return a ? satirAdi_(a, sc) + " branş" : "Branş" } const m = /^(TYT|AYT) (.+)$/.exec(ders); if (m) return (m[1] === "AYT" ? "Ayt " : "Tyt ") + (SATIR[m[2]] || m[2]); const a = SATIR[ders]; if (!a) return ""; return satirAdi_(a, sc) };
const satirAdi_ = (a, sc) => ["Mat", "Fizik", "Kim", "Bio"].includes(a) ? (sc === "AYT" ? "Ayt " : "Tyt ") + a : a;
/** Oturumun ajanda satırı; "" ise yalnız toplam süre artar. n: {dk,soru,y,b} */
export function ajandaSatiri(s, n) {
  // "+ dk" ajandada konu ve video dakikasıdır; sorusu yazılmayan soru oturumunun süresi ayraçta durur
  if (s.tur === "defter") return `${n.soru ? n.soru + " " : ""}Defter (${n.dk}dk)`;
  if (s.tur === "analiz") return `Deneme analizi + ${n.dk}dk`;
  const ad = satirAdi(s.ders, s.sc), ek = ad === "Branş" ? bransEki(s.ders) : ""; if (!ad) return "";
  if (ek) return `${n.soru ? n.soru + " " : ""}${ad} (${[n.dk + "dk", ek, n.soru && n.y && n.y + "Y", n.soru && n.b && n.b + "B"].filter(Boolean).join(" ")})`;
  if (!n.soru) return s.tur === "konu" ? `${ad} + ${n.dk}dk` : `${ad} (${n.dk}dk)`;
  return `${n.soru} ${ad} (${[n.dk + "dk", n.y && n.y + "Y", n.b && n.b + "B"].filter(Boolean).join(" ")})`;
}
/** Dakikası ajandanın konu/video toplamına giren oturum */
export const konuDakikasi = (s, n) => s.tur === "konu" && !+n.soru;
export { gunaEkle };

/* ---------- canlı oturum ---------- */
/**
 * Süren oturum ya da null.
 * {id, bas(ms), duraklar:[[ms,ms|null]], hedefDk, tur:"soru"|"konu"|"karisik"|"fetih"|"defter"|"brans"|"analiz", sc:"TYT"|"AYT"|"", ders, konu: "TYT|Fizik|Optik"|"", plan: blokId|"", gun, ref:"eid|mi"|"", hedefSoru: ref sorusunun başlangıçtaki kopyası}
 */
export const aktif = () => v2().sayac || null;
// Depo yerel öncelikli ve kalıcıdır (IndexedDB + acil kayıt); ayrıca kopya tutulmaz. Geri alma yığınına girmez.
const koy = s => { db.toplu("", tx => tx.guncelle("meta", "v2", d => ({ ...d, sayac: s }), { taslak: {} }), { gecmissiz: true }); return s };
/** ref sorusunun kopyası: denemeden soru silinip sıra kayarsa test yine doğru soruya yazılır (yanlisYeri) */
const hedefSoru = ref => { const [eid, mi] = ayirRef(ref || ""), m = examAl().find(e => e.id === eid)?.mistakes?.[mi]; return m ? { hedefSoru: Object.fromEntries(["id", "ders", "grup", "konu", "durum", "soruNo", "img"].filter(k => m[k] != null).map(k => [k, m[k]])) } : {} };
/** Başlatır. Süren oturum varsa null döner; önce sor: `X sürüyor. Bitirip geçilsin mi?` */
export function basla(o) {
  if (aktif()) return null;
  return koy({ id: "s" + kimlik(9), bas: Date.now(), duraklar: [], tur: "soru", sc: /^AYT/.test(o.ders) ? "AYT" : "TYT", konu: "", plan: "", ref: "", gun: bugun(), ...o, ...hedefSoru(o.ref), hedefDk: Math.max(1, Math.round(o.hedefDk || VARSAYILAN_DK)) });
}
const degis = f => { const s = aktif(); if (!s) return null; const c = structuredClone(s); f(c); return koy(c) };
export const duraklat = () => degis(s => { if (!duruyor(s)) s.duraklar.push([Date.now(), null]) });
export const surdur = () => degis(s => { if (duruyor(s)) s.duraklar.at(-1)[1] = Date.now() });
/** Hedef dakikayı değiştirir (+10 dk) */
export const hedefYap = dk => degis(s => { s.hedefDk = Math.max(1, Math.round(dk)) });
/** Unutulan başlangıcı düzeltir: geçen süre dk olur */
export const gecenYap = dk => degis(s => { s.bas -= dk * 6e4 - gecenMs(s) });
/** Yazmadan kapatır. etiket verilirse geri alma kimliği döner; ⌘Z ve "…" ile de geri gelir, süresi o andaki dakikada durmuş olarak */
export function vazgec(s = aktif(), etiket = "") { if (!s) return null; if (!etiket) return kapat(s); dondur(s); return db.toplu(etiket, tx => tx.guncelle("meta", "v2", kapali(s), { taslak: {} })) }
const dondur = s => { const a = aktif(); if (a?.id === s.id && !duruyor(a)) duraklat() };
export const geriKoy = s => s.yarim ? v2Koy(d => ({ ...d, yarim: [...(d.yarim || []).filter(x => x.id !== s.id), ham(s)] })) : koy(s);
const ham = ({ yarim, ...s }) => s, v2Koy = f => db.toplu("", tx => tx.guncelle("meta", "v2", f, { taslak: {} }), { gecmissiz: true });
/** Oturumu listeden düşürür: sürüyorsa sayaçtan, yarım kaldıysa yarım listesinden. Başka oturum sürüyorsa ona dokunmaz. */
const kapat = s => v2Koy(kapali(s)), kapali = s => (d => { const y = { ...d }; if (d.sayac?.id === s.id) y.sayac = null; if (d.yarim) { y.yarim = d.yarim.filter(x => x.id !== s.id && !yazildi(x.id)); if (!y.yarim.length) delete y.yarim } return y });
const yazildi = id => seansAl().some(g => g.list?.some(x => x.id === id));
/**
 * İki cihazda aynı anda süren oturumlardan geride kalanlar (birles.js v2Birlestir). Süreleri sabittir.
 * Seans kaydı olan ve 1 dakikadan kısa olan gösterilmez. → [{…oturum, yarim:true}]
 */
export const yarimlar = () => (v2().yarim || []).filter(s => s?.id && s.bas && s.id !== aktif()?.id && !yazildi(s.id) && gecenMs(s) >= KISA_MS).map(s => ({ ...s, yarim: true }));

/**
 * Oturumu yazar ve kapatır. n: {dk, soru|null, y|null, b|null, konuDurum?}
 * plan tiki + ajanda + seans + (fetih ise) test, tek adım. → {geri, satir} | {kisa:true} (1 dakikadan kısa, yazılmadı)
 */
export function bitir(s, n) {
  if (!n.dk) { kapat(s); return { kisa: true } }
  const satir = ajandaSatiri(s, n), gun = s.gun || bugun(), soru = +n.soru || 0;
  dondur(s); // sonradan geri alınırsa (⌘Z) süre bittiği andaki dakikada durur
  const geri = db.toplu(etiketi(s), tx => {
    tx.guncelle("meta", "v2", kapali(s), { taslak: {} }); // aynı adımda: geri alınca oturum da geri gelir
    tx.yaz("log", gun, gunaEkle(tx.al("log", gun), gun, satir, { dk: n.dk, soru, konu: konuDakikasi(s, n), id: s.id }));
    tx.guncelle("seans", gun, d => ({ ...d, list: [...(d.list || []), { id: s.id, bas: new Date(s.bas).toISOString(), dk: n.dk, tur: s.tur, sc: s.sc, ders: s.ders, konu: s.konu || "", soru: n.soru ?? null, y: n.y ?? null, b: n.b ?? null, plan: s.plan || "", ref: s.ref || "" }] }), { taslak: { date: gun, list: [] } });
    if (s.plan) { const { auto, ...t } = planGetir(planAl(), gun, gun) || {}; if (t.blocks) tx.guncelle("plan", gun, p => planIsaretle(p, s.plan, true), { taslak: t }) }
    if (s.ref) { const [eid, mi] = ayirRef(s.ref); tx.guncelle("exams", eid, e => { const i = yanlisYeri(e, mi, s.hedefSoru); return i < 0 ? e : testEkle(e, i, { id: "t" + s.id, date: bugun(), d: n.soru == null ? null : Math.max(0, soru - (+n.y || 0) - (+n.b || 0)), y: n.y ?? null, b: n.b ?? null }) }) }
    if (n.konuDurum && s.konu) tx.guncelle("meta", "config", c => konuYaz(c, s.konu, { s: n.konuDurum }, bugun()), { taslak: {} });
  });
  return { geri, satir };
}
/** Süre tutmadan bitti: yalnız plan tiki. → geri alma kimliği */
export function planTiki(gun, blokId, done, etiket) { const { auto, ...t } = planGetir(planAl(), gun, gun) || {}; return t.blocks ? db.guncelle("plan", gun, p => planIsaretle(p, blokId, done), { taslak: t, etiket }) : null }
export const ayirRef = r => { const i = r.lastIndexOf("|"); return [r.slice(0, i), +r.slice(i + 1)] };
const etiketi = s => (s.konu ? s.konu.split("|")[2] : s.ders) + (s.tur === "fetih" ? " fethedildi" : " kaydedildi");

/**
 * Alışılmış soru sayısı: son 60 günde aynı dersin dakika başına soru ortancası × geçen süre, 5'e yuvarlanır. Veri yoksa null.
 * Yalnız SOLUK öneri olarak gösterilir; dokunulmadan kaydedilmez.
 */
export function soruOnerisi(s, dk) {
  if (s.tur === "fetih") return null; const g0 = gunEkle(bugun(), -60), H = [];
  seansAl().forEach(d => d.date >= g0 && d.list?.forEach(x => { if (x?.ders === s.ders && +x.soru && +x.dk) H.push(x.soru / x.dk) }));
  if (H.length < 3) { const a = satirAdi(s.ders, s.sc).toLocaleLowerCase("tr"); logAl().forEach(d => d.date >= g0 && d.items?.forEach(i => { const sr = +i?.sure || 0; if (a && +i?.soru && sr && String(i.raw || "").toLocaleLowerCase("tr").includes(a)) H.push(i.soru / sr) })) }
  if (H.length < 3) return null; H.sort((a, b) => a - b); return Math.max(5, Math.round(H[H.length >> 1] * dk / 5) * 5);
}
