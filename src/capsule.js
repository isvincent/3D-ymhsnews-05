import * as T from 'three'
const tau=Math.PI*2
export function surface(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
export function mesh(parent,shape,mat,x=0,y=0,z=0){
 const m=new T.Mesh(shape,mat)
 parent.add(m);m.position.set(x,y,z)
 return m
}
export const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts})
export const lit=(color,opts)=>new T.MeshStandardMaterial({color,...opts})
export function cylinder(parent,r,h,y,mat,open=false){
 return mesh(parent,new T.CylinderGeometry(r,r,h,72,1,open),mat,0,y,0)
}
export function lathe(parent,points,mat){
 return mesh(parent,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),96),mat)
}
export const brass=lit(0xe6a454,{metalness:.9,roughness:.245})
export const edge=lit(0xffcf78,{metalness:.87,roughness:.16})
export const bronze=lit(0x895122,{metalness:.84,roughness:.31})
export const black=lit(0x19312c,{metalness:.54,roughness:.34})
export const rubber=lit(0x271b13,{roughness:.6})
export function environment(renderer){
 const tex=surface(1024,512,(g,w,h)=>{
  const gradient=g.createLinearGradient(0,0,0,h)
  ;['#fff4bc','#543928','#141518','#b97741','#211714','#120d09'].forEach((c,i)=>gradient.addColorStop(i/5,c))
  g.fillStyle=gradient;g.fillRect(0,0,w,h)
  for(let j=0;j<4;j++)for(const [a,b,l,k,col] of [[0,80,22,205,'#fff4d1'],[25,85,4,200,'white'],[36,140,7,140,'#ffda8d'],[75,98,95,216,'#110e0b'],[140,80,12,150,'#ebc282'],[175,135,31,155,'#b1cfde'],[211,135,15,155,'white'],[191,12,53,61,'white']]){
    g.fillStyle=col;g.fillRect(a+j*256,b,l,k)
  }
 })
 tex.mapping=T.EquirectangularReflectionMapping
 const pmrem=new T.PMREMGenerator(renderer)
 const result=pmrem.fromEquirectangular(tex).texture
 pmrem.dispose();tex.dispose()
 return result
}
export const glow=surface(128,128,g=>{
 const gradient=g.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.28,'#ffffff70');gradient.addColorStop(1,'#ffffff00')
 g.fillStyle=gradient;g.fillRect(0,0,128,128)
})
export function pool(p,w,h,y,z,col,opacity,shine=false){
 const plane=mesh(p,new T.PlaneGeometry(w,h),basic(col,{map:glow,transparent:true,opacity,depthWrite:false,blending:shine?T.AdditiveBlending:T.NormalBlending}),0,y,z)
 plane.rotation.x=-Math.PI/2
 return plane
}
function newspaper(index,photo){
 return surface(1536,900,(g,w,h)=>{
  let s=34+index
  const random=()=>((s=s*16807%2147483647)/2147483647)
  g.fillStyle=['#e2bf84','#e3ca98','#ddbc85','#e8c081','#e0cd9f'][index]
  g.fillRect(0,0,w,h)
  g.fillStyle='#21140c'
  g.textAlign='center'
  for(const cx of [0,768,1536]){
    g.fillRect(cx-363,64,726,7)
    g.fillRect(cx-363,76,726,2)
    g.font='900 84px PMingLiU, serif'
    g.fillText('梅 高 新 聞',cx,166)
    g.font='bold 17px Georgia'
    g.fillText('Y A N G M E I    •    S C H O O L    N E W S',cx,194)
    g.fillRect(cx-363,209,726,5)
    for(let j=-3;j<3;j++){
      const x=cx+j*121
      for(let i=0;i<50;i++){
        g.fillStyle=i%11===0?'#513929':'#67482f'
        if(i%11===0){g.fillRect(x+5,226+i*13,101,10);continue}
        for(let k=0;k<10;k++){
          if(i%10===0&&k>5)break
          g.fillRect(x+6+k*10.6,228+i*13,6+3*random(),3+4*random())
        }
      }
      g.fillRect(x,223,1,663)
    }
    let x=cx-119+(index%3-1)*50
    g.fillStyle='#cfaf78';g.fillRect(x-6,220,250,163)
    g.save()
    g.globalCompositeOperation='multiply'
    g.filter='grayscale(1) contrast(1.15)'
    g.drawImage(photo,x,227,238,150)
    g.restore()
    g.fillStyle='#382518'
  }
  for(let i=0;i<95000;i++){g.fillStyle=random()>.5?'#42200023':'#fff8cd34';g.fillRect(random()*w,random()*h,2,2)}
  let gr=g.createLinearGradient(0,0,0,h)
  for(let [t,c] of [[0,'#1e1003d9'],[.1,'#6f390800'],[.58,'#95570000'],[.79,'#341604bb'],[1,'#ffca5a']])gr.addColorStop(t,c)
  g.fillStyle=gr;g.fillRect(0,0,w,h)
 })
}
const glass=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n; varying vec3 v; void main(){vec3 N=normalize(n);vec3 V=normalize(v);float a=dot(N,V);float f=pow(1.-abs(a),2.7);float x=reflect(-V,N).x;float b=exp(-pow(abs((x+.79)*7.),2.))*.22+exp(-pow(abs((x+.62)*56.),2.))*.34+exp(-pow(abs((x-.94)*18.),2.))*.31+exp(-pow(abs((x-.84)*57.),2.))*.3;gl_FragColor=vec4(mix(vec3(1.,.92,.68),vec3(.82,.97,1.),step(.0,x)),clamp(b+f*.72+.025,.0,.9));}'
})
const ribTexture=surface(1024,32,(g,w,h)=>{
 for(let i=0;i<128;i++){
  g.fillStyle='#ffde93';g.fillRect(i*8,0,5,h)
  g.fillStyle='#89552b';g.fillRect(i*8+5,0,3,h)
 }
})
const ribs=lit(0xffc682,{metalness:.75,roughness:.3,map:ribTexture})
const bolt=new T.SphereGeometry(.04,12,8)
function lettering(year,count,future){
 return surface(768,384,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,w,0)
   ;['#0b100f','#273e36','#142522','#162e29','#080e0e'].forEach((col,i)=>grad.addColorStop(i/4,col))
   g.fillStyle=grad;g.fillRect(0,0,w,h)
   g.strokeStyle='#d7ab68';g.lineWidth=5;g.strokeRect(10,10,w-20,h-20)
   g.lineWidth=2;g.strokeRect(22,22,w-44,h-44)
   g.textAlign='center'
   g.fillStyle=future?'#d1c3a1':'#ffe2a3'
   g.shadowColor='#000';g.shadowOffsetY=6;g.shadowBlur=4
   g.font='bold 201px Times New Roman,serif';g.fillText(year,384,217)
   g.font='600 62px "Microsoft JhengHei",sans-serif'
   g.fillText(future?'尚未開放':count?count+' 篇剪報':'尚無剪報',384,319)
   for(let x of [97,671]){g.fillStyle='#ce9d55';g.fillRect(x-36,288,72,4)}
 })
}
export function capsule(index,photo){
 const root=new T.Group(),body=new T.Group(),lid=new T.Group()
 root.add(body);body.add(lid)
 pool(root,6,5.6,.005,.5,0x080302,.94)
 pool(root,4,4,.01,.24,0x090402,1)
 const shine=pool(root,3.8,5.9,.012,1.7,0xff941d,.33,true)
 pool(root,1.25,4.6,.014,1.5,0xffbc48,.24,true)
 const amber=basic(0xffcd69)
 lathe(body,[[0,0],[1.02,0],[1.07,.045],[1.07,.1],[1.04,.145],[.99,.16],[.99,.22],[.95,.26],[.89,.28],[.89,.33],[.85,.37],[0,.37]],bronze)
 cylinder(body,1.074,.044,.105,edge)
 cylinder(body,1.004,.072,.195,black)
 cylinder(body,1.009,.022,.226,amber)
 lathe(body,[[.74,.26],[.891,.31],[.891,.4],[.855,.435],[.83,.455],[.83,.57],[.87,.602],[.87,.67],[.8,.73],[.75,.73]],brass)
 cylinder(body,.86,.09,.512,ribs)
 cylinder(body,.874,.03,.646,edge)
 cylinder(body,.802,.046,.724,amber)
 const paper=cylinder(body,.615,2.74,2.055,lit(0xffedcc,{map:newspaper(index,photo),roughness:.9,emissive:0x3f1f06,emissiveIntensity:.32}))
 const paperEnd=surface(256,256,c=>{
   c.fillStyle='#644120';c.fillRect(0,0,256,256)
   for(let r=125;r>35;r-=4){
    c.strokeStyle=r%3?'#d6aa72':'#e6bf84';c.lineWidth=3
    c.beginPath();c.arc(128,128,r,0,tau);c.stroke()
   }
 })
 const end=mesh(paper,new T.CircleGeometry(.616,64),lit(0xffffff,{map:paperEnd}),0,1.372)
 end.rotation.x=-Math.PI/2
 paper.rotation.y=(index-2)*.11
 const glassBody=cylinder(body,.788,2.74,2.07,glass,true)
 glassBody.renderOrder=2
 const strap=cylinder(body,.796,.93,1.54,black)
 for(const h of [1.08,2])cylinder(body,.81,.042,h,brass)
 const plaque=mesh(body,new T.CylinderGeometry(.835,.835,.955,60,1,true,-1.13,2.26),basic(0xffffff),0,1.54)
 for(let i=0;i<6;i++){
   let a=(i+.5)*tau/6
   if(i===0||i===5)continue
   const rod=cylinder(body,.043,2.75,2.08,brass)
   rod.position.set(Math.sin(a)*.787,2.08,Math.cos(a)*.787)
   for(let h of [.85,3.28]){
    let joint=cylinder(body,.068,.24,h,edge)
    joint.position.set(rod.position.x,h,rod.position.z)
   }
 }
 for(let i=0;i<16;i++){
   let a=i*tau/16
   for(let [p,r,h] of [[body,1,.186],[lid,.839,3.685]])mesh(p,bolt,edge,Math.sin(a)*r,h,Math.cos(a)*r)
 }
 cylinder(lid,.804,.055,3.416,amber)
 lathe(lid,[[.74,3.42],[.84,3.45],[.87,3.49],[.87,3.55],[.82,3.61],[.82,3.76],[.86,3.8],[.86,3.87],[.8,3.9],[.77,3.945],[.69,3.967],[.66,3.99],[.59,4.022],[.43,4.06],[.28,4.074],[0,4.074]],brass)
 cylinder(lid,.842,.128,3.681,black)
 cylinder(lid,.875,.048,3.514,edge)
 cylinder(lid,.867,.067,3.83,ribs)
 cylinder(lid,.68,.025,3.978,edge)
 cylinder(lid,.259,.063,4.092,bronze)
 cylinder(lid,.208,.042,4.139,edge)
 cylinder(lid,.15,.035,4.172,amber)
 const aura=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffae31,blending:T.AdditiveBlending,opacity:.5,depthWrite:false}))
 aura.position.set(0,4.2,0);aura.scale.set(1.05,.6,1);lid.add(aura)
 const lamp=new T.PointLight(0xffb443,1.1,1.94)
 lamp.position.set(0,.87,.69);body.add(lamp)
 const lock=mesh(body,new T.TorusGeometry(.17,.047,12,32),edge,0,2.81,.627)
 const block=mesh(body,new T.BoxGeometry(.46,.36,.15),brass,0,2.58,.638)
 const hole=mesh(body,new T.SphereGeometry(.058,12,12),black,0,2.59,.71)
 return {root,body,lid,shine,aura,paper,plaque,amber,lamp,strap,
    setYear(year,count,future){
      plaque.material.map?.dispose()
      plaque.material.map=lettering(year,count,future)
      plaque.material.needsUpdate=true
      paper.visible=!future&&count>0
      lock.visible=block.visible=hole.visible=future
      amber.color.set(future?0x748384:0xffcf69)
      aura.visible=!future
      lamp.intensity=future?0:1.12
      root.userData.year=year
    }}
}
