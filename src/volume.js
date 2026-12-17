export const tracks=[
  {id:'music',text:'Música'},
  {id:'effects',text:'Efectos de sonido'},
  {id:'ambient',text:'Ambiente'}
]

// 100% preserves the original mix. A saved zero is deliberate.
export function readLevels(read){
  return Object.fromEntries(tracks.map(({id})=>{
    const raw=read(id)
    const level=Number(raw)
    return [id,raw!=null&&raw!==''&&Number.isFinite(level)?clampLevel(level):100]
  }))
}

export function clampLevel(value){
  return Math.max(0,Math.min(100,Math.round(value)))
}

export function createChannels(ctx,master,levels){
  return Object.fromEntries(tracks.map(({id})=>{
    const bus=ctx.createGain()
    bus.gain.value=levels[id]/100
    bus.connect(master)
    return [id,bus]
  }))
}
