// CORPUS 2 — ders adı → renk anahtarı ve kısa yazımlar. Renk yalnız dersi anlatır, yanında hep ad ya da sayı durur.
import { ham } from "./html.js";
import { isSuresi, tarihUzun } from "./core.js";
const R = [[/branş.*bio/i, "brs"], [/geometri/i, "geo"], [/matematik|problem/i, "mat"], [/fizik/i, "fiz"], [/kimya/i, "kim"], [/biyoloji/i, "biy"], [/türkçe|paragraf|dil bilgisi/i, "tur"], [/tarih|coğrafya|felsefe|din|sosyal/i, "sos"]];
/** "AYT Matematik" → "mat". Dersi olmayan işler (Defter tekrarı, Deneme) → "yok" (gri). "Branş (2 Bio + 1 Kim)" → "brs" (2/3 yeşil, 1/3 turuncu). */
export const dersKod = ad => R.find(([r]) => r.test(ad || ""))?.[1] || (/^(mat|geo|fiz|kim|biy|tur|sos|brs|yok)$/.test(ad) ? ad : "yok");
/** Öğeye ders rengini veren özellik: <li ${dn(ders)}>. İçinde var(--c) dolu renk, var(--k) koyu zemin, var(--ck) çerçeve. */
export const dn = ad => ham(`data-d="${dersKod(ad)}"`);
/** Plan adını ekrana yazar: "Branş (2 Bio + 1 Kim)" → ["Branş","2 Bio + 1 Kim"] */
export const planAdi = ders => { const m = /^(.*?)\s*\((.*)\)$/.exec(ders || ""); return m ? [m[1], m[2]] : [ders || "", ""] };
/** İki günü tek ada sığdırır: "14–20 Aralık", "30 Kasım – 6 Aralık" */
export const aralikYaz = (a, b) => { const x = tarihUzun(a), y = tarihUzun(b), m = x.split(" "); return y.endsWith(" " + m.slice(1).join(" ")) ? `${m[0]}–${y}` : `${x} – ${y}` };
/** Yanlışın konu adı; eski kayıtta biri boş olabilir */
export const konuAdi = m => m.grup || m.konu || "Konu yok";
/** "1.5 sa" → "1,5 sa" (yalnız görünüşte) */
export const blokSuresi = b => (isSuresi(b.is || "")[1] || "").replace(/(\d)\.(\d)/g, "$1,$2");
