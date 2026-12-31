/* Keeps a copy of the app's own files so it opens offline. It never sees your answers. */
var CACHE='daily-v1';
var FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
/* Show the saved copy at once, and fetch a newer one for next time. */
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  var fresh=fetch(e.request,{cache:'no-cache'}).then(function(r){
    if(!r.ok)return r;
    var copy=r.clone();
    return caches.open(CACHE).then(function(c){return c.put(e.request,copy);}).then(function(){return r;});
  });
  e.waitUntil(fresh.catch(function(){}));
  e.respondWith(caches.open(CACHE).then(function(c){return c.match(e.request,{ignoreSearch:true});}).then(function(hit){return hit||fresh;}));
});
