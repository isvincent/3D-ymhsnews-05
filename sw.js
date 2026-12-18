// The relative scope also supports https://<account>.github.io/<repository>/.
importScripts('./precache.js')
const scope=self.registration.scope
const prefix='ymhs-news:'+scope+':'
const name=prefix+self.revision
const urls=self.files.map(path=>new URL(path,scope).href)
const home=new URL('index.html',scope).href
const list=new URL('public/catalog.js',scope).href
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(name)
   await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
   await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   const old=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==name)
   await Promise.all(old.map(key=>caches.delete(key)))
   await self.clients.claim()
 })())
})
async function load(url){
 const cache=await caches.open(name)
 const saved=await cache.match(url)
 if(saved&&url!==list)return saved
 // Prefer live titles. Keep the latest working list when Drive or the host is unreachable.
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),5000)
 try{
   const res=await fetch(url,{cache:'no-cache',signal:controller.signal})
   if(!res.ok||res.redirected)return saved||res
   if(url===list&&!/javascript/i.test(res.headers.get('Content-Type')||''))return saved||res
   await cache.put(url,res.clone()).catch(()=>{})
   return res
 }catch{
   return saved||Response.error()
 }finally{clearTimeout(timer)}
}
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||request.headers.has('range'))return
 const url=new URL(request.url)
 if(url.origin!==self.location.origin)return
 url.search='';url.hash=''
 const target=url.href===scope?home:url.href
 if(urls.includes(target))event.respondWith(load(target))
})
