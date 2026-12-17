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
  const spacing=portrait?Math.max(40,Math.min(48,Math.round((height-300)/5))):34
  const w=portrait?214:184,h=portrait?32:24
  const crestY=portrait?Math.min(78,Math.round(height*.094)):25
  const top=crestY+(exit?215:130)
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

// The knight and the visiting swallow follow the same clock. A long idle
// between gestures leaves the usual breathing and cloth movement visible.
export function lookout(t){
  const age=t%30
  const ease=x=>{
    const u=Math.min(1,Math.max(0,x))
    return u*u*(3-2*u)
  }
  const gesture=(start,end,ramp)=>ease((age-start)/ramp)*ease((end-age)/ramp)
  return {
    scan:gesture(1.9,4.35,.55),
    shield:gesture(7.5,9,.44),
    visit:age-11,
    lean:gesture(12.55,16.3,.65),
    nod:gesture(13.9,14.55,.32),
    gaze:gesture(16.45,18.3,.5)+gesture(23,25.8,.72),
    blink:age%5.7>5.57,
    breeze:gesture(3,6,1.4)+gesture(15.7,19,1.5)+gesture(24.4,28,1.7)
  }
}
