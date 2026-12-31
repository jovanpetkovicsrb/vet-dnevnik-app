// Aplikacija se otvara i bez interneta, i prima obaveštenja. Podaci se ovde ne čuvaju: pozivi serveru ne prolaze kroz keš.
const K="vd2-11",F=["./","index.html","style.css","izgled.js","dodaci.js","app.js","dmsans.woff2","dmsans-ext.woff2","config.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>c.addAll(F)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("vd2-")&&x!==K).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(K).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))))});
self.addEventListener("push",e=>{let p={};try{p=e.data.json()}catch{}const kasni=p.vrsta==="KASNI";
e.waitUntil(self.registration.showNotification(p.naslov||"Vet dnevnik",{body:p.tekst||"Otvorite dnevnik.",icon:"icon-192.png",badge:"znak-96.png",lang:"sr-Latn",tag:(p.kljuc||"vd").replace(/^(doza|kasni)\|/,"termin|"),renotify:true,requireInteraction:kasni,vibrate:kasni?[200,100,200,100,200]:[180],data:{deo:p.deo||"danas"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const deo=e.notification.data?.deo||"danas";
e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(async l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();c.postMessage({deo})}else await clients.openWindow("./#deo="+deo)}))});
