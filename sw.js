
const scope=self.registration.scope;
const prefix='capybara-english:'+scope+'|',key=prefix+'5463fd73be415a46ad85';
const files={"icon-192.png": "sha256-e4qX44ztc/KfONIoMqBjbvovXaqt7nismdKwQSapUrk=", "icon-512.png": "sha256-dMbipqaLiXnc6BSY1bHH9ewFv2Xxbt9pr2VdBGM0cIY=", "manifest.webmanifest": "sha256-KDTtwqEpEZFkMyqk1i8MiAAO2F8S5NDpMHLdMJADeLo=", "voices-1-5bcb0a42d6d5.js": "sha256-W8sKQtbVWCvEYrEAD3hhSkkMInSG+bCQlJYTgBSIikg=", "voices-2-a81d6fb36499.js": "sha256-qB1vs2SZoC1bu6gYZuwFDXkGgMQc+QJOOaOX/VmabZE=", "voices-3-d4aeb4ba1e7e.js": "sha256-1K60uh5+yzx9x6axM5LhAwaiQ0CBXsh8BZlyB+JwhAA=", "voices-4-0b3262c0b6e7.js": "sha256-CzJiwLbngvbJLt+oUis2On4qx3tB6FIxDyyPeKHWBtQ=", "voices-5-8839aa28614b.js": "sha256-iDmqKGFLQFADiM+hmdDurqZ5emIS1Y/gG8IEbpO2j8E=", "voices-6-1b8896bec85a.js": "sha256-G4iWvsha+P2W38Y2qg8NhjB5uAW4YB7GhlQZ8R6GedM=", "voices-7-b697f4f2273f.js": "sha256-tpf08ic/aMMHrrS7dgftxJVpI1fY0g2LkFcdPjAKGR4=", "voices-8-0aa222c789f4.js": "sha256-CqIix4n0ZeXT+JAOE7ZWSTjB9M3uq0mzqB/ToBs38+k=", "voices-9-6e50e5ed195c.js": "sha256-blDl7RlcfNIxTJ3SipfTx/yxKP6HcZ1EiLPLmAgrMXE=", "voices-10-a160910999d7.js": "sha256-oWCRCZnXyEta/KczIJUWiOU8QbEuozLjJsI92GsQMDc=", "": "sha256-uvPREEyNKUAglv4KWneval2WaiZVEWY4FXegZ4nGxhQ="};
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
