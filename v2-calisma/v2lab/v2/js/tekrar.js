// CORPUS 2 — defter tekrar takvimi. Saf modül. İlk dört adım eski uygulamayla birebir (core.defterTekrar).
// Dördüncü doğrudan sonra eski uygulama done:true,next:null yazar; geç adımlar ek alanda durur: gec:{adim,next}.
// Kural kaynağı: arastirma.md 1, 2, 7.
import { defterTekrar, gunEkle } from "./core.js";

export const GEC_ARALIK = [30, 45];       // 4. doğrudan sonra
export const SON_PENCERE = [21, 10];      // sınavdan kaç gün önce: son kontrol
export const GUNLUK_SINIR = 10;

const pencere = sinav => [gunEkle(sinav, -SON_PENCERE[0]), gunEkle(sinav, -SON_PENCERE[1])];
/** Kartın sıradaki tekrar günü ya da null (bitti). sinav: "YYYY-AA-GG" */
export function sonrakiGun(q, sinav) {
  if (!q.done) return q.next || null;
  if (q.gec) return q.gec.next;
  // Eski uygulamada bitmiş kart: son tekrardan 30 gün sonra bir kez daha gelir
  const son = (q.reviews || []).at(-1)?.date; return son ? pencereye(gunEkle(son, GEC_ARALIK[0]), sinav) : null;
}
// Pencereye denk gelen ya da onu geçen tekrar doğrudan pencerenin başına konur
function pencereye(gun, sinav) { const [bas, bit] = pencere(sinav); return gun < bas ? gun : gun <= bit ? gun : bas }
/** Bugün bekleyenler: en eskisi önce */
export const bekleyenler = (defter, bugun, sinav) => defter.map(q => [sonrakiGun(q, sinav), q]).filter(([g]) => g && g <= bugun).sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]);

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

/** Tekrar sonucu → yeni kart. Yanlış: ertesi gün, baştan. */
export function tekrarla(q, ok, bugun, sinav) {
  if (!q.done) {
    const c = defterTekrar(q, ok, bugun);
    if (c.done) c.gec = { adim: 0, next: pencereye(gunEkle(bugun, GEC_ARALIK[0]), sinav) }; else delete c.gec;
    return c;
  }
  const c = structuredClone(q); c.reviews = [...(c.reviews || []), { date: bugun, ok }];
  if (!ok) { delete c.gec; return Object.assign(c, { done: false, box: 0, next: gunEkle(bugun, 1) }) }
  const adim = (q.gec?.adim ?? 0) + 1, [bas] = pencere(sinav);
  // Pencerenin içinde doğru yapıldıysa son kontrol de bitti
  c.gec = { adim, next: bugun >= bas ? null : adim < GEC_ARALIK.length ? pencereye(gunEkle(bugun, GEC_ARALIK[adim]), sinav) : bas };
  return c;
}
/** Adım izi için: {adim: 0–7, toplam: 7}. 4 eski basamak, 2 geç adım, 1 son kontrol */
export const adimIzi = q => ({ adim: !q.done ? q.box || 0 : q.gec ? (q.gec.next === null ? 7 : 4 + q.gec.adim) : 4, toplam: 7 });
/** Kart benzer soruya hazır mı (7. gün adımından sonra, son iki tekrar doğru) — Kural 7 */
export const benzerZamani = q => (q.box || 0) >= 2 && !(q.reviews || []).slice(-2).some(r => !r.ok);
