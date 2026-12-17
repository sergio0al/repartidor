import {pulse,coronationBeat} from './score.js'
import {box,glow,line} from './pixels.js'

function ease(t){
  const u=Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}

function star(c,x,y,r){
  r=Math.round(r)
  if(r<1)return
  glow(c,x,y,r*3,'#ffb541',.48)
  box(c,'#ffe479',x-r,y,2*r+1)
  box(c,'#fff6b8',x,y-r,1,2*r+1)
  const core=Math.round(r*.3)
  for(let i=1;i<core;i++){
    const w=core-i
    box(c,'#fffce2',x-w,y-i,2*w+1)
    box(c,'#fffce2',x-w,y+i,2*w+1)
  }
  box(c,'#ffffff',x,y)
}

// Two lights rise from the sun and the castle, cross at the sixth
// eighth note and return along the arch to the jewel on the downbeat.
function path(beat,side){
  let x,y
  if(beat<6){
    const u=(beat-2)/4
    x=(1-u)*((side<0?164:178)+70*Math.sin(u*Math.PI))
    y=44+(side<0?111:66)*(1-u)+28*Math.sin(2*Math.PI*u)
  }else if(beat<9){
    const u=(beat-6)/3
    x=180*Math.sin(u*Math.PI/2)
    y=44-22*u+26*Math.sin(Math.PI*u)
  }else{
    const u=(beat-9)/3
    x=180*Math.cos(u*Math.PI/2)
    y=22-39*u-25*Math.sin(Math.PI*u)
  }
  return [240+side*x,y]
}

function trail(c,beat,side){
  if(beat<2||beat>13.6)return
  c.save()
  const strength=ease((beat-2)/.8)
  let last
  for(let i=0;i<48;i++){
    const at=beat-i/30
    if(at>12||at<2)continue
    const [x,y]=path(at,side)
    c.globalAlpha=strength*(1-i/48)**2
    if(last){
      line(c,'#ffb538',x-1,y-1,...last,3)
      line(c,'#fffabb',x,y,...last)
    }
    if(i%3===0){
      const dy=Math.sin(at*21)*i*.5
      box(c,'#ffec92',x,y+dy,2,2)
      if(i<21)glow(c,x,y,12,'#ffb537',.36)
    }
    last=[x,y]
  }
  c.globalAlpha=strength
  if(beat<=12)star(c,...path(beat,side),7+2*Math.cos(beat*Math.PI*2))
  c.restore()
}

function radiance(c,elapsed){
  if(elapsed<-.23||elapsed>1.8)return
  const strength=ease((elapsed+.23)/.25)*(1-ease(elapsed/1.8))
  c.save()
  c.translate(240,-17)
  c.globalCompositeOperation='screen'
  glow(c,0,0,142,'#ffb431',.65*strength)
  for(let i=0;i<24;i++){
    c.rotate(Math.PI/12)
    const length=65+Math.cos(i*13)*30+90*ease(elapsed/.8)
    c.globalAlpha=strength*(i%2 ? .14 : .31)
    c.fillStyle='#ffdf86'
    c.beginPath()
    c.moveTo(-2,0)
    c.lineTo(0,length)
    c.lineTo(2,0)
    c.fill()
  }
  c.restore()
}

export function illuminate(c,age,titleArt,crest){
  const beat=age/pulse,elapsed=age-coronationBeat
  if(beat<2)return
  c.save()
  const shade=c.createLinearGradient(0,-45,0,148)
  shade.addColorStop(0,'#1d1449')
  shade.addColorStop(1,'#29184700')
  c.globalAlpha=.44*ease((beat-2)/4)
  box(c,shade,-80,-45,640,193)
  c.globalAlpha=1
  radiance(c,elapsed)
  const shine=elapsed%6
  if(beat>6){
    // Reveal the original pixel lettering from the middle outwards.
    const width=Math.round(path(Math.min(9,beat),1)[0]-240)
    if(width>0)c.drawImage(titleArt(shine,width),180-width,0,width*2,112,240-width,-2,width*2,112)
    if(beat<9){
      const light=1-ease((beat-8.5)*2)
      for(const side of [-1,1]){
        const x=240+side*width
        glow(c,x,34,52,'#ffc347',.71*light)
      }
    }
  }
  for(const side of [-1,1])trail(c,beat,side)
  const arrival=ease((elapsed+.4)/.4)
  if(arrival>0){
    c.globalAlpha=arrival
    crest(c,240,-17-Math.round(18*(1-arrival)),ease(elapsed/.55))
    c.globalAlpha=1
  }
  if(elapsed>=0){
    if(elapsed<1.6){
      const u=1-(1-elapsed/1.6)**3
      for(let i=0;i<42;i++){
        const angle=i*2.4,r=u*(40+(i*79)%155)
        const x=240+Math.cos(angle)*r,y=-17+Math.sin(angle)*r*.69+elapsed*18
        star(c,x,y,(1-u*.8)*(2+2*Math.cos(i+elapsed*9))*(1-ease(elapsed-.6)))
      }
      glow(c,240,-17,42,'#fff9aa',.54*(1-ease(elapsed/.31)))
    }
    star(c,240,-24,(elapsed<1?13:7)*(1-ease(shine/.47)))
  }
  c.restore()
}
