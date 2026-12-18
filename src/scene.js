import * as T from 'three'
import {archivist} from './guide'
import {desk} from './desk'
import {environment,capsule,glow} from './capsule'
import {photoOfSchool,reporter,consoleModel,school} from './museum'
export function initScene(canvas,db,years,callbacks){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,100)
 scene.environment=environment(renderer);scene.environmentIntensity=1.09
 const photo=photoOfSchool(renderer)
 const key=new T.DirectionalLight(0xffedd3,1.88);key.position.set(-4,6,4)
 const rim=new T.DirectionalLight(0xffbf65,3.3);rim.position.set(1,4,-5)
 const fill=new T.HemisphereLight(0xfff3db,0xaf7652,1.05)
 scene.add(key,rim,fill)
 const tubes=Array.from({length:5},(_,i)=>capsule(i,photo))
 const table=desk();scene.add(table.g)
 const rack=new T.Group()
 scene.add(rack);rack.add(...tubes.map(t=>t.root))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const particles=new T.BufferGeometry()
 particles.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:220},()=>[Math.random()*24-12,Math.random()*10-4,Math.random()*8-6]).flat(),3))
 const dust=new T.Points(particles,new T.PointsMaterial({map:glow,color:0xffdc8d,size:.06,opacity:.8,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 scene.add(dust)
 const room=document.querySelector('#room')
 const ray=new T.Raycaster(),pointer=new T.Vector2(),touch=new Map()
 let ratio=1,portrait=false,selected,hover,opening,started=0,delta=0,switched=0,dirty=true
 const home={yaw:0,pitch:.17,zoom:1}
 const cam={...home},target={...home}
 function resize(){
   const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight
   ratio=width/height;portrait=ratio<.65
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(3400000/width/height)))
   renderer.setSize(width,height,false)
   camera.aspect=ratio;camera.updateProjectionMatrix()
   dirty=true
 }
 resize();addEventListener('resize',resize)
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas)
 function setYear(y){
   if(selected===y){reset();return}
   delta=selected?Math.sign(y-selected):0
   selected=y;switched=performance.now()
   for(let [i,t] of tubes.entries()){
    const year=y+i-2
    t.root.visible=year>=years[0]&&year<=years.at(-1)
    if(t.root.visible)t.setYear(year,db[year]?.length||0,!(year in db))
   }
   reset()
 }
 function reset(){
   Object.assign(target,home);opening=null;dirty=true
   document.body.classList.remove('explore')
 }
 function updateCam(){
   let moved=false
   for(const k of Object.keys(cam)){
     if(Math.abs(cam[k]-target[k])>.0001){cam[k]+=(target[k]-cam[k])*(reduced?1:.23);moved=true}
     else cam[k]=target[k]
   }
   const {pitch,yaw,zoom}=cam
   const r=12.32/zoom
   camera.position.set(r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch),r*Math.cos(yaw)*Math.cos(pitch))
   camera.lookAt(0,0,0);camera.updateMatrixWorld()
   const off=Math.min(3,Math.abs(yaw))
   room.style.transform='translateX(-50%) scale('+(1+off*.17+Math.max(zoom-1,0)*.06+Math.abs(pitch-.17)*.3)+') translate('+(-Math.sin(yaw)*5.7)+'%,'+((pitch-.17)*12)+'%)'
   return moved
 }
 const clamp=T.MathUtils.clamp
 function explore(){
   dirty=true
   document.body.classList.toggle('explore',Math.abs(target.yaw)>.085||Math.abs(target.pitch-.17)>.076||Math.abs(target.zoom-1)>.1)
 }
 function zoom(factor){
   target.zoom=clamp(target.zoom*factor,.71,2.4);explore()
 }
 function pick(e){
   const rect=canvas.getBoundingClientRect()
   pointer.set((e.clientX-rect.left)/rect.width*2-1,1-2*(e.clientY-rect.top)/rect.height)
   ray.setFromCamera(pointer,camera)
   const hits=ray.intersectObjects(tubes.filter(t=>t.root.visible).map(t=>t.body),true)
   let hit=hits[0]?.object
   while(hit&&!hit.userData.year)hit=hit.parent
   return hit?.userData.year
 }
 let anchor,drag=false,dist=0
 const span=()=>{const [a,b]=touch.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId)
   touch.set(e.pointerId,e);anchor=e
   drag=touch.size>1
   if(drag)dist=span()
 }
 canvas.onpointermove=e=>{
   if(!touch.has(e.pointerId)){
     if(e.pointerType==='mouse'){
      hover=pick(e);dirty=true;canvas.style.cursor=hover?'pointer':'grab'
     }
     return
   }
   if(!drag&&Math.hypot(e.clientX-anchor.clientX,e.clientY-anchor.clientY)<5)return
   const old=touch.get(e.pointerId);touch.set(e.pointerId,e);drag=true
   if(touch.size>1){const s=span();if(dist>0)zoom(s/dist);dist=s;return}
   target.yaw-=(e.clientX-old.clientX)*.006
   target.pitch=clamp(target.pitch+(e.clientY-old.clientY)*.005,.045,1.1)
   explore()
 }
 canvas.onpointerup=e=>{
   if(!drag&&touch.size===1){
     const y=pick(e)
     if(y)callbacks.open(y)
   }
   touch.delete(e.pointerId)
 }
 canvas.onpointercancel=e=>{touch.delete(e.pointerId);drag=true}
 canvas.onpointerleave=()=>{hover=null;dirty=true}
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode?.03:.001)))},{passive:false})
 let last=0,preview=null
 function frame(now){
  requestAnimationFrame(frame)
  if(document.hidden)return
  if(preview){
    if(now-last>33){last=now;preview(now/1000)}
    return
  }
  if(document.querySelector('dialog[open]')&&!dirty)return
  const shifting=!reduced&&now-switched<500
  if(!dirty&&!shifting&&!opening&&(reduced||now-last<32))return
  last=now
  const t=reduced?0:now/1000
  dirty=updateCam()
  const w=ratio*10
  const tablet=!portrait&&ratio<1.22
  const stageScale=portrait?Math.min(.96,w*.194):tablet?Math.min(.94,w*.12):Math.min(1,w*.076)
  table.update(cam,ratio,stageScale)
  const spacing=portrait?w*.457:tablet?w*.296:w*.174
  tubes.forEach(({root,body,lid,shine,aura,paper},i)=>{
    root.visible=selected+i-2>=years[0]&&selected+i-2<=years.at(-1)&&(!tablet||Math.abs(i-2)<=1)
    if(!root.visible)return
    const k=i-2,d=Math.abs(k),y=root.userData.year
    const a=shifting?delta*(1-(now-switched)/500)**4:0
    const size=stageScale*(1-.097*d)
    root.position.set(spacing*(k+a)*(1+d*.035),-2.13*stageScale,-d*.49*stageScale)
    root.scale.setScalar(size)
    body.rotation.y=-Math.atan2(k*spacing,12.14)
    const lift=opening===y?Math.min(1,(now-started)/380):0
    body.position.y=hover===y&&!touch.size?.052:0
    lid.position.y=lift*.62;lid.rotation.y=lift*.45
    paper.position.y=1.885+.21*lift
    shine.material.opacity=(k===0?.38:.20)+Math.sin(t*2+i)*.034
    aura.material.opacity=.5+.19*Math.cos(t*2+i)
  })
  dust.position.y=.22*Math.sin(t*.5);dust.position.x=.31*Math.cos(t*.3)
  renderer.render(scene,camera)
 }
 requestAnimationFrame(frame)
 const models={}
 function showModel(node,mode){
   const ctx=node.getContext('2d')
   if(!models[mode])models[mode]=mode==='guide'?archivist():mode==='robot'?reporter():mode==='stats'?consoleModel(Object.keys(db).map(Number),db):{g:school()}
   const obj=models[mode]
   let yaw=0,pressed=null,paused=false
   node.onpointerdown=e=>{pressed=e.clientX;node.setPointerCapture(e.pointerId)}
   node.onpointermove=e=>{if(pressed!==null){yaw+=(e.clientX-pressed)*.013;pressed=e.clientX}}
   node.onpointerup=()=>pressed=null
   node.onclick=()=>{if(mode==='stats')paused=!paused}
   const stage=new T.Scene()
   stage.environment=scene.environment
   stage.add(obj.g,key.clone(),rim.clone(),fill.clone())
   let view=new T.PerspectiveCamera(36,1,.1,50)
   preview=t=>{
     if(!node.isConnected||!node.closest('dialog[open]')){preview=null;resize();return}
     const aspect=node.clientWidth/node.clientHeight
     if(node.width!==Math.round(node.clientWidth*1.6)||node.height!==Math.round(node.clientHeight*1.6)){
       node.width=Math.round(node.clientWidth*1.6);node.height=Math.round(node.clientHeight*1.6)
       renderer.setPixelRatio(1);renderer.setSize(node.width,node.height,false)
       view.aspect=aspect;view.updateProjectionMatrix()
     }
     if(!reduced&&!paused)obj.update?.(t)
     obj.g.rotation.y=yaw+(reduced?0:Math.sin(t*.55)*.09)
     const y=mode==='school'?1.1:mode==='robot'?.25:mode==='guide'?.18:0
     view.position.set(0,mode==='school'?4:1,Math.max(8,['guide','robot'].includes(mode)?8/aspect:16/aspect))
     view.lookAt(0,y,0)
     renderer.render(stage,view)
     ctx.clearRect(0,0,node.width,node.height);ctx.drawImage(canvas,0,0)
   }
 }
 return {setYear,reset,showModel,open(y){opening=y;started=performance.now();dirty=true},close(){opening=null;dirty=true}}
}
