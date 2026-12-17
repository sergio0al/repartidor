import {W,H} from './climb.js'
import {knight} from './knight.js'
import {homecoming} from './homecoming.js'
import {box} from './stone.js'

// Tint the completed sprite once. Transparent limbs painted separately
// would show the cape through the helmet and obscure the pose.
const layer=document.createElement('canvas').getContext('2d')
layer.canvas.width=W
layer.canvas.height=H
export function drawGhost(c,p,cam){
  const y=Math.round(cam)
  if(p.y<y-20||p.y>y+H+80)return
  const returning=p.respawning>0
  const x0=returning?0:Math.max(0,Math.round(p.x)-52)
  const y0=returning?0:Math.max(0,Math.round(p.y)-y-54)
  const w=returning?W:Math.min(W-x0,104)
  const h=returning?H:Math.min(H-y0,64)
  if(h<=0)return
  layer.clearRect(x0,y0,w,h)
  layer.save()
  layer.translate(0,-y)
  if(returning)homecoming(layer,p,p.elapsed)
  else knight(layer,p,p.elapsed)
  layer.restore()
  layer.save()
  layer.globalCompositeOperation='source-atop'
  box(layer,'#104ea578',x0,y0,w,h)
  layer.globalCompositeOperation='source-in'
  // Preserve the silhouette for a one-pixel rim, after drawing its detail.
  const stamp=(dx,dy)=>c.drawImage(layer.canvas,x0,y0,w,h,x0+dx,y0+y+dy,w,h)
  c.save()
  c.globalAlpha=.76
  stamp(0,0)
  box(layer,'#85ffff',x0,y0,w,h)
  c.globalAlpha=.095
  stamp(0,-1)
  stamp(-1,0)
  stamp(1,0)
  c.restore()
  layer.restore()
  if(!returning){
    const v=p.y-45+Math.sin(p.elapsed*4)*1.5
    for(let i=-3;i<=3;i++){
      const n=3-Math.abs(i)
      box(c,'#222358',p.x-n-1,v+i,2*n+3)
      box(c,'#61f6ff',p.x-n,v+i,2*n+1)
    }
    box(c,'#ffffff',p.x-1,v-1,2,2)
  }
}
