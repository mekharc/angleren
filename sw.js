const V='a-z-v4';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png','favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==V+'-fonts').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate'){
      // network first, but if the server is slow/unreachable show the saved copy after 3 s
      const net=fetch(r).then(x=>{if(!x.ok)throw 0;const y=x.clone();caches.open(V).then(c=>c.put('index.html',y));return x});
      const cached=caches.match('index.html');
      e.respondWith(new Promise(res=>{
        let done=false;const go=x=>{if(!done&&x){done=true;res(x)}};
        net.then(go).catch(()=>cached.then(m=>m?go(m):fetch(r).then(go,()=>{})));
        setTimeout(()=>cached.then(go),3000);
      }));
      return;
    }
    e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;
  }
  if(u.hostname.endsWith('googleapis.com')||u.hostname.endsWith('gstatic.com')){
    e.respondWith(caches.open(V+'-fonts').then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{c.put(r,x.clone());return x}))));
  }
});
