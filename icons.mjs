// Export the original school crest to standard PWA icon sizes.
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const chrome=await chromium.launch({channel:'chrome',headless:true})
try {
 const page=await chrome.newPage()
 const src='data:image/jpeg;base64,'+readFileSync('public/校徽.jpg').toString('base64')
 mkdirSync('public/icons',{recursive:true})
 for(const [name,size,scale] of [['icon-192',192,.78],['icon-512',512,.78],['apple-touch-icon',180,.77],['maskable-512',512,.68]]){
   const png=await page.evaluate(async({src,size,scale})=>{
     const image=new Image()
     image.src=src; await image.decode()
     const c=document.createElement('canvas')
     c.width=c.height=size
     const ctx=c.getContext('2d')
     ctx.fillStyle='#112421';ctx.fillRect(0,0,size,size)
     for(const [r,col] of [[.49,'#dfb977'],[.475,'white']]){
       ctx.fillStyle=col;ctx.beginPath();ctx.arc(size/2,size/2,size*r,0,2*Math.PI);ctx.fill()
     }
     ctx.clip()
     const d=size*scale
     ctx.imageSmoothingQuality='high'
     ctx.drawImage(image,(size-d)/2,(size-d)/2,d,d)
     return c.toDataURL().split(',')[1]
   },{src,size,scale})
   writeFileSync('public/icons/'+name+'.png',Buffer.from(png,'base64'))
 }
}finally{await chrome.close()}
