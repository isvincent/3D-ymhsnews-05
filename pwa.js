const indicator=document.querySelector('#connection')
let probe,retry
async function checkConnection(){
 clearTimeout(retry)
 probe?.abort()
 let online=navigator.onLine
 if(online&&navigator.serviceWorker?.controller){
   const controller=new AbortController()
   probe=controller
   const timer=setTimeout(()=>controller.abort(),4000)
   try{
     await fetch('./index.html',{method:'HEAD',cache:'no-store',signal:controller.signal})
   }catch{online=false}
   finally{clearTimeout(timer)}
   if(controller!==probe)return
 }else probe=null
 indicator.hidden=online
 const prompt=document.querySelector('#file-status')
 if(prompt&&online)prompt.remove()
 if(!online&&navigator.onLine)retry=setTimeout(checkConnection,15000)
}
checkConnection()
addEventListener('offline',checkConnection)
addEventListener('online',checkConnection)
addEventListener('focus',checkConnection)
let installEvent=null
addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 installEvent=event
})
addEventListener('appinstalled',()=>{
 installEvent=null
 const install=document.querySelector('#install')
 if(install)install.remove()
})
window.showInstall=async function(container){
 let info=container.querySelector('#install-info')
 if(!info){
   info=document.createElement('p')
   info.id='install-info'
   info.setAttribute('role','status')
   container.append(info)
 }
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){
   info.textContent='目前已從主畫面或應用程式開啟。'
 }else if(location.protocol==='file:'||!isSecureContext){
   info.textContent='請從 HTTPS 網站或本機預覽網址開啟，才能安裝及使用離線功能。'
 }else if(installEvent){
   const prompt=installEvent
   installEvent=null
   await prompt.prompt()
   const choice=await prompt.userChoice
   info.textContent=choice.outcome==='accepted'?'已接受安裝。':'已取消安裝，可稍後從瀏覽器選單安裝。'
 }else if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){
   info.textContent='請在 Safari 點「分享」→「加入主畫面」，如有「以 Web App 打開」選項，請開啟後按「加入」。'
 }else{
   info.textContent='請在瀏覽器選單找「安裝應用程式」或「加到主畫面」。若沒有這些選項，仍可用瀏覽器閱讀。'
 }
 info.scrollIntoView({block:'nearest'})
}
if('serviceWorker' in navigator&&isSecureContext&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
   .catch(error=>console.warn('離線快取無法啟用',error))
}
