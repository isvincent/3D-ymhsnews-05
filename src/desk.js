import * as T from 'three'
import {surface,mesh,basic} from './capsule'

// A horizontal writing table becomes visible beyond the perspective of the room backdrop.
export function desk(){
 const g=new T.Group()
 const grain=surface(2048,1024,(ctx,w,h)=>{
   let seed=705
   const noise=()=>((seed=seed*16807%2147483647)/2147483647)
   const img=ctx.createImageData(w,h)
   for(let y=0;y<h;y++){
     let streak=0,line=noise()*.1
     for(let x=0;x<w;x++){
       let u=x/w,v=y/h
       const swirl=2*Math.sin(v*24+u*14)+6*Math.sin(v*10+Math.cos(u*8)*.9)+1.1*Math.sin(u*35+v*5)
       streak=.95*streak+noise()-.5
       let a=.64+line+noise()*.14+streak*.037+.09*Math.sin(swirl+v*117)+.065*Math.sin(swirl*3+v*152)+.06*Math.sin(swirl*5+v*512)
       const idx=(y*w+x)*4
       if(y%170===0)a*=.45
       img.data.set([110*a,60*a,31*a,255],idx)
     }
   }
   ctx.putImageData(img,0,0)
   for(let j=0;j<18000;j++){
     let x=noise()*w,y=noise()*h
     ctx.fillStyle=noise()>.46?'#1a09050f':'#ffd88b0b'
     ctx.fillRect(x,y,noise()*110,noise()*1.8)
   }
 })
 grain.anisotropy=8
 const material=basic(0xffffff,{map:grain,transparent:true,depthWrite:false})
 const top=mesh(g,new T.CircleGeometry(1,128),material)
 top.rotation.x=-Math.PI/2;top.renderOrder=-4
 const ring=basic(0xcc9960,{transparent:true,depthWrite:false})
 for(let r of [.93,.94,.985]){
   const rim=mesh(g,new T.RingGeometry(r,r+.002,128),ring,0,.001)
   rim.rotation.x=-Math.PI/2;rim.renderOrder=-3
 }
 const skirt=mesh(g,new T.CylinderGeometry(1,.99,.46,128,1,true),basic(0x241307,{transparent:true,depthWrite:false}),0,-.23)
 skirt.renderOrder=-4
 return {g,update(cam,ratio,scale){
   const opacity=T.MathUtils.smoothstep(Math.abs(cam.pitch-.17)*4+Math.abs(cam.yaw)*1.6+Math.abs(cam.zoom-1),0,.39)
   g.visible=opacity>0
   g.position.y=-2.13*scale-.006
   const r=Math.max(9,4*ratio+3.5)
   g.scale.set(r,1,r)
   material.opacity=skirt.material.opacity=opacity;ring.opacity=opacity*.6
 }}
}
