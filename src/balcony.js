import {platforms,START,H} from './climb.js'
import {knight} from './knight.js'
import {box,drawPlatform} from './stone.js'
import {drawSwallow} from './homecoming.js'
import {lookout} from './menu.js'
import {sunset} from './sunset.js'

function visitor(c,age,width,ground,scale){
  if(age<0||age>7.1)return
  const landing=width-76*scale,edge=width+24
  const flight=age<1.6||age>5.1
  let x=landing,y=ground-7
  if(flight){
    // Bank above the outer edge so the flight never crosses a menu item.
    const u=age<1.6?1-age/1.6:(age-5.1)/2
    x+=(edge-landing)*u**2.5
    y-=(61*scale)*Math.sin(u*Math.PI/2)+2*Math.sin(age*19)
  }else{
    const hop=Math.max(0,1-Math.abs(age-2.6)/.16)
    y-=hop*(2-hop)*5
    box(c,'#2d1d39aa',landing-6,ground,12,2)
  }
  drawSwallow(c,x,y,age*33,0,age>=1.55,!flight)
}

export function balcony(c,p,t,sky){
  const {width,height}=c.canvas
  const offset=height-H
  const watch=lookout(t)
  sunset(c,sky,t,watch.breeze)
  if(offset>0){
    // Continue the night sky above the bell tower on tall displays.
    const blue=c.createLinearGradient(0,0,0,offset)
    blue.addColorStop(0,'#10112d')
    blue.addColorStop(1,'#482566')
    box(c,blue,0,0,width,offset)
    const haze=c.createLinearGradient(0,offset,0,offset+115)
    haze.addColorStop(0,'#482566')
    haze.addColorStop(1,'#48256600')
    box(c,haze,0,offset,width,115)
  }
  for(let i=0;i<18+offset/6;i++){
    const x=(i*173+39)%width,y=(i*29+17)%(offset+78)
    const light=Math.sin(t*1.6+i*7)
    if(light<0)continue
    c.globalAlpha=light
    box(c,'#ffeec7',x,y)
    if(light>.93){
      box(c,'#ffffe9',x-1,y,3)
      box(c,'#ffffe9',x,y-1,1,3)
    }
  }
  c.globalAlpha=1
  for(let i=0;i<5;i++){
    const x=Math.round(width+25-(t*12+113+i*9)%(width+55))
    const y=offset+137+Math.round(Math.sin(i+t)*5)
    const flap=Math.sin(i+t*5)>0?1:-1
    box(c,'#47224d',x,y,2)
    box(c,'#47224d',x-2,y+flap,2)
    box(c,'#47224d',x+2,y+flap,2)
  }
  // Mirror the gate and knight together, so his plume streams away from
  // the distant tower. The playable platform remains at its normal scale.
  const scale=offset>0&&height<650?1:2
  const ground=height-48*scale
  c.save()
  c.translate(width+63*scale,ground)
  c.scale(-scale,scale)
  c.translate(0,-START)
  drawPlatform(c,platforms[0],p)
  knight(c,{...p,x:115},t,watch)
  c.restore()
  visitor(c,watch.visit,width,ground,scale)
  const shade=c.createLinearGradient(0,ground-9,0,height)
  shade.addColorStop(0,'#1b103200')
  shade.addColorStop(1,'#130e33b0')
  box(c,shade,0,ground-9,width,height-ground+9)
  for(let i=0;i<26;i++){
    const f=(t*(.09+i%5*.016)+i*.381)%1
    const x=(i*137+56)%width+f*32+Math.sin(7*f+i)*10
    const y=height-f*(100+i%7*18)
    c.globalAlpha=Math.sin(f*Math.PI)
    box(c,'#ffc270',x,y,i%3?1:2,2)
    box(c,'#fff1a3',x,y)
  }
  c.globalAlpha=1
}
