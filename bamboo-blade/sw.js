const revision="JMIANeOdob2Z8Ow2",files=[["index.html","BMze+kZadgm/B8d1FgoSxv80pNy1UWWeDriYsM2nuTE="],["assets/cover-2265fb6522f0.webp","ImX7ZSLwctUuruqiE4qXswL3sN2kFYGNZi1n2SC6/l4="],["assets/wordmark-28fc6c7dd7d4.webp","KPxsfdfUcrDvcOxvJbNTwa3bItwtbY1ZTQqnegog9tU="],["assets/portrait-8e565f2c22a6.webp","jlZfLCKm+npaFVJktBU+zzu7HSz0adqb9FE1/WHM4Ew="],["assets/square-b96a0352281b.webp","uWoDUigbelOMmANi+0O3pwlWoaiWjnn8UGzUmxCm0Jc="],["assets/grove-7e303abdcee6.webp","fjA6vc7mwemGOnLsuhfp6enOjaXTqYorQDwHTkSyLx4="],["assets/fold-b25595a8e9cd.webp","slWVqOnNURHW3kvGWMKgIyDq4NXvNLl/V2OOjDisc0w="],["assets/bridge-1c3e00d5dbdd.webp","HD4A1dvdFRxvQQ4t7HkFn0BBhi5r+MeT8e9zQbqDpcs="],["assets/maple-261c32bf8dba.webp","Jhwyv426tahdSpAP4CVW63nqWWQOxJXFmH3/hW3D9hY="],["assets/snow-c3d1823c58a0.webp","w9GCPFigiu5pMXfL7f2/jk48lVH2I4gH6dOuVdKDG7Q="],["assets/summit-c9d1e0591507.webp","ydHgWRUH0GKbNv+je/29ZC6CIMFJsbjnHawdm0Wwdgk="],["assets/sword-c861cf05ece4.mp3","yGHPBezkdLdY7qIz5/RE4yODDu+AqCQVXGR7+hGwmSs="],["assets/bamboo-b5092a9ea8e5.mp3","tQkqnqjlLH89N/ewThcY9Tl69vMc9TL/j5/F+ed32go="],["assets/play-9d41e1190582.js","nUHhGQWCFIdqGEmVgGtONk50JkXSnc8fslE+vY6hjkc="],["../visit-counter.js?v=2a1beae13689",null]];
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
