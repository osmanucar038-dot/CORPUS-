// const {open}=require(HARNESS+"/h.js"); const {page,errors,close}=await open({repo,device:"ipad"|"ipadL"|"iphone"|"desk",view:"panel",now:"2026-12-24T17:00:00+03:00",skin:"apple",mock:{offline,latency,session},empty:false,init:fn})
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const DEV={ipad:{w:820,h:1180,t:1},ipadL:{w:1180,h:820,t:1},iphone:{w:390,h:844,t:1},desk:{w:1366,h:860,t:0}};
const MT={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".png":"image/png",".webmanifest":"application/manifest+json",".svg":"image/svg+xml"};
exports.open=async function(o={}){const repo=o.repo||"/home/user/corpus-";
 const srv=http.createServer((q,r)=>{const p=decodeURIComponent(q.url.split("?")[0]);let f=p==="/supabase.js"?path.join(__dirname,"fake-supabase.js"):path.join(repo,p==="/"?"index.html":p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{"content-type":MT[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r)});
 await new Promise(k=>srv.listen(0,"127.0.0.1",k));const url="http://127.0.0.1:"+srv.address().port;
 const browser=o.browser||await chromium.launch();const d=DEV[o.device||"ipad"];
 const ctx=await browser.newContext({viewport:{width:d.w,height:d.h},hasTouch:!!d.t,isMobile:!!d.t,deviceScaleFactor:o.dpr||1,locale:"tr-TR",timezoneId:"Europe/Istanbul",serviceWorkers:o.sw||"block"});
 const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push("pageerror: "+e.message));page.on("console",m=>{if(m.type()==="error")errors.push("console: "+m.text())});
 await page.clock.install({time:new Date(o.now||"2026-12-24T17:00:00+03:00")});
 const data=o.empty?{docs:[],blobs:[]}:o.data||require("./data.js")(repo);
 // oturum içinde sayfa yenilense de sahte veritabanı sessionStorage'dan sürer (o.persist)
 await ctx.addInitScript(([D,M,skin,kod])=>{window.__MOCK={...D,...M};try{if(!localStorage.getItem("corpus-tema1")){localStorage.setItem("corpus-skin",skin);localStorage.setItem("corpus-tema1","1")}if(kod)localStorage.setItem("corpus-kodseen",JSON.stringify(D.docs.filter(x=>x.coll==="exams").map(x=>x.id)))}catch(e){}},[data,o.mock||{},o.skin??"apple",o.kodAuto!==true]);
 if(o.init)await ctx.addInitScript(o.init);
 await page.goto(url+"/app.html#"+(o.view||"panel"));await page.waitForTimeout(o.wait||900);
 return{page,ctx,browser,errors,url,data,close:async()=>{await browser.close();srv.close()}}};
