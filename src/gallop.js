// Distance drives both the hoof poses and the sound. The stride slows into
// a half turn, then picks up again as the horse leaves without its rider.
export const dismount=1.30
export const stride=56
export const contacts=[0,.13,.36,.51] // far hind, near hind, far fore, near fore
const stop=1.39,departure=1.68
const ramp=(t,duration)=>t<duration?t*t/(2*duration):t-duration/2
export function gallop(t){
  const approach=t<stop
  const dt=approach?stop-t:Math.max(0,t-departure)
  const span=approach ? .26 : .14
  const distance=(approach?160:216)*ramp(dt,span)
  const turn=Math.min(1,Math.max(0,(t-stop)/(departure-stop)))
  return {
    x:-48-distance,
    turn:turn*turn*(3-2*turn),
    speed:Math.min(1,dt/span),
    cycle:(approach?-distance:distance)/stride
  }
}
export function hoofbeat(before,after){
  const a=gallop(before).cycle,b=gallop(after).cycle
  // Two strides after turning the horse is beyond the left edge.
  return b<2&&contacts.some(offset=>Math.floor(a-offset)!==Math.floor(b-offset))
}
