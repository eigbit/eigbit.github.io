const revision="oEIIJPgDJNp7Mzbb",files=[["index.html","qZQjmF72xzbhmEpWfBh8a7HXKKz5IO+DdhsZLR+JvHQ="],["assets/spring-1beb74c5d1ba.webp","G+t0xdG6mwzDSGwR4cYSTBkfEv4QLgBfFG1j5Wf+sHU="],["assets/title-97b1b0c87a02.webp","l7GwyHoCRfsEA7gJE/PH3NKi3GAF9evpj9EATG2944k="],["assets/bamboo-3beb5f8c88e4.webp","O+tfjIjkEaB6gTHk6pExSPW0xS7n0G1uZKXL5C3Z83E="],["assets/autumn-6fe7a6c5f824.webp","b+emxfgkxfc2nY2jKi85auZSdo0O+YURXcgtp2TvPgs="],["assets/winter-1c112b46c2a9.webp","HBErRsKpLDHDWsk/vvKOVb3/ArjA1ZWIrPnveRjsDN4="],["assets/dream-a8ef415d6e71.webp","qO9BXW5x6Sa0lpLcUIUuez7O6rtzoM64yrw4Nscm4nQ="],["assets/guizhou-79522abb661f.mp3","eVIqu2YflrsQNVcPM2C+hCNRkb40IsLKThSEIdWEfkg="],["assets/play-f33a22c4995a.js","8zoixJlaMEl+IrO5huS4nUzWyoBZdkgXyW0KIx9IpAs="],["../visit-counter.js?v=2a1beae13689",null]];
// One worker per game (or gallery) directory. No root scope, no third-party
// requests, no preview downloads, no access to gameplay or saved progress.
const scopeURL = self.registration.scope
const prefix = 'pocket-static:' + new URL(scopeURL).pathname + ':'
const cacheKey = prefix + revision
const shell = new URL('index.html',scopeURL).href
const resources = new Map(files.map(([url,hash])=>[new URL(url,scopeURL).href,hash]))
async function install() {
  const store=await caches.open(cacheKey)
  async function fill([url,hash]) {
    const options={cache:url===shell?'no-cache':'force-cache',credentials:'same-origin'}
    if(hash)options.integrity='sha256-'+hash
    const response=await fetch(url,options)
    if(!response.ok)throw Error('Unavailable asset')
    await store.put(url,response)
  }
  // The shell and code are essential. Gallery decoration is best-effort.
  const list=[...resources]
  for(const item of list)if(item[1])await fill(item)
  await Promise.all(list.filter(item=>!item[1]).map(item=>fill(item).catch(()=>{})))
  await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(install()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheKey).map(k=>caches.delete(k)))
  await self.clients.claim()
})()))
async function respond(request,isPage) {
  const cached=await caches.open(cacheKey).then(c=>c.match(isPage?shell:request.url,{ignoreVary:true})).catch(()=>null)
  if(!cached)return fetch(request)
  if(!isPage)return cached
  // A stalled or truncated navigation must not replace a known complete page.
  const c=new AbortController()
  let tid
  const network=fetch(request,{signal:c.signal}).then(async r=>{
    if(!r.ok)return cached
    const html=await r.clone().text()
    return html.trimEnd().endsWith('</html>')?r:cached
  }).catch(()=>cached)
  const fallback=new Promise(resolve=>{tid=setTimeout(()=>{c.abort();resolve(cached)},2600)})
  try{return await Promise.race([network,fallback])}finally{clearTimeout(tid)}
}
self.addEventListener('fetch',event=>{
  const r=event.request
  if(r.method!=='GET'||r.headers.has('range'))return
  const u=new URL(r.url)
  if(u.origin!==self.location.origin)return
  const plain=u.origin+u.pathname
  const isPage=r.mode==='navigate'&&(plain===scopeURL||plain===shell)
  if(isPage||(resources.has(r.url)&&plain!==shell))event.respondWith(respond(r,isPage))
})
