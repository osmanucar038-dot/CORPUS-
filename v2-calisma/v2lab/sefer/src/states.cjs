const {chromium}=require("playwright");const D={ipad:[820,1180],ipadL:[1180,820],iphone:[390,844]};const out=__dirname+"/../../st/";require("fs").mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();for(const d in D){const c=await b.newContext({viewport:{width:D[d][0],height:D[d][1]},hasTouch:true,isMobile:true,locale:"tr-TR"});const p=await c.newPage();p.on("pageerror",e=>console.log(d,"ERR",e.message));
const go=async h=>{await p.goto("file://"+__dirname+"/../index.html#"+h);await p.reload();await p.waitForTimeout(300)};const s=n=>p.waitForTimeout(800).then(()=>p.screenshot({path:out+d+"-"+n+".png"}));const cl=async q=>{await p.locator(q).first().click();await p.waitForTimeout(120)};
const tile=(f)=>p.evaluate(f=>{const t=M.tiles.find(new Function("t","return "+f));openTile(t)},f);
await go("fetih");await tile('!t.on&&t.m.grup==="Üçgende Benzerlik"');await s("insp");await cl('[data-a=take]');await p.waitForTimeout(150);await p.screenshot({path:out+d+"-take.png"});
await go("fetih");await cl('[data-a=reg]');await s("reg");
await go("konular");await cl('.tp');await s("konu");
await go("konular");await p.evaluate(()=>{document.querySelector("#page").scrollTop=620});await s("kscroll");
await go("deneme/tyt-3");await cl('.dl');await s("dersac");
await go("denemeler");await cl('[data-k=BRANS]');await s("brans");
await go("ajanda");await cl('.day');await s("gun");
await go("ajanda");await cl('[data-a=logday]');await p.locator("#lgt").fill("45 TYT Mat\n30 Geo + 20dk\n25 Paragraf (17dk 2Y)\n6 Saat 30 Dakika");await s("yaz");
await go("bugun");await cl('[data-a=add]:visible');await s("ekle");await cl('[data-a=exform]');await s("dform");
await go("bugun");await cl('[data-a=done]');await s("bitti");await cl('[data-a=planedit]');await s("plan");await c.close()}await b.close()})()
