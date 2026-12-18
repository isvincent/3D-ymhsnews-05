import * as T from 'three'
import {lit,mesh,lathe,brass,edge,black,basic} from './capsule'
export function archivist(){
 const g=new T.Group(),head=new T.Group()
 head.position.y=.76;g.add(head)
 const skin=lit(0xe9aa81,{roughness:.72}),lip=lit(0xb3473c),hair=lit(0x271711),trim=lit(0x503325),eye=lit(0x201814),white=lit(0xffefd6),cloth=lit(0x183030),gold=lit(0xe6b358)
 function oval(parent,mat,x,y,z,w,h,d){
  const obj=mesh(parent,new T.SphereGeometry(1,40,28),mat,x,y,z)
  obj.scale.set(w,h,d);return obj
 }
 function curve(parent,mat,points,r){
  const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return mesh(parent,new T.TubeGeometry(c,24,r,8,false),mat)
 }
 const bust=lathe(g,[[0,-1.71],[1.58,-1.71],[1.56,-1.33],[1.52,-.96],[1.48,-.82],[1.32,-.67],[.55,-.47],[.4,-.41],[.35,-.38],[0,-.3]],cloth)
 bust.scale.z=.51
 const collar=lathe(g,[[.31,-.52],[.32,-.36],[.29,-.25],[.274,.07],[.383,.36],[0,.36]],skin)
 collar.position.z=.055
 function panel(mat,points){
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
   shape.setIndex([0,1,2,0,2,3]);shape.computeVertexNormals()
   const m=mat.clone();m.side=T.DoubleSide
   mesh(g,shape,m)
 }
 panel(white,[[-.46,-.48,.51],[.46,-.48,.51],[.4,-.89,.79],[-.4,-.89,.79]])
 panel(white,[[-.4,-.89,.79],[.4,-.89,.79],[.01,-1.66,.85],[-.01,-1.66,.85]])
 for(let s of [-1,1]){
  panel(white,[[.34*s,-.25,.06],[s*.66,-.55,.46],[s*.3,-.94,.82],[0,-.56,.61]])
  curve(g,brass,[[s*.71,-.57,.42],[s*.48,-.85,.776],[s*.2,-1.36,.83],[s*.03,-1.68,.86]],.022)
 }
 for(let y of [-1.1,-1.42])oval(g,gold,0,y,.85,.043,.043,.03)
 const tag=mesh(g,new T.BoxGeometry(.5,.19,.07),brass,.87,-1.17,.69);tag.rotation.y=.29
 oval(head,hair,0,.19,-.18,.985,1.17,.91)
 oval(head,hair,.33,.98,-.61,.54,.47,.5)
 const face=oval(head,skin,0,0,0,.877,1.095,.846)
 const verts=face.geometry.attributes.position
 for(let i=0;i<verts.count;i++){
   const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i)
   const jaw=Math.max(-y-.18,0)
   verts.setXYZ(i,x*(1-.27*jaw),y,z+Math.max(0,z)*(.28*jaw+.14*jaw*jaw)+.2*jaw)
 }
 face.geometry.computeVertexNormals()
 const eyes=[]
 for(const s of [-1,1]){
   oval(head,skin,s*.872,-.176,.013,.127,.242,.14)
   oval(head,edge,s*.934,-.405,.115,.066,.083,.061)
   const lids=new T.Group();head.add(lids);lids.position.set(.346*s,-.125,.766)
   lids.rotation.y=s*.38;eyes.push(lids)
   oval(lids,white,0,0,0,.17,.085,.056)
   oval(lids,eye,-s*.014,0,.044,.079,.082,.029)
   oval(lids,basic(0xfff2da),-.036,.028,.074,.019,.019,.01)
   curve(lids,hair,[[-s*.163,.008,.023],[-s*.066,.073,.042],[s*.055,.082,.04],[s*.189,.042,0]],.014)
   curve(head,hair,[[s*.163,.132,.819],[s*.326,.197,.779],[s*.491,.194,.696],[s*.607,.142,.606]],.029)
   const glasses=mesh(head,new T.TorusGeometry(.308,.021,12,60),bronzeFrame(),s*.362,-.115,.895)
   glasses.scale.y=.93;glasses.rotation.y=s*.23
   curve(head,brass,[[s*.668,-.063,.82],[s*.793,-.037,.66],[s*.92,.01,0]],.021)
   const side=oval(head,hair,s*.813,.34,.228,.156,.607,.31)
   side.rotation.z=s*.09
 }
 function bronzeFrame(){return lit(0x5f391f,{metalness:.67,roughness:.3})}
 curve(head,brass,[[-.074,-.05,.964],[0,-.008,.985],[.074,-.05,.964]],.021)
 oval(head,skin,0,-.236,.836,.082,.178,.095)
 oval(head,skin,0,-.355,.877,.109,.076,.087)
 curve(head,lip,[[-.222,-.53,.786],[-.097,-.581,.828],[0,-.593,.839],[.111,-.578,.825],[.222,-.53,.786]],.036)
 curve(head,trim,[[-.207,-.521,.798],[0,-.56,.86],[.207,-.521,.798]],.012)
 for(let j=0;j<2;j++){
  const fringe=oval(head,hair,j?.54:-.267,.715,.465,j?.499:.753,.36,.345)
  fringe.rotation.z=j?-.865:.667
 }
 for(let i=0;i<16;i++){
   const d=i/15
   curve(head,i%5===0?trim:hair,[[.35,.95+.18*d,.425],[-.16,.594+.49*d,.759-.155*d],[-.65,.39+.4*d,.661-.21*d],[-.849,.09+.24*d,.383-.14*d],[-.877,-.2,.293]],.018)
 }
 curve(head,hair,[[.3,.939,.522],[.529,.632,.711],[.788,.337,.527],[.907,-.013,.409],[.866,-.383,.315]],.035)
 return {g,update(t){
  head.rotation.y=.165*Math.sin(t*1.18)
  head.rotation.z=.08*Math.sin(t*.82)+.036
  head.rotation.x=.045*Math.cos(t*2)
  for(const eye of eyes)eye.scale.y=1-.96*Math.pow(Math.max(0,Math.cos(t*1.7)),120)
 }}
}
