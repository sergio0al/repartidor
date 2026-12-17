import {W,H} from './climb.js'

const choices=[
  {id:'start',text:'Comenzar partida'},
  {id:'ghost',text:'Modo fantasma',locked:true},
  {id:'room',text:'Crear sala',locked:true},
  {id:'ranking',text:'Clasificaciones',locked:true},
  {id:'exit',text:'Salir del juego'}
]
const back=[{id:'menu',text:'Volver al menú'}]

// Change the canvas size only while the sky is fully opaque. The brief
// overlap also covers a device that renders just ten frames per second.
export function menuFrame(age,returning){
  const duration=1.72
  const u=Math.max(0,Math.min(1,age/.7,(duration-age)/.9))
  const skyAge=returning?Math.max(0,duration-age):age
  return {opacity:u*u*(3-2*u),skyAge,switched:age>=.76,done:age>=duration}
}

// Give the menu its own wider pixel grid so the lettering, sprites and
// click targets stay aligned without scaling the gameplay camera.
export function menuLayout(vw,vh,exit=false,unlocked=false){
  const portrait=vh>vw
  const compact=!portrait&&vh<540
  const width=portrait?464:compact?768:864
  const height=portrait?Math.max(580,Math.min(1044,Math.round(vh*width/vw))):width*H/W
  const spacing=portrait?Math.max(42,Math.min(56,Math.round((height-380)/5))):compact?44:40
  const w=portrait?286:250,h=spacing-8
  const centerY=25+(height-H)/2-(compact?10:0)
  const crestY=portrait?Math.round(height*.115):centerY-(exit?0:6)
  const top=crestY+(exit?215:132)
  const items=(exit?back:choices).map((item,i)=>({
    ...item,locked:item.id==='ghost'?!unlocked:item.locked,x:(width-w)/2,top:top+i*spacing,w,h
  }))
  return {portrait,width,height,crestY,items}
}
export function moveSelection(items,selection,dir){
  const available=items.filter(item=>!item.locked)
  const index=available.findIndex(item=>item.id===selection)
  return available[(index+dir+available.length)%available.length].id
}
