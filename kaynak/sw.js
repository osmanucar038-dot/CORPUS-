// Yalnız bildirim için. Sayfaları saklamaz, araya girmez.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(String(d.b||"CORPUS Solo"),{body:String(d.m||"Yeni bir haberin var."),icon:"icon-192.png",badge:"icon-192.png",tag:String(d.b||"corpus"),data:{y:/^[a-z]+$/.test(d.y||"")?d.y:"panel"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const y=e.notification.data?.y||"panel";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(async L=>{const c=L[0];if(c){await c.focus();c.postMessage({git:y});return}return self.clients.openWindow("./app.html#"+y)}))});
