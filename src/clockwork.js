import {box,line,disk,tile,stamp,glow} from './pixels.js'

const tau=Math.PI*2,ink='#151127',bronze='#a85a37',gold='#e5a450',ivory='#ffdf93'

// All three hands share a continuous, pausable clock. Start at 10:09:36.
export function hands(t){
  const seconds=10*3600+9*60+36+t
  return [43200,3600,60].map(period=>(seconds%period)/period*tau)
}

// A tooth on the driver meets a gap on the follower. All gears have
// the same tooth pitch, so pitch radius also determines angular velocity.
export function mesh(driver,x,y,r){
  const a=Math.atan2(y-driver.y,x-driver.x)
  const ratio=driver.r/r
  return {x,y,r,speed:-driver.speed*ratio,phase:a+Math.PI+2*Math.PI/r+(a-driver.phase)*ratio}
}

const gears=new Map()
function gear(r){
  if(gears.has(r))return gears.get(r)
  const image=tile(r+6,c=>{
    for(let i=0;i<r/2;i++){
      c.save()
      c.rotate(i*tau*2/r)
      box(c,ink,-4,-r-5,8,11)
      box(c,bronze,-3,-r-4,6,9)
      box(c,'#eeaa5c',-3,-r-4,5,1)
      box(c,'#66343a',1,-r-3,2,7)
      c.restore()
    }
    for(const [delta,col] of [[-2,ink],[-3,'#da874d'],[-5,'#773d36'],[-8,ink]])disk(c,col,0,0,r+delta)
    c.globalCompositeOperation='destination-out'
    disk(c,ink,0,0,r-10)
    c.globalCompositeOperation='source-over'
    for(let i=0;i<8;i++){
      c.save()
      c.rotate(i*tau/8)
      box(c,ink,-4,0,8,r-6)
      box(c,'#8e4a3e',-3,0,6,r-7)
      box(c,'#c67b4e',-3,0,1,r-7)
      box(c,'#60313b',1,0,2,r-7)
      box(c,bronze,-5,r-12,10,5)
      box(c,ivory,-1,r-10,2,2)
      c.restore()
    }
    for(const [radius,col] of [[12,ink],[10,bronze],[8,'#da8a4c'],[6,'#623242'],[3,ink]])disk(c,col,0,0,radius)
    box(c,ivory,-1,-1,3,3)
  })
  gears.set(r,image)
  return image
}
export function train(...wheels){
  const parts=wheels.map(w=>({...w,image:gear(w.r)}))
  return (c,t)=>{
    for(const {x,y,phase,speed,image} of parts)stamp(c,image,x,y,phase+speed*t)
  }
}

const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
function face(c){
  for(const [r,color] of [[75,ink],[73,bronze],[71,gold],[70,'#582e3a'],[66,ink],[64,gold],[63,'#211931'],[46,bronze],[45,'#17152a']]){
    disk(c,color,0,0,r)
  }
  for(let i=0;i<60;i++){
    const a=i*tau/60,u=Math.sin(a),v=-Math.cos(a)
    if(i%5===0){
      disk(c,'#673339',u*68,v*68,3)
      box(c,ivory,u*68-1,v*68-1,2,2)
    }
    box(c,i%5?bronze:ivory,u*62,v*62,2,2)
    if(i%5)continue
    // Draw the numerals upright on the pixel grid, independent of fonts.
    const text=numerals[i/5]
    const width=[...text].reduce((s,k)=>s+(k==='I'?3:7),0)-2
    let x=Math.round(54*u-width/2)
    const y=Math.round(54*v)-3
    for(const k of text){
      if(k==='I')box(c,ivory,x,y,1,7)
      else{
        const n=k==='V'?2:4
        line(c,ivory,x,y,x+n,y+6)
        line(c,ivory,x+4,y,x+4-n,y+6)
      }
      x+=k==='I'?3:7
    }
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16,tip=i%2?25:38
    for(const d of [-1,1])line(c,'#674046',Math.cos(a+d*.2)*15,Math.sin(a+d*.2)*15,
      Math.cos(a)*tip,Math.sin(a)*tip)
  }
  disk(c,'#452635',0,0,14)
  disk(c,'#251935',0,0,12)
  glow(c,0,0,70,'#ee8434',.16)
}
let plate
function hand(c,a,n,w,col){
  const x=Math.sin(a),y=-Math.cos(a)
  const stroke=(color,r)=>line(c,color,-10*x-r,-10*y-r,n*x-r,n*y-r,1+2*r)
  stroke(ink,w+1)
  stroke(col,w)
  if(w){
    stroke(ivory,0)
    disk(c,col,(n-7)*x,(n-7)*y,w+2)
    disk(c,ink,(n-7)*x,(n-7)*y,w)
  }else disk(c,col,-11*x,-11*y,2)
}
function pendulum(c,x,y,t){
  const a=.23*Math.sin(t*tau/3.2)
  const u=Math.round(x+Math.sin(a)*212),v=Math.round(y+Math.cos(a)*212)
  for(const [r,col] of [[4,ink],[2,bronze],[1,gold]])line(c,col,x-r,y,u-r,v,2*r+1)
  for(const [r,col] of [[19,ink],[17,bronze],[15,ivory],[14,'#713641'],[11,gold],[8,bronze],[5,ink],[3,ivory]])disk(c,col,u,v,r)
  box(c,ivory,u-7,v-9,3,2)
  glow(c,u,v,26,'#ffb340',.17)
}
function weight(c,x,y){
  for(let i=0;i<y;i+=7){
    box(c,ink,x-3,i,7,6)
    box(c,bronze,x-2,i,5,5)
    box(c,ink,x-1,i+1,3,3)
    box(c,gold,x,i+4,1,4)
  }
  box(c,ink,x-10,y,21,54)
  box(c,bronze,x-8,y+1,17,51)
  box(c,gold,x-6,y+1,3,51)
  box(c,'#66313b',x+3,y+1,5,51)
  for(const v of [y+2,y+42]){
    box(c,ink,x-12,v,25,9)
    box(c,gold,x-10,v+1,21,2)
    box(c,bronze,x-10,v+3,21,4)
  }
}

export function greatClock(m,h){
  const wheel={x:m-27,y:177,r:70,speed:.094,phase:0}
  const pinion=mesh(wheel,m+68,201,28)
  const rotate=train(wheel,mesh(wheel,m-129,100,58),mesh(wheel,m-145,245,66),
    pinion,mesh(pinion,m+61,289,60))
  plate??=tile(76,face)
  return (c,t)=>{
    rotate(c,t)
    const offset=Math.round(21*Math.sin(t*.15))
    weight(c,44,h-105+offset)
    weight(c,2*m-68,h-105-offset)
    const x=m+7,y=88
    pendulum(c,x,y,t)
    c.drawImage(plate,x-76,y-76)
    const [hour,minute,second]=hands(t)
    c.save()
    c.translate(x,y)
    hand(c,hour,32,2,'#d4914e')
    hand(c,minute,45,1,'#ffcb71')
    hand(c,second,59,0,'#ff6953')
    disk(c,ink,0,0,6)
    disk(c,gold,0,0,4)
    disk(c,ivory,0,0,2)
    c.restore()
  }
}
