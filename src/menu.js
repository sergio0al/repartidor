import {W,H} from './climb.js'

const choices=[
  {id:'start',text:'Comenzar partida'},
  {id:'ghost',text:'Modo fantasma',locked:true},
  {id:'room',text:'Crear sala',locked:true},
  {id:'ranking',text:'Clasificaciones',locked:true},
  {id:'exit',text:'Salir del juego'}
]
const back=[{id:'menu',text:'Volver al menú'}]

// Give the menu its own wider pixel grid so the lettering, sprites and
// click targets stay aligned without scaling the gameplay camera.
export function menuLayout(vw,vh,exit=false){
  const portrait=vh>vw
  const compact=!portrait&&vh<540
  const width=portrait?464:compact?768:864
  const height=portrait?Math.max(580,Math.min(1044,Math.round(vh*width/vw))):width*H/W
  const spacing=portrait?Math.max(42,Math.min(56,Math.round((height-380)/5))):compact?44:40
  const w=portrait?286:250,h=spacing-8
  const crestY=portrait?Math.round(height*.115):25+(height-H)/2-(compact?10:0)
  const top=crestY+(exit?215:118)
  const items=(exit?back:choices).map((item,i)=>({
    ...item,x:(width-w)/2,top:top+i*spacing,w,h
  }))
  return {portrait,width,height,crestY,items}
}
export function moveSelection(items,selection,dir){
  const available=items.filter(item=>!item.locked)
  const index=available.findIndex(item=>item.id===selection)
  return available[(index+dir+available.length)%available.length].id
}
