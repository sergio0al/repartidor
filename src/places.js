import {platforms} from './climb.js'
import {interiors} from './interiors.js'

// Boundaries are landings, not camera positions. Each of the five stretches
// contains whole rooms and both ends of any passages along its route.
export const zones=[
  {first:1,kind:'bastion',name:'BASTIÓN DE COBRE',color:'#ffbb61'},
  {first:35,kind:'wind',name:'TORRES DEL VIENTO',color:'#89e4ff'},
  {first:65,kind:'gardens',name:'JARDINES DE LUNAVIVA',color:'#71ffcc'},
  {first:90,kind:'echoes',name:'ARCHIVO DE LOS ECOS',color:'#d9acff'},
  {first:111,kind:'summit',name:'CUMBRE DE ALBOR',color:'#ffda82'}
]

export function placeAt(p,previous){
  // Interiors have their own local coordinates. Use the exterior doorway.
  const floor=p.inside?platforms[interiors[p.inside-1].entry]:p.on
  const y=p.flying?p.y:floor?.y
  if(y==null)return previous
  // Keep the music on a short fall below a boundary. Once the ascent
  // starts, falling to the bridge also keeps the first zone's theme.
  if(previous&&previous.first>1&&y>platforms[previous.first].y&&y<=platforms[previous.first-2].y)return previous
  return zones.findLast(zone=>y<=platforms[zone.first].y)??(previous?zones[0]:null)
}

export function updatePlace(game,time){
  const {p}=game
  if(game.mode!=='play'||game.story||game.reading||p.transition||p.respawning||p.won)return
  const next=placeAt(p,game.place)
  if(!next||next===game.place)return
  game.place=next
  // Announce a zone only on its first visit this run. Pause always shows it.
  game.announced??=new Set()
  game.placeSince=game.announced.has(next)?null:time
  game.announced.add(next)
}
