// Bütün sayfaları (sheet) ve menüleri açar, denetler, çeker: node test/sayfalar.js [klasör] [cihazlar] [yazı px]
import { open } from "./h2.js"; import fs from "node:fs"; const out = process.argv[2] || "/tmp/claude-0/s/492846521924/scratchpad/v2lab/lab/sayfalar", yazi = +process.argv[4] || 0; fs.mkdirSync(out, { recursive: true });
let kotu = 0; const KONU = "#/fetih/konular/" + encodeURIComponent("TYT|Matematik|Hız Problemleri");
const S = [ // ad, yol, açan(page içi ifade) ya da tıklanacak seçiciler
  ["deneme", "#/bugun", ["ekle", "@Deneme"]], ["brans", "#/bugun", ["ekle", "@Branş"]], ["gunyaz", "#/ajanda", ["ekle", "@Günü yaz"]], ["soruekle", "#/defter", ["ekle", "@Soru"]], ["hatirlat", "#/bugun", ["ekle", "@Hatırlatma"]], ["plan", "#/bugun", ["plan-duzenle"]],
  ["duzenle", "#/denemeler/tyt/tyt-epsilon", ["deneme-menu", "@Düzenle"]], ["kodla", "#/denemeler/tyt/tyt-epsilon", ["kodla"]], ["karsilastir", "#/denemeler/tyt", ["liste-menu", "@Karşılaştır"]], ["seri", "#/denemeler/brans", ["liste-menu", "@Seriyi düzenle"]], ["konuekle", "#/fetih/konular", ["menu", "@Konu ekle"]],
  ["testsonuc", KONU, ["testAc"]], ["kocraporu", "#/fetih/harita", ["menu", "@Koç raporu"]], ["denemesec", "#/fetih/harita", ["menu", "@Tek deneme"]], ["defterduzenle", "#/defter/df0", ["soruMenu", "@Düzenle"]], ["haftaozet", "#/ajanda", ["menu", "@Haftalık özet"]],
  ["m-denemeler", "#/denemeler/brans", ["liste-menu"]], ["m-harita", "#/fetih/harita", ["menu"]], ["m-konular", "#/fetih/konular", ["menu"]], ["m-konu", KONU, ["konuMenu"]], ["m-ajanda", "#/ajanda", ["menu"]], ["m-soru", "#/defter/df0", ["soruMenu"]], ["m-deneme", "#/denemeler/tyt/tyt-epsilon", ["deneme-menu"]],
];
for (const d of (process.argv[3] || "ipad,ipadL,iphone").split(",")) {
  const h = await open({ device: d, ...(yazi ? { yazi } : {}) }), { page } = h;
  for (const [ad, yol, A] of S) {
    await h.git(yol, 260); let ok = true;
    for (const a of A) { const l = a[0] === "@" ? page.locator(".menu button", { hasText: a.slice(1) }).first() : page.locator(`[data-is="${a}"]:visible`).first(); try { await l.click({ timeout: 1500 }) } catch { ok = false; break } await page.waitForTimeout(120) }
    await page.waitForTimeout(320); if (!ok) { kotu++; console.log(d, ad, "AÇILMADI") } const D = await h.denetle(); if (D.length) { kotu++; console.log(d, ad, D.slice(0, 6)) } await h.shot(`${out}/${d}-${ad}.png`);
    // tek çıkış yolu; dolu değilse soru sormaz
    if (await page.locator(".menu").count()) await page.keyboard.press("Escape"); else if (await page.locator("dialog[open]").count()) { await page.locator('dialog[open] [data-is="_kapat"]').first().click(); await page.waitForTimeout(260) } if (await page.locator("dialog[open]").count()) { kotu++; console.log(d, ad, "KAPANMADI"); await page.reload(); await page.waitForTimeout(600) }
  }
  if (h.errors.length) { kotu++; console.log(d, "HATA", h.errors.slice(0, 6)) } await h.close();
}
console.log(kotu ? kotu + " sorun" : "temiz");
