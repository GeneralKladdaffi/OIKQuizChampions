const CACHE="quizchampions-v20";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const u=new URL(r.url);
  // Hitlr-spelet i /hitlinjen/ sköts inte av quizets offline-cache
  if(u.pathname.includes("/hitlinjen/")||u.pathname.includes("/spel/")) return;
  // sidan: nätet först (så uppdateringar slår igenom), annars sparad kopia
  if(r.mode==="navigate"){ e.respondWith(fetch(r).then(res=>{ const cp=res.clone(); caches.open(CACHE).then(c=>c.put("index.html",cp)); return res; }).catch(()=>caches.match("index.html"))); return; }
  // typsnitt och egna filer: sparad kopia först
  if(u.origin===location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>hit || fetch(r).then(res=>{ if(res.ok||res.type==="opaque"){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })));
  }
});
