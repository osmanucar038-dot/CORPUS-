// CORPUS 2 — simgeler. 24 px ızgara, tek optik ağırlık (2 px). Sekme simgeleri dolu.
import { ham } from "./html.js";
const ALTI = (x, y, r) => { const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; p.push((x + r * Math.cos(a)).toFixed(2) + " " + (y + r * Math.sin(a)).toFixed(2)) } return "M" + p.join("L") + "Z" };
const DOLU = {
  bugun: '<circle cx="12" cy="12" r="4.6"/><path d="M12 1.8a1.1 1.1 0 0 1 1.1 1.1v1.5a1.1 1.1 0 0 1-2.2 0V2.9A1.1 1.1 0 0 1 12 1.8Zm0 16.7a1.1 1.1 0 0 1 1.1 1.1v1.5a1.1 1.1 0 0 1-2.2 0v-1.5a1.1 1.1 0 0 1 1.1-1.1ZM22.2 12a1.1 1.1 0 0 1-1.1 1.1h-1.5a1.1 1.1 0 0 1 0-2.2h1.5a1.1 1.1 0 0 1 1.1 1.1ZM5.5 12a1.1 1.1 0 0 1-1.1 1.1H2.9a1.1 1.1 0 0 1 0-2.2h1.5A1.1 1.1 0 0 1 5.500 12Zm13.710-7.210a1.100 1.100 0 0 1 0 1.560l-1.060 1.060a1.100 1.100 0 0 1-1.560-1.560l1.060-1.060a1.100 1.100 0 0 1 1.560 0ZM7.410 16.590a1.100 1.100 0 0 1 0 1.560l-1.060 1.060a1.100 1.100 0 0 1-1.560-1.560l1.060-1.060a1.100 1.100 0 0 1 1.560 0Zm11.800 2.620a1.100 1.100 0 0 1-1.560 0l-1.060-1.060a1.100 1.100 0 0 1 1.560-1.560l1.060 1.060a1.100 1.100 0 0 1 0 1.560ZM7.410 7.410a1.100 1.100 0 0 1-1.560 0L4.790 6.350a1.100 1.100 0 0 1 1.560-1.560l1.060 1.060a1.100 1.100 0 0 1 0 1.560Z"/>',
  denemeler: '<rect x="3" y="12" width="4.600" height="9" rx="1.600"/><rect x="9.700" y="7" width="4.600" height="14" rx="1.600"/><rect x="16.400" y="3" width="4.600" height="18" rx="1.600"/>',
  fetih: `<path d="${ALTI(12, 6.7, 5)}${ALTI(7.2, 15.6, 5)}${ALTI(16.8, 15.6, 5)}"/>`,
  ajanda: '<path fill-rule="evenodd" d="M8 2a1.100 1.100 0 0 1 1.100 1.100V4h5.800v-.9a1.100 1.100 0 0 1 2.200 0V4H18a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h.900v-.9A1.100 1.100 0 0 1 8 2ZM5.200 10v8c0 .440.360.800.800.800h12c.440 0 .800-.360.800-.800v-8H5.200Z"/><rect x="7" y="12" width="3.200" height="3.200" rx=".8"/><rect x="12.400" y="12" width="3.200" height="3.200" rx=".8"/>',
  defter: '<path fill-rule="evenodd" d="M6.500 2H18a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6.500A2.500 2.500 0 0 1 4 19.500v-15A2.500 2.500 0 0 1 6.500 2Zm7 2.200v6.300l2-1.500 2 1.500V4.200h-4Z"/>',
  oynat: '<path d="M7 4.200c0-1 1.100-1.600 1.900-1.100l11 7.800a1.350 1.350 0 0 1 0 2.200l-11 7.800c-.8.500-1.900-.1-1.900-1.100V4.200Z"/>',
  dur: '<rect x="5.500" y="4" width="4.600" height="16" rx="1.500"/><rect x="13.900" y="4" width="4.600" height="16" rx="1.500"/>',
  ay: '<path d="M20.500 14.300A8.600 8.600 0 0 1 9.700 3.500a.6.600 0 0 0-.8-.7A9.700 9.700 0 1 0 21.200 15.100a.6.600 0 0 0-.7-.8Z"/>',
  gunes: '<circle cx="12" cy="12" r="5"/><g stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M12 2.500v1M12 20.500v1M2.500 12h1M20.500 12h1M5.300 5.300l.7.7M18 18l.7.7M18.700 5.300l-.7.7M6 18l-.7.7"/></g>',
  nokta3: '<circle cx="5" cy="12" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="19" cy="12" r="1.900"/>',
};
const CIZGI = {
  arti: '<path d="M12 4.500v15M4.500 12h15"/>', eksi: '<path d="M4.500 12h15"/>', kapat: '<path d="m6 6 12 12M18 6 6 18"/>', tik: '<path d="m4.500 12.500 5 5 10-11"/>',
  geri: '<path d="m15 4.500-7.500 7.500 7.500 7.500"/>', ileri: '<path d="m9 4.500 7.500 7.500L9 19.500"/>', asagi: '<path d="m4.500 9 7.500 7.500L19.500 9"/>', yukari: '<path d="M4.500 15 12 7.500l7.500 7.500"/>',
  ara: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>', gerial: '<path d="M8.500 5 4 9.500 8.500 14"/><path d="M4.500 9.500h9.700a5.300 5.300 0 0 1 0 10.600H9"/>', yinele: '<path d="M15.500 5 20 9.500 15.500 14"/><path d="M19.500 9.500H9.800a5.300 5.300 0 0 0 0 10.600H15"/>',
  sil: '<path d="M4 6.500h16M9 6V4.500A1.500 1.500 0 0 1 10.500 3h3A1.500 1.500 0 0 1 15 4.500V6M6 6.500l.8 12.600A2 2 0 0 0 8.800 21h6.400a2 2 0 0 0 2-1.900L18 6.500M10 10.500v6M14 10.500v6"/>',
  kalem: '<path d="M4 20l1-4.500L16.300 4.200a2 2 0 0 1 2.800 0l.7.7a2 2 0 0 1 0 2.800L8.500 19 4 20ZM14 6.500l3.500 3.500"/>', silgi: '<path d="m8.500 19.500-4.300-4.300a1.700 1.700 0 0 1 0-2.400l8.600-8.600a1.700 1.700 0 0 1 2.400 0l4.600 4.600a1.700 1.700 0 0 1 0 2.400l-8.300 8.300h-3ZM8.500 8.500l7 7M11 19.500h9"/>',
  paylas: '<path d="M12 15V3M8 6.500 12 2.700l4 3.800M7.500 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1.500"/>', foto: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.500" cy="10" r="1.700"/><path d="m4 17 5-4 3.500 3 3-2.500L20.500 17"/>',
  ayar: '<path d="M4 7h9M17.500 7H20M4 17h2.500M11 17h9"/><circle cx="15" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>', sigdir: '<path d="M9 4H5.500A1.500 1.500 0 0 0 4 5.500V9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15M15 20h3.500a1.500 1.500 0 0 0 1.500-1.500V15"/>',
  saat: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', kucult: '<path d="M4 9h5V4M20 15h-5v5M9 9 3.500 3.500M15 15l5.500 5.500"/>', tut: '<path d="M5 8h14M5 12h14M5 16h14"/>', el: '<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11V4a1.500 1.500 0 0 1 3 0v7V5.500a1.500 1.500 0 0 1 3 0V14a7 7 0 0 1-7 7c-3 0-4.500-1.500-6.200-4.800L3 13.500a1.500 1.500 0 0 1 2.500-1.500L8 15"/>',
};
/** simge("arti") → SVG. Yanında yazı yoksa düğmeye aria-label ver. */
export const simge = (ad, sinif = "") => ham(DOLU[ad] ? `<svg class="si ${sinif}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${DOLU[ad]}</svg>` : `<svg class="si ${sinif}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CIZGI[ad] || ""}</svg>`);

const HEX = ALTI(12, 12, 10.6);
/** Tek altıgen. durum: "acik" | "fethedildi" | "saglam" | "disi" (haritada yok). Rengi saran [data-d] verir. */
export const altigen = (durum = "acik", sinif = "") => ham(`<svg class="hx ${durum} ${sinif}" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEX}"/>${durum === "saglam" ? '<path class="t" d="m7.500 12.400 3.200 3.200 6-6.800"/>' : ""}</svg>`);
/** Küçük altıgen sırası: [{on,saglam,disi}…]. En çok n tane, kalanı "+3". */
export const altigenSira = (L, n = 12) => ham(`<span class="hxs" role="img" aria-label="${L.filter(x => x.on).length} / ${L.length} fethedildi">${L.slice(0, n).map(x => altigen(x.disi ? "disi" : x.saglam ? "saglam" : x.on ? "fethedildi" : "acik")).join("")}${L.length > n ? `<b>+${L.length - n}</b>` : ""}</span>`);
