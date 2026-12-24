// Deneme girişi — kendi sayı tuşları, sonra konu seçimi. SAHİBİ: deneme-giris mühendisi. CSS: css/deneme-giris.css. Dışa açılan: denemeGir({tur, id, seri, pending}), konuGir({id}).
import { html, sayfaAc } from "../ui.js";
export function denemeGir({ tur = "TYT" } = {}) { sayfaAc({ ad: "deneme-" + tur, baslik: tur === "BRANS" ? "Branş gir" : "Deneme gir", taslak: false, durum: {}, ciz: () => html`<p class="i2">Bu sayfa yapılacak.</p>` }) }
export function konuGir() { }
