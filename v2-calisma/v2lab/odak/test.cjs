// Akış denemesi: seans, sonuç, geri alma, fetih, defter, plan, konu durumu
const {chromium}=require("playwright");let bad=0;const ok=(n,c,x="")=>{if(!c)bad++;console.log(c?"ok  ":"HATA",n,x)};
(async()=>{const b=await chromium.launch();for(const[d,w,h]of[["ipad",820,1180],["ipadL",1180,820],["iphone",390,844]]){
const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:"tr-TR",timezoneId:"Europe/Istanbul"});const p=await c.newPage();const er=[];p.on("pageerror",e=>er.push(e.message));p.on("request",r=>{if(!/^(file|data|blob):/.test(r.url()))er.push("ağ: "+r.url())});
const u="file://"+__dirname+"/index.html",W=ms=>p.waitForTimeout(ms),T=s=>p.locator(s).first().innerText();
await p.clock.install({time:new Date("2026-12-24T17:00:00+03:00")});await p.goto(u+"#/bugun");
const adim=async ms=>{await W(500);await p.clock.runFor(ms)};
// seans, yenilemeye dayanır
await p.tap('[data-a="basla"]');await adim(900);await p.clock.fastForward(20*60e3);await p.reload();await adim(1200);ok(d+" seans yenilemede sürer",/^(69|70)$/.test(await T("[data-say]")),await T("[data-say]"));
await p.tap('[data-a="dur"]');await p.clock.fastForward(10*60e3);await p.clock.runFor(1000);ok(d+" duraklat",/^(69|70)$/.test(await T("[data-say]")));await p.tap('[data-a="dur"]');
await p.tap('.kat:not(.dolu) [data-a="kucult"]');await adim(300);ok(d+" küçültünce mini",await p.isVisible("#mini"));await p.tap("#mini");
await p.tap('[data-a="vazgec"]');await p.tap("#bil button");await adim(300);ok(d+" vazgeç geri alınır",await p.isVisible("#seans"));
await p.tap('[data-a="bitir"]');await p.tap('[data-a="kaydet"]');await adim(900);ok(d+" ders kaydedildi",await p.locator(".bl.ok").count()===2);ok(d+" mola önerilir",/Mola/.test(await T(".ad")));
await p.tap("#bil button");await adim(300);ok(d+" kayıt geri alınır",await p.locator(".bl.ok").count()===1);
// bütün dersleri bitir
for(let i=0;i<9&&!(await p.locator(".enj").count());i++){if(await p.locator('[data-a="molasiz"]').count())await p.tap('[data-a="molasiz"]');await p.tap('[data-a="yaptim"]');await p.tap('[data-a="kaydet"]');await adim(200)}ok(d+" gün biter",await p.locator(".enj").count()===1);await p.screenshot({path:`${__dirname}/shots/${d}-x-bitti.png`});
// fetih
await p.goto(u+"#/fetih");await p.reload();await adim(900);const say=()=>T(".fu .dev");const n0=await say();
const g=p.locator(".hc:not(.ok)").nth(12),bx=await g.boundingBox();await p.touchscreen.tap(bx.x+bx.width/2,bx.y+bx.height/2);await adim(200);await p.clock.runFor(800);
if(!(await p.locator(".fp").count())){const gb=await g.boundingBox();ok(d+" ilk dokunuş yaklaştırır, altıgen 44+",gb.width>=44,Math.round(gb.width));const X=gb.x+gb.width/2,Y=gb.y+gb.height/2;await p.touchscreen.tap(X,Y);await adim(200)}
ok(d+" altıgen paneli",await p.locator(".fp").count()===1);await p.tap('[data-a="testBasla"]');await adim(900);await p.clock.fastForward(18*60e3);await p.tap('[data-a="bitir"]');await p.tap('[data-a="kaydet"]');await adim(900);const n1=await say();ok(d+" seans fetheder",parseInt(n1)===parseInt(n0)+1,n0.replace("\n","")+" > "+n1.replace("\n",""));await p.tap("#bil button");await adim(200);ok(d+" fetih geri alınır",await say()===n0);
if(await p.locator('[data-a="deftere"]').count()){await p.tap('[data-a="deftere"]');await adim(200);ok(d+" deftere alınan haritadan çıkar",+(await say()).split("/")[1]===+n0.split("/")[1]-1)}
const bit=await p.evaluate(()=>{const M={};document.querySelectorAll(".hc").forEach(g=>{const m=g.getAttribute("transform").match(/([-\d.]+) ([-\d.]+)/);(M[g.getAttribute("style")]??=[]).push([+m[1],+m[2]])});return Object.values(M).length});ok(d+" bölgeler var",bit>=6,bit);
// konu durumu
await p.goto(u+"#/konular");await p.reload();await adim(300);await p.tap(".kn");await p.tap('[data-kst$="|Bilmiyorum"]');await adim(300);ok(d+" konu durumu",/bilmiyorum/.test(await T(".kn")));const t0=await (async()=>{await p.evaluate(()=>location.hash="#/fetih");await adim(300);return +(await say()).split("/")[1]})();ok(d+" Bilmiyorum haritadan çıkar",t0<+n0.split("/")[1],t0);
// defter
await p.goto(u+"#/defter");await p.reload();await adim(300);const h0=await T("h1");await p.tap('[data-df$="|1"]');await adim(300);ok(d+" tekrar ilerler",await T("h1")!==h0);await p.tap("#bil button");await adim(200);ok(d+" tekrar geri alınır",await T("h1")===h0);
// plan
await p.goto(u+"#/ajanda");await p.reload();await adim(300);await p.tap('[data-gun="2026-12-27"]');await p.tap('.ajb [data-a="planla"]');await p.tap('[data-pa="Geometri"]');await p.tap('[data-a="planKaydet"]');await adim(300);ok(d+" pazar planlandı",/planlı/.test(await T(".ajb p")));
// deneme ekle
await p.goto(u+"#/denemeler");await p.reload();await adim(300);const k0=await p.locator(".dn").count();await p.tap('.bas [data-a="denEkle"]');await p.tap('[data-ek="Türkçe|0|1"]');await p.tap('[data-a="denKaydet"]');await adim(300);ok(d+" deneme eklenir",await p.locator(".dn").count()===k0+1);
ok(d+" hata ve ağ isteği yok",!er.length,er.join(" | "));await c.close()}
await b.close();console.log("başarısız:",bad);process.exit(bad?1:0)})();
