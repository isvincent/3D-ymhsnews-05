import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {update} from './sync.mjs'
const types={'.js':'text/javascript','.html':'text/html; charset=UTF-8','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
export function site(base='/'){
 return http.createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(!path.startsWith(base))throw Error()
    const name=path.slice(base.length)||'index.html'
    if(!/^(index\.html|manifest\.webmanifest|(?:sw|pwa|precache)\.js|public\/(?:(?:fonts|icons)\/)?[\w校徽.-]+)$/.test(name)||!types[extname(name)])throw Error()
    const bytes=await readFile(new URL('./'+name,import.meta.url))
    res.writeHead(200,{'Content-Type':types[extname(name)],'Cache-Control':'no-cache'})
    res.end(bytes)
  }catch{res.writeHead(404).end()}
 })
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||4180)
 site().listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
 if(process.env.NO_SYNC!=='1'){
   const refresh=()=>update().catch(e=>console.warn('目前使用本機索引',e.message))
   refresh()
   setInterval(refresh,3600000)
 }
}
