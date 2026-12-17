import {W,H} from './climb.js'
import {box,glow} from './pixels.js'

// Keep a fixed skyline under three moving banks of the original sunset.
// Feather the edges in the clear sky, away from the turrets and mountains.
function cloudBank(sky,x,y,w,h,fadeX,fadeY){
  const c=document.createElement('canvas').getContext('2d')
  c.canvas.width=w*2
  c.canvas.height=h*2
  c.scale(2,2)
  c.imageSmoothingEnabled=false
  c.drawImage(sky,-x,-y,W,H)
  c.globalCompositeOperation='destination-in'
  function fade(dx,dy){
    const u=dx<0?w:0,v=dy<0?h:0
    const mask=c.createLinearGradient(u,v,u+dx,v+dy)
    mask.addColorStop(0,'transparent')
    mask.addColorStop(1,'black')
    box(c,mask,0,0,w,h)
  }
  if(fadeX)fade(fadeX,0)
  fade(0,fadeY)
  return (ctx,dx,extra=0)=>ctx.drawImage(c.canvas,x+dx-extra,y,w+2*extra,h)
}

// Cache a native-resolution pixel-art treatment of the original landscape.
// Fine, deterministic grain is strongest on flat surfaces and restrained at edges.
const textures=new WeakMap()
function texturedSky(sky){
  if(textures.has(sky))return textures.get(sky)
  const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  c.canvas.width=W
  c.canvas.height=H
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  c.drawImage(sky,0,0,W,H)
  const frame=c.getImageData(0,0,W,H),data=frame.data
  const source=new Uint8ClampedArray(data)
  const noise=(x,y)=>{let n=Math.imul(x+137,374761393)^Math.imul(y+71,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=(y*W+x)*4
    let edge=0
    for(const d of [-4,4,-W*4,W*4]){
      edge=Math.max(edge,Math.abs(source[i]-source[i+d])+Math.abs(source[i+1]-source[i+d+1])+Math.abs(source[i+2]-source[i+d+2]))
    }
    const flat=Math.max(0,1-edge/54)
    const luminance=source[i]*.2126+source[i+1]*.7152+source[i+2]*.0722
    const strength=(y<110?2.5:5.5)*flat*Math.min(1,luminance/28,(255-luminance)/28)
    const grain=(noise(x,y)-.5)*1.15+(noise(Math.floor(x/3),Math.floor(y/2))-.5)*.8
    const dither=((x+y)%2?1:-1)*.18
    const delta=Math.round((grain+dither)*strength)
    for(let k=0;k<3;k++)data[i+k]=source[i+k]+delta
  }
  c.putImageData(frame,0,0)
  textures.set(sky,c.canvas)
  return c.canvas
}

let banks
function clouds(c,sky,t){
  banks??={
    west:cloudBank(sky,0,0,112,158,-15,-48),
    east:cloudBank(sky,281,0,359,209,94,-35),
    valley:cloudBank(sky,176,249,W-176,H-249,68,33)
  }
  banks.west(c,-4+4*Math.sin(t*.17),8)
  banks.east(c,14+13*Math.sin(t*.105))
  banks.valley(c,20*Math.sin(t*.13)+3*Math.sin(t*.29),24)
}

function pennant(c,sky,t,breeze){
  // Continue the strip of clear sky beside the mast behind the loose cloth.
  // Repeat a narrow patch rather than stretching one column into a flat block.
  const patch=texturedSky(sky)
  for(let x=127;x<199;x+=8)c.drawImage(patch,199,35,8,29,x,35,Math.min(8,199-x),29)
  const length=Math.round(58+8*breeze)
  for(let i=0;i<length;i++){
    const u=i/length,fold=8*u-t*4.3
    const y=39+(17-10*breeze)*u+Math.sin(fold)*u*3+Math.sin(17*u-t*6)*u
    const h=Math.round(1+8*(1-u)**1.5)
    box(c,'#80133e',127+i,y,1,h+1)
    box(c,Math.cos(fold)>.2?'#e42840':'#ba1844',127+i,y,1,h)
    if(h>1)box(c,'#ff654b',127+i,y)
  }
}

export function sunset(c,sky,t,breeze){
  if(!sky.naturalWidth)return
  c.save()
  c.translate(0,c.canvas.height-H)
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='medium'
  const landscape=texturedSky(sky)
  c.imageSmoothingEnabled=false
  c.drawImage(landscape,0,0,W,H)
  clouds(c,landscape,t)
  c.imageSmoothingEnabled=false
  pennant(c,sky,t,breeze)
  for(const [x,y] of [[120,99],[128,171],[105,206],[128,227],[146,234]]){
    const light=.5+.3*Math.sin(t*1.4+x)+.2*Math.sin(t*4.4+y)
    glow(c,x,y,9,'#ff8432',light*.55)
    box(c,'#ffd680',x,y-1,1,2)
  }
  c.restore()
  c.imageSmoothingEnabled=false
}
