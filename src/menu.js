import {W,H} from './climb.js'

const choices=[
  {id:'start',text:'Comenzar partida'},
  {id:'ghost',text:'Modo fantasma',locked:true},
  {id:'room',text:'Crear sala',locked:true},
  {id:'ranking',text:'Clasificaciones',locked:true},
  {id:'exit',text:'Salir del juego'}
]
const back=[{id:'menu',text:'Volver al menú'}]

// Canvas artwork and native buttons use the same pixel coordinates. Taller
// phones get a separate composition, leaving the gameplay camera unchanged.
export function menuLayout(vw,vh,exit=false){
  const portrait=vh>vw
  const width=portrait?400:W
  const height=portrait?Math.max(500,Math.min(900,Math.round(vh*width/vw))):H
  const spacing=portrait?Math.max(42,Math.min(56,Math.round((height-300)/5))):40
  const w=portrait?286:250,h=Math.min(44,spacing-8)
  const crestY=portrait?Math.min(78,Math.round(height*.094)):25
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
