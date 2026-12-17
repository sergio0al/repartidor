import {roomAt} from './architecture.js'

// World coordinates of the paving, worn footpaths and lawn by the oak.
// The same boundaries drive the cached artwork and the knight's boots.
export const path=[
  [661,'stone'],[791,'earth'],[1104,'grass'],[1194,'earth'],[Infinity,'grass']
]

export function surface(s,x){
  switch(s.type){
    case 'road':return path.find(([end])=>x<end)[1]
    case 'gate':case 'isle':case 'vault':return 'grass'
    case 'tower':case 'pier':case 'buttress':{
      const room=roomAt(s)
      return !room?'grass':room.kind==='garden'?'earth':'stone'
    }
    case 'table':case 'shelf':case 'cupboard':case 'wood':return 'wood'
    case 'passage':return 'carpet'
    case 'ice':case 'spring':case 'crack':case 'tiles':case 'ferry':return s.type
    default:return 'stone'
  }
}
