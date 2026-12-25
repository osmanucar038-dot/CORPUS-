// CORPUS 2 — defter tekrar takvimi. Saf modül. İlk dört adım eski uygulamayla birebir (core.defterTekrar).
// Dördüncü doğrudan sonra eski uygulama done:true,next:null yazar; geç adımlar ek alanda durur: gec:{adim,next}.
// Kural kaynağı: arastirma.md 1, 2, 7.
import { defterTekrar, gunEkle } from "./core.js";

export const GEC_ARALIK = [30, 45];       // 4. doğrudan sonra
export const SON_PENCERE = [21, 10];      // sınavdan kaç gün önce: son kontrol
export const GUNLUK_SINIR = 10;

const pencere = sinav => [gunEkle(sinav, -SON_PENCERE[0]), gunEkle(sinav, -SON_PENCERE[1])];
// Sınav gününe ve sonrasına tekrar konmaz: sınav öne alındıysa kart pencereye çekilir. Kayıt değişmez
const sigdir = (gun, q, sinav, bugun) => { if (!gun || gun < sinav) return gun || null; const son = (q.reviews || []).at(-1)?.date || q.created; return son && bugun < sinav ? pencereye(gun, sinav, son) : null };
/** Kartın sıradaki tekrar günü ya da null (bitti). sinav: "YYYY-AA-GG". bugun verilirse sınavdan sonra yeni tekrar çıkmaz */
export function sonrakiGun(q, sinav, bugun = "") {
  if (!q.done) return sigdir(q.next, q, sinav, bugun);
  if (q.gec) return sigdir(q.gec.next, q, sinav, bugun);
  // Eski uygulamada bitmiş kart: son tekrardan 30 gün sonra bir kez daha gelir
  const son = (q.reviews || []).at(-1)?.date; return son && son < pencere(sinav)[0] ? pencereye(gunEkle(son, GEC_ARALIK[0]), sinav, son) : null;
}
// Pencereyi geçen tekrar pencerenin başına konur; pencere başladıysa sonuna. Ona da geç kalındıysa yeni tekrar yoktur.
// Sonuç hep bugünden sonra, sınavdan öncedir.
function pencereye(gun, sinav, bugun) { const [bas, bit] = pencere(sinav); return gun <= bit ? gun : bas > bugun ? bas : bit > bugun ? bit : null }
/** Bugün bekleyenler: en eskisi önce */
export const bekleyenler = (defter, bugun, sinav) => defter.map(q => [sonrakiGun(q, sinav, bugun), q]).filter(([g]) => g && g <= bugun).sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]);

/**
 * Günün oturumu: en çok n soru. Önce son tekrarında yanlış yapılanlar, sonra en eskiler;
 * ardışık iki soru aynı konudan gelmez, aynı dersin başka konusu yan yana gelir (karışık set).
 */
export function oturumSirasi(liste, n = GUNLUK_SINIR) {
  const yanlis = q => (q.reviews || []).at(-1)?.ok === false ? 0 : 1;
  const H = [...liste].sort((a, b) => yanlis(a) - yanlis(b)).slice(0, n), son = [], konu = q => q.grup || q.konu || q.id;
  while (H.length) {
    const o = son.at(-1); let i = o ? H.findIndex(q => q.ders === o.ders && konu(q) !== konu(o)) : 0;
    if (i < 0) i = H.findIndex(q => konu(q) !== konu(o)); if (i < 0) i = 0;
    son.push(H.splice(i, 1)[0]);
  }
  return son;
}

/** Tekrar sonucu → yeni kart. Yanlış: ertesi gün, baştan. Son pencerede (ve sonrasında) doğru: son kontrol, kart biter. */
export function tekrarla(q, ok, bugun, sinav) {
  const yarin = gunEkle(bugun, 1), [bas] = pencere(sinav);
  if (!q.done) {
    const c = defterTekrar(q, ok, bugun); delete c.gec;
    if (ok && bugun >= bas) return Object.assign(c, { done: true, next: null, gec: { adim: 0, next: null } });
    if (c.done) c.gec = { adim: 0, next: pencereye(gunEkle(bugun, GEC_ARALIK[0]), sinav, bugun) };
    else c.next = ok ? pencereye(c.next, sinav, bugun) : yarin < sinav ? yarin : null;
    return c;
  }
  const c = structuredClone(q); c.reviews = [...(c.reviews || []), { date: bugun, ok }];
  if (!ok) { delete c.gec; return Object.assign(c, { done: false, box: 0, next: yarin < sinav ? yarin : null }) }
  const adim = (q.gec?.adim ?? 0) + 1;
  // Pencerenin içinde doğru yapıldıysa son kontrol de bitti
  c.gec = { adim, next: bugun >= bas ? null : adim < GEC_ARALIK.length ? pencereye(gunEkle(bugun, GEC_ARALIK[adim]), sinav, bugun) : bas };
  return c;
}
/**
 * Adım izi: 4 eski basamak, 2 geç adım, 1 son kontrol. dolu[i]: o adım gerçekten geçildi. Sınava az kala doğru yapılan kartta
 * aradaki adımlar atlanır: yalnız geçilenler ve Son dolar. adim: dolu adım sayısı, sira: beklenen adımın yeri (bittiyse -1)
 */
export function adimIzi(q) {
  const kutu = Math.max(0, Math.min(4, +q.box || 0)), son = !!q.done && q.gec?.next === null, gec = !q.done ? 0 : Math.max(0, Math.min(2, (q.gec?.adim || 0) - (son ? 1 : 0))), eski = q.done && !son ? 4 : kutu;
  const dolu = Array.from({ length: 7 }, (_, i) => i < 4 ? i < eski : i < 6 ? i - 4 < gec : son); return { dolu, adim: dolu.filter(Boolean).length, toplam: 7, sira: son ? -1 : dolu.indexOf(false) };
}
/** Kart benzer soruya hazır mı (7. gün adımından sonra, son iki tekrar doğru) — Kural 7 */
export const benzerZamani = q => (q.box || 0) >= 2 && !(q.reviews || []).slice(-2).some(r => !r.ok);
