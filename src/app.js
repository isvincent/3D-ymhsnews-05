import {initScene} from './scene'
const $=s=>document.querySelector(s)
const icons={
 mute:'M11 4 5.5 9H2v6h3.5l5.5 5z M16 9l6 6m0-6-6 6',
 volume:'M11 4 5.5 9H2v6h3.5l5.5 5z M15 8q4 4 0 8 M18 5q7 7 0 14',
 help:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14 M12 17h.01',
 reset:'M3 4v6h6 M3.4 9a9 9 0 1 1 1.2 8',
 full:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
 chat:'M20 16a10 8.4 0 1 0-14.7 2L4 22l6-2q7 .6 10-4 M8 11h.2m3.7 0h.2m3.7 0h.2',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 chart:'M4 21V11h3v10zM11 21V4h3v17zM18 21V8h3v13z',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0z M12 6v4',
 hand:'M8 13V4a1.8 1.8 0 0 1 3.6 0v8-3a1.8 1.8 0 0 1 3.6 0v3-2a1.7 1.7 0 0 1 3.4 0v3a1.6 1.6 0 1 1 3.2 0v2q0 7-6 7H12q-3 0-5-3l-4-6q0-3 3-1l2 2',
 rotate:'M8 9C-2 10 0 18 12 18s14-8 4-9 M8 5l4 4-4 4M12 18l-3-3m3 3-3 3',
 close:'M6 6l12 12M6 18 18 6',external:'M10 4H4v16h16v-6M13 3h8v8m0-8L10 14'
}
const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>{
 el.insertAdjacentHTML('afterbegin',svg(el.dataset.icon))
 if(el.ariaLabel)el.title=el.ariaLabel
})
const db=window.catalog
const actual=Object.keys(db).map(Number)
const first=actual[0],latest=actual.at(-1),last=Math.max(latest,new Date().getFullYear())+10
for(let y=first;y<=latest;y++)db[y]??=[]
const years=Array.from({length:last-first+1},(_,i)=>i+first)
const total=Object.values(db).flat().length
const panel=$('#panel'),viewer=$('#viewer'),content=$('#content')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let selected=Math.max(first,latest-2),scene,sound=false,audio,timer
function chime(notes=[520]){
 if(!sound)return
 audio??=new AudioContext()
 audio.resume()
 notes.forEach((freq,i)=>{
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.09
  osc.frequency.value=freq
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.068,t+.007);gain.gain.exponentialRampToValueAtTime(.0001,t+.65)
  osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.7)
 })
}
function toast(msg){
 const el=$('#toast');el.textContent=msg;el.style.opacity=1
 clearTimeout(timer);timer=setTimeout(()=>el.style.opacity=0,1800)
}
function button(text,action,cls=''){
 const b=document.createElement('button');b.textContent=text;b.onclick=action;b.className=cls;return b
}
function renderTimeline(){
 const timeline=$('#time'),width=timeline.clientWidth
 const n=Math.min(years.length,width<265?3:width<430?5:width<700?7:11)
 const start=Math.max(first,Math.min(last-n+1,selected-Math.floor(n/2)))
 timeline.replaceChildren()
 for(let y=start;y<start+n;y++){
  const b=button('',()=>y===selected?openYear(y):select(y),(y===selected?'on ':'')+(y>latest?'future':''))
  b.innerHTML='<b>'+y+'</b>'
  b.setAttribute('aria-label',y+' 年'+(y===selected?'，開啟膠囊':'，移至此年'))
  if(y===selected)b.setAttribute('aria-current','true')
  timeline.append(b)
 }
 $('#prev').disabled=selected===first
 $('#next').disabled=selected===last
 if(!scene){
  const el=$('#fallback');el.hidden=false;el.replaceChildren()
  for(const y of years.filter(y=>Math.abs(y-selected)<2))el.append(button(y,()=>openYear(y)))
 }
}
function select(y,quiet=false){
 selected=Math.min(last,Math.max(first,y))
 scene?.setYear(selected);renderTimeline()
 if(!quiet)chime([392,523])
}
let pending
function show(title,html){
 clearTimeout(pending)
 $('h2').textContent=title
 content.innerHTML=html
 if(!panel.open)panel.showModal()
 content.scrollTop=0
}
function parse([filename,id]){
 const name=filename.replace(/\.(?:pdf|png|jpe?g)$/i,'')
 const m=name.match(/^(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})|^(\d{4})(\d\d)(\d\d)/)
 const date=m?[m[1]||m[4],m[2]||m[5],m[3]||m[6]].map(x=>x.padStart(2,'0')).join('.'):''
 const title=name.slice(m?.[0].length||0).replace(/^[\s_]+/,'').replaceAll('_',' ')||name
 return {title,id,date,filename}
}
function read(item){
 if(!navigator.onLine||$('#connection')?.hidden===false){
   let note=$('#file-status')
   if(!note){
     note=document.createElement('p')
     note.id='file-status'
     note.setAttribute('role','status')
     $('.filter').after(note)
   }
   note.textContent='目前離線。標題可以搜尋，請連上網路後再點選剪報閱讀原檔。'
   content.scrollTop=0
   return
 }
 chime([660])
 const url='https://drive.google.com/file/d/'+item.id
 $('h3').textContent=item.date+'　'+item.title
 $('#viewer a').href=url+'/view'
 $('iframe').src=url+'/preview'
 viewer.showModal()
}
function list(y){
 const items=(db[y]||[]).map(parse).sort((a,b)=>b.date.localeCompare(a.date))
 if(!items.length){
  show(y+' 年時光膠囊','<p>'+(y>latest?'這顆膠囊為未來預留，待收錄 '+y+' 年的新聞後開啟。':'這一年的資料夾目前沒有剪報。')+'</p>')
  content.append(button('查看其他年份',overview));return
 }
 show(y+' 年新聞剪報','<div class="filter"><input type="search" aria-label="搜尋當年剪報" placeholder="搜尋標題或日期"><span></span></div><div class="list"></div>')
 const input=$('input')
 input.oninput=()=>{
  const matches=items.filter(x=>(x.title+x.date).toLowerCase().includes(input.value.trim().toLowerCase()))
  $('.filter span').textContent=matches.length+' / '+items.length+' 篇'
  const rows=$('.list');rows.replaceChildren()
  for(let item of matches){
    const b=button('',()=>read(item),'row')
    b.innerHTML='<time>'+item.date.slice(5)+'</time><span></span>'+svg('right')
    b.querySelector('span').textContent=item.title
    b.title=item.filename;rows.append(b)
  }
  if(!matches.length)rows.textContent='查無相符剪報，請換個關鍵字。'
 }
 input.oninput()
}
function openYear(y){
 clearTimeout(pending);chime([392,493.88,587,784]);scene?.open(y)
 pending=setTimeout(()=>{list(y);select(y,true)},reduced||!scene?0:390)
}
function overview(){
 show('年份總覽','<p>'+first+' 至 '+latest+' 年，共 '+total+' 篇剪報。虛線標示預留膠囊。</p><div class="grid"></div>')
 for(let y of years){
   const b=button('',()=>{select(y);list(y)},y>latest?'locked':y===selected?'active':'')
   b.innerHTML=y+'<small>'+(y>latest?'預留':db[y].length+' 篇')+'</small>'
   $('.grid').append(b)
 }
}
function display(mode){
 if(!scene)return
 const preview=document.createElement('canvas')
 preview.className='preview';preview.setAttribute('aria-label','拖曳旋轉模型')
 content.prepend(preview);scene.showModel(preview,mode)
}
function stats(){
 show('典藏統計','<p>現有 '+total+' 篇剪報，涵蓋 '+actual.length+' 個年度資料夾。點選長條開啟該年膠囊。</p>')
 display('stats')
 const max=Math.max(...Object.values(db).map(l=>l.length))
 for(const y of actual.slice().reverse()){
   const bar=button('',()=>{select(y);list(y)},'bar')
   bar.innerHTML=y+'<span style="width:'+db[y].length/max*70+'%"></span>'+db[y].length
   content.append(bar)
 }
}
function guide(){
 show('檔案員小梅','<p>歡迎來到梅高新聞檔案室！我是小梅。想看最新剪報、認識我的小助手，還是看看校舍模型？</p>')
 display('guide')
 content.append(button('最新年度',()=>{select(latest);list(latest)}),button('機器人助手',()=>{
    show('新聞小助手','<p>揮揮手，抽一顆收有剪報的年份膠囊吧！</p>')
    display('robot')
    content.append(button('隨機選年',()=>{
      const choices=actual.filter(y=>db[y].length)
      const y=choices[Math.floor(Math.random()*choices.length)]
      select(y);list(y)
    }),button('返回導覽',guide))
 }),button('認識校舍模型',()=>{
    show('校舍模型','<p>這座紅磚鐘樓是為檔案室設計的想像校舍，也是膠囊中報紙的插圖。拖曳模型就能從不同方向觀賞。</p>')
    display('school');content.append(button('返回檔案室導覽',guide))
 }),button('操作說明',help))
}
function help(){
 show('操作說明','<p>點選桌上的年份膠囊，開啟當年剪報清單。可用關鍵字或日期篩選，再點標題閱讀原檔。若預覽未載入，請按右上角「另開視窗」。</p><p>用左右箭頭或下方時間軸切換年份。點「年份總覽」可直接選擇所有年份，包含未來十年。</p><p>拖曳或單指滑動旋轉視角，用滾輪或雙指縮放。按右上角的回轉箭頭回到全景。</p><p>鍵盤可用 ← → 選年份、Enter 開啟、Esc 返回。點檔案員可找小助手，點統計儀表可暫停或啟動捲盤。</p>')
 if(window.showInstall){
   const hint=document.createElement('p')
   hint.textContent='首次連網載入並完成快取後，可離線瀏覽場景、年份與標題。閱讀原檔需連網。'
   const install=button('安裝到裝置',()=>window.showInstall(content))
   install.id='install'
   content.append(hint,install)
 }
 content.append(button('詢問檔案員',guide))
}
$('#help').onclick=help;$('#guide').onclick=guide;$('#overview').onclick=overview;$('#stats').onclick=stats
$('#sound').onclick=e=>{
 sound=!sound
 const b=e.currentTarget;b.innerHTML=svg(sound?'volume':'mute')
 b.ariaLabel=b.title=sound?'關閉音效':'開啟音效'
 chime([392,523,659]);toast(sound?'音效已開啟':'音效已關閉')
}
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('瀏覽器不支援全螢幕')}
}
$('#reset').onclick=()=>{scene?.reset();chime([523,392]);toast('已回到全景')}
$('#prev').onclick=()=>select(selected-1)
$('#next').onclick=()=>select(selected+1)
let start
$('#time').onpointerdown=e=>start=e.clientX
$('#time').onpointerup=e=>{if(Math.abs(e.clientX-start)>40)select(selected+Math.round((start-e.clientX)/70))}
for(const d of [panel,viewer]){
 d.querySelector('button').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
}
panel.onclose=()=>scene?.close()
viewer.onclose=()=>$('iframe').removeAttribute('src')
document.addEventListener('keydown',e=>{
 if(panel.open||viewer.open)return
 if(e.key==='ArrowLeft')select(selected-1)
 if(e.key==='ArrowRight')select(selected+1)
 if(e.key==='Enter'&&document.activeElement===document.body)openYear(selected)
 if(e.key==='Escape')scene?.reset()
})
if(matchMedia('(pointer:coarse)').matches){
 const spans=document.querySelectorAll('.tips span')
 spans[0].lastChild.textContent='單指旋轉';spans[1].lastChild.textContent='雙指縮放'
}
try{scene=initScene($('#world'),db,years,{open:openYear})}catch(err){console.error(err)}
select(selected,true)
addEventListener('resize',renderTimeline)
