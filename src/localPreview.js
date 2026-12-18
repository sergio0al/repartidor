import {platforms,leftAt} from './climb.js'
import {completedAt,interiors} from './interiors.js'
import {zones} from './places.js'

// Keep the shortcuts in climbing order for PageUp and PageDown.
const rooms={
  torre:0,rotura:9,pozo:10,biblioteca:11,fragua:19,campanas:30,galeria:37,reloj:48,
  puerta:56,capilla:60,jardin:73,cupula:77,cisterna:82,archivo:90,
  observatorio:100,espejo:105,estrellas:111,santuario:120
}
const starts=Object.fromEntries(zones.map(({first},i)=>['zona'+(i+1),first]))

export function localPreview(search){
  const name=search.slice(1)
  const landings=Object.hasOwn(starts,name)?starts:rooms
  if(!Object.hasOwn(landings,name))return
  const on=platforms[landings[name]]
  const room=interiors.find(r=>r.entry===on.id)
  // Leave room to walk through the door. The well and mirror use Space.
  const x=room?room.x+(room.kind==='door'?78:0):on.id?Math.round(leftAt(on,0)+on.w/2):105
  const face=platforms[on.id+1].x<x?-1:1
  const names=Object.keys(landings),i=names.indexOf(name)
  const player={on,x,y:on.y,fromY:on.y,face,assisted:true,protectedTime:4,cleared:completedAt(on.id)}
  // Spawn on the cracked slab as if the knight has just landed.
  if(on.type==='crack')player.cracks={[on.id]:0}
  return {
    player,
    next:names[(i+1)%names.length],previous:names[(i+names.length-1)%names.length]
  }
}
