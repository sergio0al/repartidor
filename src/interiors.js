import {solid} from './shape.js'

// Each passage has its own 640 x 360 collision space. Only the upper
// landing connects it back to the tower. IDs never share a cracked slab.
export const interiors=[
  {kind:'well',name:'ALJIBE DEL ECO',hint:'SALTA AL POZO',entry:10,x:161,start:78,end:523,
    steps:[[181,261,90],[339,206,70,'ferry',16],[206,150,87],[367,97,195]]},
  {kind:'door',name:'TESORO REAL',hint:'CRUZA LA PUERTA',entry:56,x:188,start:562,end:112,
    steps:[[395,262,105],[250,207,80],[395,153,86],[78,101,221]]},
  {kind:'mirror',name:'CRIPTA DE LOS REFLEJOS',hint:'CARGA EL SALTO EN EL ESPEJO',entry:105,x:149,start:80,end:552,
    steps:[[185,261,56,'spring'],[335,130,84],[479,83,115]]}
].map((room,i)=>{
  const steps=[[0,318,640],...room.steps].map(([x,y,w,type='shelf',travel=0],n)=>
    solid({id:200+i*10+n,x,y,w,type,travel}))
  return {...room,id:i+1,steps,floor:steps[0],top:steps.at(-1),exit:room.entry+1}
})
export const fadeTicks=42
export function entering(p){
  if(p.inside||p.flying||p.down||p.won)return
  const room=interiors[p.cleared]
  if(room&&p.on?.id===room.entry)return room
}
export function sealed(p,s){
  return !p.flying&&s.unlock>p.cleared
}
export function completedAt(id){
  return interiors.filter(room=>id>=room.exit).length
}

// Check the lip while descending, before testing the walkway beneath it.
export function intoWell(p,prev,passage){
  const well=interiors[0],lip=passage.y-18
  return !p.inside&&!p.cleared&&prev<=lip&&p.y>=lip&&Math.abs(p.x-well.x)<=25
}
export function atThreshold(p,dir,hold){
  if(p.inside){
    const room=interiors[p.inside-1]
    return p.on===room.top&&Math.abs(p.x-room.end)<=14
  }
  const room=entering(p)
  if(!room||Math.abs(p.x-room.x)>18)return false
  if(room.kind==='door')return !!dir&&!hold
  return room.kind==='mirror'&&hold&&p.charge>=.56
}
