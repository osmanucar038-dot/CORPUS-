// CORPUS 2 — güvenli HTML metni. html`…${x}…` içindeki her değer kaçırılır; yalnız html/ham sonucu olduğu gibi girer.
class Html { constructor(s) { this.s = s } toString() { return this.s } }
export const kac = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** Kaçırılmış, güvenli metin. Kullanıcı verisini buraya verme. */
export const ham = s => new Html(String(s));
const yaz = x => x == null || x === false || x === true ? "" : x instanceof Html ? x.s : Array.isArray(x) ? x.map(yaz).join("") : kac(x);
/** html`<b>${ad}</b>` → Html. false/null/undefined boş, dizi birleşir. */
export const html = (p, ...x) => { let s = p[0]; for (let i = 0; i < x.length; i++) s += yaz(x[i]) + p[i + 1]; return new Html(s) };
