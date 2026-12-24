// Fetih haritası — tek kara parçası, her altıgen bir test. SAHİBİ: fetih mühendisi. CSS: css/fetih.css. Yol: #/fetih/harita/<eid|mi|k>
import { html, bos } from "../ui.js"; import { exams, cfg, bugun } from "../ortak.js"; import { fetihOzeti } from "../core.js"; import { fetihBas } from "./konular.js";
export default {
  ciz([sec]) { const o = fetihOzeti(exams(), cfg(), bugun(), "hepsi"); if (!o.t) return { baslik: "Fetih", arac: fetihBas("harita"), ana: bos("İlk denemeyle harita açılır.", "Deneme gir", "deneme-gir") };
    return { baslik: "Fetih", arac: fetihBas("harita"), duzen: "harita", dar: "panel", secili: !!sec, geri: "#/fetih/harita", ana: html`<div class="puan num"><b>${o.d}</b><span class="i2">/ ${o.t} altıgen · Son 7 günde ${o.hafta}</span></div><div class="harita" data-sabit="harita"><canvas aria-label="Fetih haritası" role="img"></canvas></div>`, yan: sec ? { baslik: "Optik", alt: "TYT Fizik · Epsilon, 20 Aralık", ic: html`<div class="dgr" data-d="fiz"><button type="button" class="d ders">Test çözdüm</button></div>` } : { ic: html`<p class="i2" style="padding-top:calc(var(--ustbos) + 8px)">Bir altıgene dokun.</p>` } } }, isler: {},
};
