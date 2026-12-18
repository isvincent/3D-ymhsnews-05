import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {once} from 'node:events'
import {site} from './server.mjs'
mkdirSync('screenshots',{recursive:true})
const base='/News-Test/'
const server=site(base).listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+base
const context=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,hasTouch:true,reducedMotion:'reduce',args:['--enable-unsafe-swiftshader']})
try{
 const page=await context.newPage()
 const errors=[]
 page.setDefaultTimeout(15000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
 await page.goto(url,{waitUntil:'networkidle'})
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 const detail=await page.evaluate(async()=>{
  const reg=await navigator.serviceWorker.ready
  const manifest=await (await fetch('manifest.webmanifest')).json()
  const sizes=await Promise.all(manifest.icons.map(async item=>{
   const i=new Image(); i.src=item.src; await i.decode()
   return [i.width+'x'+i.height,item.sizes]
  }))
  const keys=await caches.keys()
  return {scope:reg.scope,manifest,sizes,count:(await (await caches.open(keys[0])).keys()).length}
 })
 console.log('PWA',detail.scope,detail.count,'files')
 assert.equal(detail.scope,url)
 assert.equal(detail.manifest.start_url,'./index.html')
 for(const [size,expected] of detail.sizes)assert.equal(size,expected)
 assert(detail.count>=22)
 const cdp=await context.newCDPSession(page)
 await cdp.send('Page.enable')
 const report=await cdp.send('Page.getInstallabilityErrors')
 console.log('Chrome installability',report.installabilityErrors)
 assert.equal(report.installabilityErrors.length,0)
 await cdp.detach()
 const shot=async name=>page.screenshot({path:'screenshots/'+name+'.png'})
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1366,768],[1920,1080]]){
   await page.setViewportSize({width,height})
   await page.waitForTimeout(270)
   const size=width+'x'+height
   await shot('rwd-'+size)
   const issues=await page.evaluate(()=>{
     const selectors=['#prev','#next','#time button','#overview','#stats','#sound','#reset','#help','#guide']
     const list=Array.from(document.querySelectorAll(selectors.join(',')))
     return list.filter(e=>{
      const r=e.getBoundingClientRect()
      return r.width<1||r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||!e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
     }).map(el=>el.id||el.textContent)
   })
   console.log(size,issues)
   assert.deepEqual(issues,[])
 }
 await page.setViewportSize({width:390,height:844})
 await page.click('#help')
 await page.waitForSelector('#install')
 await page.click('.close')
 const port=server.address().port
 server.close()
 server.closeAllConnections()
 await context.setOffline(true)
 for(const path of ['index.html','']){
   const response=await page.goto(url+path,{waitUntil:'networkidle'})
   console.log('Document from service worker',response.fromServiceWorker(),await page.evaluate(()=>[location.pathname,navigator.onLine,typeof window.showInstall,document.querySelector('#connection')?.hidden]))
   assert(response.fromServiceWorker())
   await page.waitForSelector('#connection')
   assert(await page.locator('#fallback').isHidden())
 }
 await shot('offline')
 await page.tap('#overview')
 await page.locator('.grid button').filter({hasText:'2024'}).tap()
 await page.fill('input','12.23')
 assert(await page.locator('.row').count()>0)
 await page.locator('.row').first().tap()
 await page.waitForSelector('#file-status')
 assert(!await page.locator('iframe').getAttribute('src'))
 await shot('offline-list')
 server.listen(port,'127.0.0.1')
 await once(server,'listening')
 await context.setOffline(false)
 await page.bringToFront()
 await page.waitForSelector('#file-status',{state:'detached'})
 assert.deepEqual(errors,[])
 console.log('Offline search and reconnect PASS')
}finally{await context.close();server.close()}
