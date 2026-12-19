
const scope=self.registration.scope;
const prefix='capybara-english:'+scope+'|',key=prefix+'944d309ebbc8dbed6e94';
const files={"icon-192.png": "sha256-e4qX44ztc/KfONIoMqBjbvovXaqt7nismdKwQSapUrk=", "icon-512.png": "sha256-dMbipqaLiXnc6BSY1bHH9ewFv2Xxbt9pr2VdBGM0cIY=", "manifest.webmanifest": "sha256-KDTtwqEpEZFkMyqk1i8MiAAO2F8S5NDpMHLdMJADeLo=", "": "sha256-lE0wnrvI2+1ulCiXu+pjTpAmbB28eNk7mlxUppFCSUs="};
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const bucket=await caches.open(key);
  try{
    const requests=Object.entries(files).map(([path,integrity])=>new Request(scope+(path||'offline.bin'),{
      cache:path.startsWith('voices-')?'default':'reload',mode:'same-origin',redirect:'error',integrity
    }));
    const html=await fetch(requests.pop());
    if(!html.ok)throw Error();
    await bucket.put(scope,new Response(await html.arrayBuffer(),{headers:{'Content-Type':'text/html; charset=utf-8','X-Capybara-Home':'1.5'}}));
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
  const name=[scope+'index.html',scope+'find',scope+'find.html'].includes(path)?'':Object.keys(files).find(file=>path===scope+file);
  if(name===undefined)return;
  event.respondWith((async()=>{
    const cached=await caches.match(scope+name,{cacheName:key,ignoreVary:true});
    return cached||fetch(event.request);
  })());
});
