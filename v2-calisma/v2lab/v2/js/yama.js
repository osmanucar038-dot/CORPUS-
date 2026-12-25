// CORPUS 2 — anahtarlı yeniden çizim. Yeni HTML'i eldeki DOM'a işler: kaydırma, odak, yazılan metin, açık <details> ve tuval korunur.
//  data-k="…"      satırın kimliği (sıra değişse de aynı öğe kalır). id de kimliktir.
//  data-sabit="…"  değer aynı kaldıkça içine HİÇ dokunulmaz (tuval, harita, kalem alanı). Değer değişirse öğe yenilenir.
const anahtar = n => n.nodeType === 1 ? n.getAttribute("data-k") || n.id || null : null;
const tasi = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && anahtar(a) === anahtar(b) && (a.nodeType !== 1 || (a.getAttribute("data-sabit") === b.getAttribute("data-sabit") && a.type === b.type));
function ozellik(a, b) {
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(name === "open" && /^(DETAILS|DIALOG)$/.test(a.nodeName)) && !(name === "src" && a.dataset.foto) && name !== "data-dol") a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) { if (name === "open" && a.nodeName === "DETAILS") continue; if (a.getAttribute(name) !== value) { if (name === "data-foto") { a.removeAttribute("src"); a.removeAttribute("data-dol") } a.setAttribute(name, value) } }
}
function birOge(a, b) {
  if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return }
  if (a.hasAttribute("data-sabit")) return;
  ozellik(a, b); const odak = document.activeElement === a;
  if (a.nodeName === "TEXTAREA") { if (!odak && a.value !== b.textContent) a.value = b.textContent; return }
  cocuklar(a, b);
  if (a.nodeName === "INPUT") { if (a.type === "checkbox" || a.type === "radio") a.checked = b.hasAttribute("checked"); else if (a.type !== "file" && !odak && a.value !== (b.getAttribute("value") ?? "")) a.value = b.getAttribute("value") ?? "" }
  if (a.nodeName === "SELECT") { const s = b.querySelector("option[selected]"); if (s && a.value !== s.value) a.value = s.value }
}
function cocuklar(a, b) {
  const yeni = [...b.childNodes], var_ = new Set(yeni.map(anahtar).filter(Boolean)), K = new Map();
  for (const n of [...a.childNodes]) { const k = anahtar(n); if (k) { if (var_.has(k) && !K.has(k)) K.set(k, n); else n.remove() } }
  let i = a.firstChild;
  for (const y of yeni) {
    const k = anahtar(y); let e = k ? K.get(k) : i; if (!k) { while (e && anahtar(e)) e = null }
    if (e && tasi(e, y)) { if (e === i) i = i.nextSibling; else if (i && e.contains(document.activeElement) && i.compareDocumentPosition(e) & 4) { const son = e.nextSibling; while (i !== e) { const s = i.nextSibling; a.insertBefore(i, son); i = s } i = e.nextSibling } /* odaktaki öğe yerinden oynatılmaz, ötekiler arkasına geçer: klavye kapanmaz */ else a.insertBefore(e, i); birOge(e, y) } else { if (e && k) { if (e === i) i = i.nextSibling; e.remove() } a.insertBefore(y, i) }
  }
  while (i) { const s = i.nextSibling; i.remove(); i = s }
}
/** kok'un içini yeni HTML'e getirir. */
export function yama(kok, icerik) { const t = document.createElement("template"); t.innerHTML = String(icerik ?? ""); cocuklar(kok, t.content) }
