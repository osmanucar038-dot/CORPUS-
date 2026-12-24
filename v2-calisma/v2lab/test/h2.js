// v2 tarayıcı koşumu. Kullanım (test/ içinden ya da her yerden):
//   import { open } from "/tmp/claude-0/s/492846521924/scratchpad/v2lab/test/h2.js";   (.cjs içinden require de olur)
//   const { page, errors, shot, git, close } = await open({ device: "ipad", yol: "#/bugun" });
// Seçenekler: device "ipad"|"ipadL"|"iphone"|"iphoneL"|"mini"|"minik"|"pro"|"desk" ya da {w,h,t} · yol "#/…" · now ISO (sabit saat, sonra page.clock.runFor/fastForward)
//   kok (varsayılan …/v2lab/v2) · empty:true boş veri · data {docs,blobs} · degis(data) veriyi değiştir · mock {offline,latency,session,realtime}
//   init(fn) sayfadan önce · dpr · yazi (kök yazı px, ör. 34) · sw:"allow" servis çalışanı · az:true hareketi azalt
// Sayfada: window.__MOCK.remote(coll,id,data) başka cihaz yazmış gibi · __MOCK.get(coll,id) sunucudaki belge · __MOCK.offline=true · page.evaluate içinde (await import("/js/ortak.js")).db
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url), __dirname = path.dirname(fileURLToPath(import.meta.url));
const pw = () => { try { return require("playwright") } catch { return require("/opt/node22/lib/node_modules/playwright") } };
const HAR = path.resolve(__dirname, "../../harness"), REPO = "/home/user/corpus-";
export const DEV = { ipad: { w: 820, h: 1180, t: 1 }, ipadL: { w: 1180, h: 820, t: 1 }, iphone: { w: 390, h: 844, t: 1 }, iphoneL: { w: 844, h: 390, t: 1 }, mini: { w: 744, h: 1133, t: 1 }, minik: { w: 320, h: 693, t: 1 }, pro: { w: 1366, h: 1024, t: 1 }, desk: { w: 1366, h: 860, t: 0 } };
const MT = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml" };
export async function open(o = {}) {
  const kok = o.kok || path.resolve(__dirname, "../v2");
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); let f = /\/supabase\.js$/.test(p) ? path.join(HAR, "fake-supabase.js") : path.join(kok, p === "/" ? "index.html" : p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { "content-type": MT[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(r) });
  await new Promise(k => srv.listen(0, "127.0.0.1", k)); const url = "http://127.0.0.1:" + srv.address().port, { chromium } = pw(), kendi = !o.browser, browser = o.browser || await chromium.launch(), d = typeof o.device === "object" ? o.device : DEV[o.device || "ipad"];
  const ctx = await browser.newContext({ viewport: { width: d.w, height: d.h }, hasTouch: !!d.t, isMobile: !!d.t, deviceScaleFactor: o.dpr || 1, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: o.sw || "block", reducedMotion: o.az ? "reduce" : "no-preference" });
  const page = await ctx.newPage(), errors = []; page.on("pageerror", e => errors.push("pageerror: " + e.message)); page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()) }); page.on("requestfailed", r => errors.push("istek: " + r.url())); page.on("request", r => { if (!r.url().startsWith(url) && !/^(blob|data):/.test(r.url())) errors.push("DIŞ İSTEK: " + r.url()) });
  await page.clock.install({ time: new Date(o.now || "2026-12-24T17:00:00+03:00") }); let data; if (o.empty) data = { docs: [], blobs: [] }; else if (o.data) data = structuredClone(o.data); else { const R = Math.random; let t = 7; Math.random = () => { t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296 }; try { delete require.cache[require.resolve(HAR + "/data.js")]; data = require(HAR + "/data.js")(REPO) } finally { Math.random = R } } // hep aynı sahte veri
  o.degis?.(data);
  // Sayfa yenilense de sahte sunucu sessionStorage'dan sürer
  await ctx.addInitScript(([D, M]) => { let S = null; try { S = JSON.parse(sessionStorage.getItem("__sahte") || "null") } catch { } window.__MOCK = { ...(S || D), ...M }; addEventListener("pagehide", () => { try { sessionStorage.setItem("__sahte", JSON.stringify({ docs: window.__MOCK.docs, blobs: window.__MOCK.blobs })) } catch { } }) }, [data, o.mock || {}]);
  if (o.init) await ctx.addInitScript(o.init);
  await page.goto(url + "/" + (o.yol || "#/bugun")); await page.waitForFunction(() => window.__acildi, null, { timeout: 15000, polling: 50 }).catch(() => errors.push("AÇILMADI")); if (o.yazi) await page.addStyleTag({ content: `:root{font-size:${o.yazi}px!important}` }); await page.waitForTimeout(o.wait || 350);
  const git = async (y, ms = 300) => { await page.evaluate(h => { location.hash = h }, y); await page.waitForTimeout(ms) }, shot = (ad, x = {}) => page.screenshot({ path: ad, ...x }), isl = (ad, ek = "") => page.locator(`[data-is="${ad}"]${ek}:visible`).first();
  /** Denetim: dokunma alanı <44, 11 px altı yazı, taşma, ekranda görünen öğelerde. [] ise temiz. */
  const denetle = () => page.evaluate(() => {
    const S = [], gor = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[inert]") && !e.closest(".gizli") }, ad = e => (e.getAttribute("aria-label") || e.textContent || e.className).trim().slice(0, 40), ust = document.querySelector("dialog[open]") || document;
    for (const e of ust.querySelectorAll("a[href],button,input:not(.gizli-odak),select,textarea,summary")) { if (!gor(e)) continue; const r = (e.closest("label") || e).getBoundingClientRect(); if (r.width < 43.5 || r.height < 43.5) S.push(`küçük ${Math.round(r.width)}x${Math.round(r.height)}: ${ad(e)}`); if (!ad(e)) S.push("adsız: " + e.outerHTML.slice(0, 80)) }
    const w = document.createTreeWalker(ust === document ? document.body : ust, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.data.trim() || !gor(e) || /^(SCRIPT|STYLE)$/.test(e.nodeName)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 11) S.push(`yazı ${f}px: ${w.currentNode.data.trim().slice(0, 30)}`) }
    if (document.documentElement.scrollWidth > innerWidth + 1) S.push("yatay taşma"); for (const b of document.querySelectorAll(".bolme,.sy-ic")) if (gor(b) && b.scrollWidth > b.clientWidth + 1) S.push("bölme taşıyor: " + (b.id || b.className)); const h = [...document.querySelectorAll("h1")].filter(gor).length; if (ust === document && h !== 1) S.push("h1 sayısı " + h); const p = [...ust.querySelectorAll(".d.ana,.d.ders")].filter(gor).length; if (p > 1) S.push("birincil düğme " + p); return [...new Set(S)];
  });
  return { page, ctx, browser, errors, url, data, git, shot, isl, denetle, close: async () => { if (kendi) await browser.close(); else await ctx.close(); srv.close() } };
}
