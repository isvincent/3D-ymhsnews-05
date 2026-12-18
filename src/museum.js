import * as T from 'three'
import {mesh,brass,black,edge,bronze,rubber,basic,lit,cylinder,surface,lathe} from './capsule'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
function box(p,m,x,y,z,w,h,d){
 return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
}
function ball(p,m,x,y,z,r){
 return mesh(p,new T.SphereGeometry(r,28,20),m,x,y,z)
}
function combine(group){
 const mats=new Set(group.children.map(m=>m.material))
 for(let mat of mats){
  const meshes=group.children.filter(m=>m.material===mat)
  if(meshes.length<2)continue
  const geo=mergeGeometries(meshes.map(m=>{m.updateMatrix();return m.geometry.applyMatrix4(m.matrix)}))
  group.remove(...meshes);mesh(group,geo,mat)
  meshes.forEach(m=>m.geometry.dispose())
 }
}
export function school(){
 const b=new T.Group()
 const brick=lit(0xb26339),stone=lit(0xf1d79b),roof=lit(0x265653),window=lit(0x284045),hedge=lit(0x446d37)
 box(b,brick,0,1,0,8,2,1.6)
 for(let side of [-1,1]){
  box(b,brick,side*3.8,1.18,.66,1.48,2.36,3.2)
  box(b,roof,side*3.8,2.43,.66,1.66,.19,3.45)
  for(let y of [.5,1.24,1.98])for(let j=-1;j<=1;j++)box(b,window,side*3.8+j*.39,y,2.27,.31,.53,.045)
 }
 for(let j=0;j<3;j++){
  box(b,stone,0,.05+j*.68,.88,6.4,.09,.37)
  for(let i=-7;i<=7;i++){
   box(b,window,i*.417,.39+j*.68,.817,.345,.435,.07)
   box(b,stone,i*.417+.2,.39+j*.68,.96,.06,.67,.11)
  }
 }
 box(b,roof,0,2.1,.05,6.4,.16,2.1)
 box(b,stone,0,1.45,.92,1.44,2.9,.86)
 box(b,brick,0,1.44,1.37,1.19,2.76,.07)
 box(b,roof,0,2.98,.92,1.66,.19,1.1)
 box(b,window,0,.45,1.46,.88,.91,.1)
 for(let i=-1;i<=1;i++)box(b,window,i*.32,1.53,1.46,.23,.84,.11)
 const clock=ball(b,stone,0,2.42,1.45,.28);clock.scale.z=.22
 box(b,black,0,2.5,1.53,.025,.18,.02)
 box(b,black,.051,2.42,1.53,.124,.03,.02)
 for(let i=-3;i<=3;i++)if(i){
  box(b,bronze,i,.45,2,.09,.86,.09)
  ball(b,hedge,i,.91,2,.32).scale.y=1.4
 }
 box(b,hedge,0,-.08,.8,9.3,.15,4)
 combine(b)
 return b
}
export function photoOfSchool(renderer){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.6,.1,90)
 scene.background=new T.Color(0xd8d8d8)
 scene.add(school(),new T.HemisphereLight(0xffffff,0xffeedd,2))
 let light=new T.DirectionalLight(0xffedcb,2.7);light.position.set(-5,6,3);scene.add(light)
 camera.position.set(3.7,2.1,11);camera.lookAt(0,1.3,.85)
 renderer.setSize(480,300,false);renderer.render(scene,camera)
 const c=document.createElement('canvas')
 c.width=480;c.height=300;c.getContext('2d').drawImage(renderer.domElement,0,0)
 return c
}
export function consoleModel(years,data){
 const g=new T.Group(),reels=[],needle=[]
 const total=years.reduce((n,y)=>n+data[y].length,0)
 box(g,rubber,0,0,0,8.7,3.35,1.2)
 box(g,brass,0,0,.6,8.56,3.21,.05)
 box(g,black,0,0,.66,8.36,3.04,.1)
 for(let side of [-1,1]){
   const spool=new T.Group();g.add(spool);spool.position.set(-2.34+side*.93,.46,.81)
   for(let [r,d,z,m] of [[.91,.16,0,bronze],[.81,.16,.07,rubber],[.21,.21,.14,edge],[.09,.23,.15,black]]){
    let plate=cylinder(spool,r,d,0,m);plate.rotation.x=Math.PI/2;plate.position.z=z
   }
   mesh(spool,new T.TorusGeometry(.85,.045,12,48),edge,0,0,.15)
   for(let i=0;i<3;i++){
    let a=i*Math.PI*2/3
    box(spool,brass,.46*Math.sin(a),.46*Math.cos(a),.17,.16,.78,.055).rotation.z=-a
   }
   reels.push(spool)
   const x=-2.34+side*.95
   const dial=surface(320,144,(c,w,h)=>{
    c.fillStyle='#ffdc8b';c.fillRect(0,0,w,h)
    c.translate(160,145)
    for(let i=-10;i<=10;i++){
     c.save();c.rotate(i*.086);c.fillStyle=i>6?'#b21200':'#382615';c.fillRect(-2,-132,4,i%5?13:27);c.restore()
    }
    c.fillStyle='#53341a';c.font='bold 26px Georgia';c.fillText('VU',-20,-44)
   })
   mesh(g,new T.PlaneGeometry(1.65,.74),basic(0xffffff,{map:dial}),x,-.91,.751)
   const pivot=new T.Group();pivot.position.set(x,-1.26,.77);g.add(pivot);needle.push(pivot)
   box(pivot,black,0,.32,0,.02,.64,.04)
 }
 const screen=surface(960,630,(c,w,h)=>{
  c.fillStyle='#091d1a';c.fillRect(0,0,w,h)
  c.fillStyle='#ffe0a0';c.font='bold 54px serif';c.fillText('梅高新聞典藏',54,86)
  c.font='46px Georgia';c.fillText(total+'  篇',686,86)
  const max=Math.max(...years.map(y=>data[y].length))
  const dx=856/years.length
  years.forEach((y,i)=>{
    const h=data[y].length/max*345
    c.fillStyle='#8aedc6';c.fillRect(52+i*dx,522-h,dx*.7,h)
    c.font='28px Georgia';c.fillText(data[y].length,53+i*dx,508-h)
  })
  c.font='37px Georgia';c.fillText(years[0],50,590);c.fillText(years.at(-1),817,590)
 })
 mesh(g,new T.PlaneGeometry(4.24,2.78),basic(0xffffff,{map:screen}),1.89,0,.735)
 return {g,update(t){reels.forEach(r=>r.rotation.z=-t*1.5);needle.forEach((o,i)=>o.rotation.z=Math.sin(t*5+i)*.45+.19*Math.sin(t*17))}}
}
// A brass automaton in the archivist's workroom.
export function reporter(){
 const g=new T.Group(),head=new T.Group(),arm=new T.Group()
 g.add(head,arm);head.position.y=.96;arm.position.set(1,.12,0)
 const ivory=lit(0xffe5ae)
 lathe(g,[[0,-1.63],[1.18,-1.63],[1.15,-1.34],[.86,-1.18],[.8,.15],[.65,.36],[.2,.43],[.2,.74]],brass)
 cylinder(g,.9,.23,-1.14,black)
 cylinder(g,1.19,.08,-1.57,edge)
 box(g,black,0,-.39,.78,1.15,.64,.13)
 const screen=surface(350,180,(c,w,h)=>{
  c.fillStyle='#112a27';c.fillRect(0,0,w,h);c.fillStyle='#ffe39c';c.font='bold 72px Georgia';c.fillText('PRESS',48,115)
 })
 mesh(g,new T.PlaneGeometry(1,.51),basic(0xffffff,{map:screen}),0,-.39,.85)
 ball(head,brass,0,0,0,1).scale.y=.86
 for(let s of [-1,1]){
  ball(head,black,s*.93,.03,0,.28)
  ball(head,edge,s*.36,.1,.82,.344)
  ball(head,ivory,s*.36,.1,.85,.285)
  ball(head,black,s*.36,.1,1.05,.135)
  ball(head,basic(0xffee9c),s*.36+.036,.137,1.17,.048)
  ball(g,bronze,s*.89,.13,0,.29)
 }
 mesh(head,new T.TorusGeometry(.25,.034,10,28,Math.PI*.77),black,0,-.137,.78).rotation.z=Math.PI*1.11
 cylinder(head,1.16,.09,.64,black)
 lathe(head,[[.87,.66],[.76,1.14],[.67,1.24],[0,1.24]],black)
 cylinder(head,.86,.13,.76,brass)
 cylinder(arm,.139,1.18,.62,brass)
 ball(arm,edge,0,1.36,0,.28)
 for(let i=-1;i<=1;i++)ball(arm,brass,i*.17,1.635,0,.106).scale.y=2.5
 cylinder(g,.14,1.33,-.55,brass).position.x=-1.02
 ball(g,edge,-1.02,-1.24,0,.23)
 return {g,update(t){head.rotation.y=.22*Math.sin(t*1.6);arm.rotation.z=-.56+.39*Math.sin(t*5)}}
}
