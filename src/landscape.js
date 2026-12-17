import {W,H} from './climb.js'

// Cache a native-resolution pixel-art treatment of the original landscape.
// Fine, deterministic grain is strongest on flat surfaces and restrained at edges.
const textures=new WeakMap()
export function texturedSky(sky){
  if(!sky.naturalWidth)return sky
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
    const strength=(y<110?4:9)*flat*Math.min(1,luminance/28,(255-luminance)/28)
    const grain=(noise(x,y)-.5)*1.15+(noise(Math.floor(x/3),Math.floor(y/2))-.5)*.8
    const dither=((x+y)%2?1:-1)*.18
    const delta=Math.round((grain+dither)*strength)
    for(let k=0;k<3;k++)data[i+k]=source[i+k]+delta
  }
  c.putImageData(frame,0,0)
  textures.set(sky,c.canvas)
  return c.canvas
}

