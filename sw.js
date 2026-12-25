var version='mahytv-1', files=['./','./index.html','./tv.css','./tv.js','./dusk.jpg','./icon.svg','./icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(version).then(function(c){return c.addAll(files);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k.indexOf('mahytv-')===0&&k!==version;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET'||e.request.url.indexOf(self.registration.scope)!==0)return;
 e.respondWith(fetch(e.request).then(function(r){if(r.status>=500)throw Error();return r;}).catch(function(){return caches.open(version).then(function(c){return c.match(e.request,{ignoreSearch:true});});}));
});
