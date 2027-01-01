// Aplikacija se otvara i bez interneta, i prima obaveštenja. Podaci se ovde ne čuvaju: pozivi serveru ne prolaze kroz keš.
const K="vd2-17",F=["./","index.html","style.css","vet.css","vet.js","tim.js","izgled.js","dodaci.js","app.js","dmsans.woff2","dmsans-ext.woff2","config.js"];
const SPORE=new Set();
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("vd2-")&&x!==K).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
const iz=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==="navigate"?caches.match("index.html"):undefined)),mreza=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(K).then(x=>x.put(e.request,c)))}return r});
/* Slab signal: posle 3 sekunde otvara se ono što je već na telefonu. Tada i ostale datoteke te strane idu odatle, da se verzije ne pomešaju. */
const nav=e.request.mode==="navigate",cekaj=new Promise(r=>setTimeout(r,SPORE.has(e.clientId)?0:3000)).then(iz).then(r=>{if(!r)return mreza;if(nav&&!stiglo)SPORE.add(e.resultingClientId);return r});let stiglo=false;
const sm=mreza.then(r=>{stiglo=true;return r},()=>iz().then(r=>r||Response.error()));e.waitUntil(sm.catch(()=>{}));e.respondWith(Promise.race([sm,cekaj.catch(()=>sm)]))});
self.addEventListener("push",e=>{let p={};try{p=e.data.json()}catch{}const kasni=p.vrsta==="KASNI"||p.vrsta==="INFUZIJA";
e.waitUntil(self.registration.showNotification(p.naslov||"Vet dnevnik",{body:p.tekst||"Otvorite dnevnik.",icon:"icon-192.png",badge:"znak-96.png",lang:"sr-Latn",tag:(p.kljuc||"vd").replace(/^(doza|kasni)\|/,"termin|").replace(/^inf-\w+\|([^|]+).*/,"inf|$1"),renotify:true,requireInteraction:kasni,vibrate:kasni?[200,100,200,100,200]:[180],data:{deo:p.deo||"danas"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const deo=e.notification.data?.deo||"danas";
e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(async l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();c.postMessage({deo})}else await clients.openWindow("./#deo="+deo)}))});
