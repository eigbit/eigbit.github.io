const revision="nJQR2zC7Nqgotmyj",files=[["index.html","uHgj/7Dp+lyDts7efRSLfq+LeRgtMe3RcSnMk+f/WyY="],["assets/bubble.webp",null],["assets/clouds.webp",null],["assets/dice.webp",null],["assets/eigbit.svg",null],["assets/floe-hero.webp",null],["assets/floe.webp",null],["assets/momo.webp",null],["assets/paws-hero.webp",null],["assets/paws.webp",null],["assets/planet-hero.webp",null],["assets/planet.webp",null],["assets/sign.svg",null],["assets/star.webp",null],["assets/toast-hero.webp",null],["assets/toast.webp",null],["icon.png",null],["../visit-counter.js?v=95c79a32aa61",null]];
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
