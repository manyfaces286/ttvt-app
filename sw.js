// Giữ khung app để mở được khi mất mạng. Số liệu nằm ở máy chủ khác nên không qua đây.
var K='ttvt-4',F=['./','index.html','cau_hinh.js','app.css','chung.js','tinh.js','mc.js','bot.js','app.js','insight.html','app.webmanifest','icon-192.png','icon-180.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(K).then(function(c){return c.addAll(F.map(function(x){return new Request(x,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==K}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(u.href,{cache:'no-cache'}).then(function(r){if(r.ok){var c=r.clone();caches.open(K).then(function(k){k.put(e.request,c)})}return r}).catch(function(){return caches.match(e.request).then(function(r){return r||(e.request.mode==='navigate'?caches.match('./'):Response.error())})}))});
