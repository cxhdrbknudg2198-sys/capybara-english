
const scope=self.registration.scope;
const prefix='capybara-english:'+scope+'|',key=prefix+'b26236f9fbaabe44357d';
const files={"icon-192.png": "sha256-e4qX44ztc/KfONIoMqBjbvovXaqt7nismdKwQSapUrk=", "icon-512.png": "sha256-dMbipqaLiXnc6BSY1bHH9ewFv2Xxbt9pr2VdBGM0cIY=", "manifest.webmanifest": "sha256-KDTtwqEpEZFkMyqk1i8MiAAO2F8S5NDpMHLdMJADeLo=", "voices-1-e28d664e20fa.js": "sha256-4o1mTiD6CwUghWaHAns0cJoKom25EgW8q7guZ5yw0Lc=", "voices-2-29c94b9c6e60.js": "sha256-KclLnG5g3eAg8PRtddxeHhXHAd4tlEZFVHQrepT27Bs=", "voices-3-7ec0efc51961.js": "sha256-fsDvxRlh2wsyBl2QvBo81U0KxgPiRUSgW6D1Ual2xfo=", "voices-4-9b3ec5c81c6d.js": "sha256-mz7FyBxtOxeEmW9G7Dswz2dDZbdI6/fx5N8Cp0eay78=", "voices-5-5faa0b478c9e.js": "sha256-X6oLR4yeii+17GI7qLChvIiupcBb7kTpw/t0/zbZOEk=", "voices-6-61cf61d913d0.js": "sha256-Yc9h2RPQzdAgyk+JmqJg3z6jRVHcd+UvDoffbO4a524=", "voices-7-ddac1f9bdcdc.js": "sha256-3awfm9zcY+j4TXwydtQ6dSC04qaFhLFUq+9sS+U6KsU=", "voices-8-ee617c4cbac9.js": "sha256-7mF8TLrJeIMdAVD0tNjQNgA+8SyFrjyJx+u5ZxVU6fg=", "voices-9-937deb1cc2d4.js": "sha256-k33rHMLULKOAyFcg4W2GwbDHK0E3lNjKzkUrvq6JGxE=", "voices-10-b6a9cc18c823.js": "sha256-tqnMGMgjtgBFYmcQloIyUBFV/bt0ilcizFXeoVIp930=", "": "sha256-P3/TzuqZRM27pvN2SL7aUOUvRRmhrHmgKG5KAARWEgw="};
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const bucket=await caches.open(key);
  try{
    const requests=Object.entries(files).map(([path,integrity])=>new Request(scope+path,{
      cache:path.startsWith('voices-')?'default':'reload',mode:'same-origin',redirect:'error',integrity
    }));
    await bucket.addAll(requests);
  }catch(error){
    await caches.delete(key);
    throw error;
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k!==key&&k.startsWith(prefix));
  await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  const path=url.origin+url.pathname;
  // Cache the canonical directory URL. Some hosts redirect /index.html to /.
  const name=path===scope+'index.html'?'':Object.keys(files).find(file=>path===scope+file);
  if(name===undefined)return;
  event.respondWith((async()=>{
    const cached=await caches.match(scope+name,{cacheName:key,ignoreVary:true});
    return cached||fetch(event.request);
  })());
});
