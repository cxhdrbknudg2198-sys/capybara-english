
const scope=self.registration.scope;
const prefix='capybara-english:'+scope+'|',key=prefix+'63515f3d041db649a490';
const files={"icon-192.png": "sha256-e4qX44ztc/KfONIoMqBjbvovXaqt7nismdKwQSapUrk=", "icon-512.png": "sha256-dMbipqaLiXnc6BSY1bHH9ewFv2Xxbt9pr2VdBGM0cIY=", "manifest.webmanifest": "sha256-KDTtwqEpEZFkMyqk1i8MiAAO2F8S5NDpMHLdMJADeLo=", "voices-1-a730daf660c0.js": "sha256-pzDa9mDA/fhvCbdGIoTOV0PiwT6RqZ0cGxJF/Tbg8Yg=", "voices-2-248a1009ab93.js": "sha256-JIoQCauTF3+Gqq+2Wouh2el6EnF/RShpWjQncTYilhE=", "voices-3-56da1581fd42.js": "sha256-VtoVgf1CsL1czaa7jU1wjxWgXtluuAI5woIvNe3cqqQ=", "voices-4-5acc7ef09265.js": "sha256-Wsx+8JJl5uv4IdbNqtjhB+qsRT4rXr4Yml++8gUMzAQ=", "voices-5-74840c79d40f.js": "sha256-dIQMedQPgBt4nr9rweRrjbJsZvEVD5PJFO7tk8IbdGU=", "voices-6-e2d9b02d0a53.js": "sha256-4tmwLQpTtG4wtfxRgukG69ukUZdgVT99Ry1c0SmXTSk=", "": "sha256-sFSvnhyULBTaoQAYtMo3kdtkmtMxdt96gzYlTfvNpm4="};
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
