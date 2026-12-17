import {W,H,START,summit} from './climb.js'
import {box} from './stone.js'

// The hands, the gem's light and the notes share the same contact frames.
export const rite={take:1.18,lift:2.28,raised:3.04,place:3.63,release:3.85,stand:4.54}
export const finaleDuration=5.45
export const cues=[[rite.take,'take'],[rite.lift,'lift'],[rite.place,'coronation']]
export const floatingCrown=t=>-45+Math.round(2*Math.sin(t*2.7))
const center=summit.x+summit.w/2
function ease(t,a,b){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
function light(c,x,y,r,color){
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,color)
  glow.addColorStop(1,'#ffb73b00')
  box(c,glow,x-r,y-r,2*r,2*r)
}
function star(c,x,y,r,col){
  box(c,col,x-r,y,2*r+1)
  box(c,col,x,y-r,1,2*r+1)
  box(c,'#fffdec',x,y)
}

// Hold on the summit throughout. The moon stays still while the camera
// eases towards the knight, then reframes him to the left of the results.
export function summitView(c,layer,age){
  const close=ease(age,.04,1.98),out=ease(age,rite.stand,finaleDuration+.14)
  const scale=1+3.6*close-1.08*out
  const x=Math.round(center+(W/2-center)*close-140*out)
  const y=Math.round(START+7*close-17*out)
  const contact=age-rite.place
  if(contact>=0){
    const glow=1-ease(contact,.1,1.1)
    const v=y-29*scale
    light(c,x,v,117+glow*65,'#ffce6828')
    if(glow>0){
      c.save()
      c.globalAlpha=glow
      light(c,x,v,150,'#ffed97c4')
      for(let i=0;i<18;i++){
        const a=i*Math.PI/9
        const reach=(1-Math.exp(-contact*4))*(95+24*(i%3))
        const size=Math.round((1+i%3)*Math.sin(Math.PI*Math.min(1,contact)))
        if(size)star(c,x+Math.cos(a)*reach,v+Math.sin(a)*reach+contact*contact*34,size,'#ffe294')
      }
      c.restore()
    }
  }
  c.drawImage(layer,Math.round(x-scale*center),Math.round(y-scale*START),Math.round(W*scale),Math.round(H*scale))
}
