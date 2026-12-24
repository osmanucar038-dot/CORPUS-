// Oturum ekranı — ders rengi aşağıdan yükselir, rakam kalan dakikadır. SAHİBİ: seans mühendisi. CSS: css/seans.css.
// Dışa açılan: oturumBitir(). İskelet: süre, duraklat, bitir akışı uçtan uca çalışır.
import { html, simge, dn, bildir, sayfaAc, sayac, planAdi, bos } from "../ui.js"; import { git, yerel, yenile } from "../ortak.js"; import * as O from "../oturum.js";
const saatYaz = d => `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`, kisMi = () => yerel.al("kis") ?? (new Date().getHours() >= 21 || new Date().getHours() < 6);
const kat = (s, n, dolu) => { const [a, b] = planAdi(s.ders), dur = O.duruyor(s); return html`<div class="kat${dolu ? " dolu" : ""}" ${dolu ? "aria-hidden=true" : ""}>${dolu ? html`<p class="lt">${s.konu ? s.konu.split("|")[2] : a}</p>` : html`<h1>${s.konu ? s.konu.split("|")[2] : a}</h1>`}<p class="bit num">${b || (s.konu ? s.ders : "")}${b || s.konu ? " · " : ""}${n.bitti ? "Süre doldu" : "Bitiş " + saatYaz(n.bitis)}</p><div class="say">${n.bitti ? n.fazla : n.son1 ? n.saniye : n.kalan}</div><p class="bir">${dur ? "Durdu" : n.bitti ? "dk fazladan" : n.son1 ? "sn kaldı" : "dk kaldı"}</p></div>` };
export default {
  ciz() {
    const s = O.aktif(); if (!s) return { baslik: "Oturum", geri: "#/bugun", geriHep: true, ana: bos("Süren oturum yok.", "Bugün'e dön", "git", { h: "#/bugun" }) }; const n = O.sayilar(s);
    return { baslik: planAdi(s.ders)[0], tam: true, geri: "#/bugun", ana: html`<div class="otr${kisMi() ? " kis" : ""}" ${dn(s.ders)} style="--p:${n.oran.toFixed(4)}">${kat(s, n, false)}${kat(s, n, true)}<div class="dgr"><button type="button" class="d" data-is="oturum-bitir">Bitir</button><button type="button" class="d" data-is="dur">${O.duruyor(s) ? "Sürdür" : "Duraklat"}</button></div><div class="sg-ust"><button type="button" class="yuv" data-is="kis" aria-label="${kisMi() ? "Parlat" : "Karart"}">${simge(kisMi() ? "gunes" : "ay")}</button><button type="button" class="yuv" data-is="git" data-h="#/bugun" aria-label="Küçült">${simge("asagi")}</button></div></div>` };
  },
  isler: { dur() { O.duruyor(O.aktif()) ? O.surdur() : O.duraklat() }, kis() { yerel.koy("kis", !kisMi()) } },
  vur() { yenile() },
};
export function oturumBitir() {
  const s = O.aktif(); if (!s) return; const gecen = O.sayilar(s).gecen; if (gecen < 1) { O.bitir(s, { dk: 0 }); bildir("1 dakikadan kısa. Yazılmadı."); git("#/bugun"); return }
  sayfaAc({ ad: "oturum-" + s.id, baslik: "Oturumu bitir", durum: { dk: gecen, soru: null, y: null, b: null }, dolu: () => false, gecerli: d => !d.dk ? "Dakika yaz" : (d.y || 0) + (d.b || 0) > (d.soru || 0) ? "Yanlış + boş soru sayısını geçti." : true,
    ciz: d => html`<p class="t1">${s.konu ? s.konu.split("|")[2] : s.ders}</p><p class="i2" style="margin:4px 0 16px">Soru yazmazsan yalnız süre kaydolur.</p>${sayac({ ad: "soru", etiket: "Soru", deger: d.soru, oneri: O.soruOnerisi(s, d.dk) })}${sayac({ ad: "y", etiket: "Yanlış", deger: d.y })}${sayac({ ad: "b", etiket: "Boş", deger: d.b })}${sayac({ ad: "dk", etiket: "Dakika", deger: d.dk })}`,
    isler: { eksi: (el, e, z) => { const a = el.dataset.ad; z.d[a] = Math.max(0, (z.d[a] || 0) - 1) }, artir: (el, e, z) => { const a = el.dataset.ad; z.d[a] = (z.d[a] || 0) + 1 }, oneri: (el, e, z) => { z.d[el.dataset.ad] = +el.dataset.v } }, girdi: { sayi: (v, el, e, z) => { z.d[el.dataset.ad] = v === "" ? null : +v.replace(/\D/g, "") || 0 } },
    kaydet: d => { const r = O.bitir(s, d); git("#/bugun"); bildir(`${planAdi(s.konu ? s.konu.split("|")[2] : s.ders)[0]} kaydedildi`, { geri: r.geri }) } });
}
