// QUENNE-MUSIC — offline pocket service worker.
// Caches the page shell on install, and every song the first time it is
// played (the page itself also puts played songs into the "qm-songs" cache).
// Cache-first for songs; if anything fails, the network answers as before.
var SHELL = 'qm-shell-v1';
var SONGS = 'qm-songs';

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(SHELL).then(function(c){
      return c.addAll(['./', './index.html']);
    }).then(function(){ return self.skipWaiting(); }).catch(function(){})
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function(e){
  var url;
  try { url = new URL(e.request.url); } catch(err){ return; }
  if (url.pathname.slice(-4) === '.mp3') {
    e.respondWith(
      caches.open(SONGS).then(function(c){
        return c.match(e.request, {ignoreSearch: true}).then(function(hit){
          if (hit) { return hit; }
          return fetch(e.request).then(function(res){
            if (res && res.status === 200) {
              try { c.put(e.request, res.clone()); } catch(err){}
            }
            return res;
          });
        });
      }).catch(function(){ return fetch(e.request); })
    );
    return;
  }
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).catch(function(){
        return caches.open(SHELL).then(function(c){ return c.match('./index.html'); });
      })
    );
  }
});
