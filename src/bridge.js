import {H,START} from './climb.js'
import {bridgeWidth} from './prologue.js'
import {box,drawRoad,seed} from './stone.js'

// Extend the grass and stone courses of the gate across three open spans.
// Everything here is west of x=0, outside the playable climb.
function bridge(){
  const c=document.createElement('canvas').getContext('2d')
  c.canvas.width=bridgeWidth
  c.canvas.height=H
  const b=(...args)=>box(c,...args)
  const ink='#161429',shadow='#29233a',stone='#52455e',rim='#887084'
  const rand=seed(304)
  drawRoad(c,{x:0,y:START,end:bridgeWidth})
  for(const mid of [80,240,400]){
    for(let i=-68;i<=68;i++){
      const t=Math.abs(i)/69
      const y=START+29+Math.round(51*(1-Math.sqrt(1-t*t)))
      const x=mid+i
      c.clearRect(x,y,1,H-y)
      b(ink,x,y-12,1,12)
      b(i%10?stone:shadow,x,y-11,1,7)
      b(rim,x,y-11)
      b(shadow,x,y-3,1,2)
    }
    for(let i=-7;i<=7;i++){
      const n=19-Math.abs(i)
      b(ink,mid+i,START+14,1,n)
      b(stone,mid+i,START+15,1,n-2)
    }
    b('#b67856',mid-2,START+18,5,6)
    b('#ffc679',mid-1,START+19,2,3)
  }
  for(const x of [0,160,320,480]){
    for(let j=0;j<7;j++){
      const y=START+12+j*11
      b(ink,x-11,y,22,11)
      b(stone,x-10,y+1,19,9)
      b(rim,x-9,y+1,3,9)
      b(shadow,x+3,y+1,6,9)
    }
    b(ink,x-15,START+8,30,9)
    b(rim,x-14,START+9,28,2)
    b(stone,x-13,START+12,26,3)
    for(let k=0;k<8;k++){
      const u=x+rand(40)-20,n=7+rand(39)
      for(let j=0;j<n;j++){
        const v=u+Math.round(2*Math.sin(j/5+k))
        b('#18273b',v,START+j,2,2)
        if(rand(4))continue
        b('#204034',v-2,START+j,5,4)
        b(j<10?'#90b54c':'#488247',v-2,START+j,4,2)
      }
    }
  }
  // The last pier continues up the west face of the gate. Its plinth
  // meets the road at the same height as the first playable ledge.
  const x=bridgeWidth-21
  b(ink,x,0,21,START)
  for(let y=0;y<START;y+=13){
    b(shadow,x+2,y,19,12)
    b(stone,x+3,y,4,12)
    b('#211e34',x+13,y,6,12)
  }
  for(const y of [26,107,START-17]){
    b(ink,x-6,y,27,15)
    b(rim,x-5,y+1,26,2)
    b(stone,x-4,y+4,25,5)
    b(shadow,x-2,y+10,23,3)
  }
  return c.canvas
}

let span
export function drawBridge(c){
  span??=bridge()
  c.drawImage(span,-bridgeWidth,0)
}
