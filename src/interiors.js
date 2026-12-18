import {solid} from './shape.js'

// Each passage has its own 640 x 360 collision space. The entry and
// exit indices are two different landings on the exterior climb.
export const interiors=[
  {kind:'well',name:'ALJIBE DE LAS VOCES',hint:'SALTA AL POZO',entry:10,exit:12,x:192,start:78,end:523,color:'#77ffe7',
    steps:[[193,261,70],[341,206,54,'ferry',22],[212,150,60],[379,97,182]]},
  {kind:'door',name:'CÁMARA DE LOS CIEN SOLES',hint:'CRUZA LA PUERTA',entry:56,exit:59,x:211,start:562,end:112,color:'#ffcf69',
    steps:[[404,262,78],[255,207,63,'crack'],[399,153,64],[78,101,212]]},
  {kind:'mirror',name:'CRIPTA DEL DOBLE LUNAR',hint:'CARGA EL SALTO EN EL ESPEJO',entry:105,exit:108,x:149,start:80,end:552,color:'#e2a8ff',
    steps:[[177,265,66],[325,221,54,'spring'],[160,125,66],[343,101,56,'ferry',14],[483,69,111]]}
].map((room,i)=>{
  const steps=[[0,318,640],...room.steps].map(([x,y,w,type='shelf',travel=0],n)=>
    solid({id:200+i*10+n,x,y,w,type,travel}))
  return {...room,id:i+1,steps,floor:steps[0],top:steps.at(-1)}
})
export const fadeTicks=42
const entrances=new Map(interiors.map(room=>[room.entry,room]))
export function entering(p){
  if(p.inside||p.flying||p.down||p.won)return
  return entrances.get(p.on?.id)
}
export function completedAt(id){
  return interiors.filter(room=>id>=room.exit).length
}

// Check the lip while descending, before testing the walkway beneath it.
export function intoWell(p,prev,passage){
  const well=interiors[0],lip=passage.y-18
  return !p.inside&&prev<=lip&&p.y>=lip&&Math.abs(p.x-well.x)<=25
}
export function atThreshold(p,dir,hold){
  if(p.inside){
    const room=interiors[p.inside-1]
    if(p.on===room.top&&Math.abs(p.x-room.end)<=14)return room
    return
  }
  const room=entering(p)
  if(!room||Math.abs(p.x-room.x)>18)return
  if(room.kind==='door'&&dir&&!hold)return room
  if(room.kind==='mirror'&&hold&&p.charge>=.56)return room
}
