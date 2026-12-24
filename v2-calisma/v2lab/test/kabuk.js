// Kabuk akışları: oturum, bildirim, menü, sayfa, arama, çevrimdışı, giriş, boş. node test/kabuk.js [klasör]
import { open } from "./h2.js"; import fs from "node:fs"; const out = process.argv[2] || "/tmp/claude-0/s/492846521924/scratchpad/v2lab/lab/kabuk"; fs.mkdirSync(out, { recursive: true });
let kotu = 0; const say = (k, L) => { if (L.length) { kotu++; console.log(k, L.slice(0, 8)) } }, dogru = (k, s) => { if (!s) { kotu++; console.log("OLMADI", k) } };
for (const d of (process.argv[3] || "ipad,ipadL,iphone").split(",")) {
  const h = await open({ device: d }), { page, isl, git, shot, denetle } = h, bek = ms => page.waitForTimeout(ms), cek = async k => { say(`${d} ${k}`, await denetle()); await shot(`${out}/${d}-${k}.png`) };
  await isl("tikle").click(); await bek(300); await cek("bildirim");
  // bildirim hiçbir denetimi örtmez
  dogru(d + " bildirim örtmüyor", await page.evaluate(() => { const b = document.querySelector(".bil").getBoundingClientRect(), g = document.querySelector("#govde").getBoundingClientRect(), n = document.querySelector("#sekme").getBoundingClientRect(); return g.bottom <= b.top + 1 && (n.top >= b.bottom || n.bottom <= b.top) }));
  await isl("_geri").click(); await bek(200);
  await isl("ekle").click(); await bek(250); await cek("menu"); await page.keyboard.press("Escape"); await bek(250);
  await isl("oturum-ac").click(); await bek(300); dogru(d + " oturum açıldı", (await page.evaluate(() => location.hash)) === "#/seans"); await cek("oturum0"); await page.clock.runFor(17 * 60e3); await bek(200); await cek("oturum");
  await page.reload(); await bek(700); dogru(d + " yenilemede sürüyor", await page.locator(".otr").count() === 1);
  await git("#/denemeler/tyt"); await cek("kapsul"); await git("#/bugun"); await cek("bugun-suren"); dogru(d + " Başla yok", await page.locator('[data-is="oturum-ac"]').count() === 0);
  await isl("oturum-bitir").click(); await bek(450); await cek("sonuc"); await page.locator('dialog [data-girdi="sayi"][data-ad="soru"]').fill("38"); await page.locator('dialog [data-girdi="sayi"][data-ad="y"]').fill("6"); await bek(150); await shot(`${out}/${d}-sonuc2.png`);
  await page.locator('dialog [data-is="_kaydet"], dialog .d.ana').first().click(); await bek(500); await cek("bitti"); const L = await page.evaluate(async () => { const { db } = await import("/js/ortak.js"); await db.esitle(); return [window.__MOCK.get("log", "2026-12-24"), window.__MOCK.get("seans", "2026-12-24")] }); if (d === "ipad") console.log(JSON.stringify(L)); dogru(d + " log sunucuda", !!L[0] && !!L[1]);
  await page.keyboard.press("Control+f"); await bek(350); await page.locator("dialog .ara").fill("ucgen"); await bek(250); await cek("ara"); await page.locator('dialog .sy-ust .yuv').first().click(); await bek(400);
  await page.evaluate(() => { window.__MOCK.offline = true; dispatchEvent(new Event("offline")) }); await h.ctx.setOffline(true); await bek(300); await cek("cevrimdisi"); await h.ctx.setOffline(false); say(d + " HATA", h.errors); await h.close();
}
for (const [k, o] of [["giris", { mock: { session: null } }], ["bos", { empty: true }]]) for (const d of ["ipadL", "iphone"]) { const h = await open({ device: d, ...o }); say(d + k, await h.denetle()); await h.shot(`${out}/${d}-${k}.png`); if (k === "bos") for (const y of ["denemeler", "fetih/harita", "ajanda", "defter"]) { await h.git("#/" + y); await h.shot(`${out}/${d}-bos-${y.replace("/", "-")}.png`) } say(d + k + " HATA", h.errors); await h.close() }
console.log(kotu ? kotu + " sorun" : "temiz");
