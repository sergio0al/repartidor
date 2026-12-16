import {platforms,H} from './climb.js'
import {box,seed} from './stone.js'

// The first landing is the entrance. The next one or two steps climb
// through the cutaway; gaps and projecting balconies use the real ledges.
const interiors=[
  // landing, left wall, right wall, interior height, furnishing
  [3,365,555,126,'library'],
  [12,53,291,127,'organ'],
  [24,14,203,148,'bells'],
  [38,134,417,132,'loggia'],
  [50,227,478,148,'clock'],
  [60,7,277,172,'chapel'],
  [73,126,339,124,'garden'],
  [78,179,476,162,'cloister'],
  [90,64,352,182,'archive'],
  [96,244,490,138,'orrery'],
  [105,420,627,146,'belfry'],
  [111,155,375,148,'stars'],
  [120,32,260,134,'shrine']
].map(([id,l,r,h,kind])=>{
  const floor=platforms[id].y
  const count=kind==='garden'?2:['cloister','loggia'].includes(kind)?3:1
  const posts=Array.from({length:count+1},(_,i)=>({
    x:i===0?l+6:i===count?r-6:l+Math.round(i*(r-l)/count),
    r:7,top:floor-h,base:floor
  }))
  return {id,l,r,h,kind,floor,posts}
})

export function roomAt(s,x){
  return interiors.find(a=>x>=a.l&&x<=a.r&&s.y<=a.floor&&s.y>=a.floor-a.h)
}

const dark='#121028',ink='#1c1730',brass='#a56546',gold='#e4ab64',wax='#ffdf95'
const books=['#8c3842','#58334b','#386067','#514170','#904935','#2a4357']

// Put only the side rails in front of the knight. The middle of the
// balcony and the silhouettes of all special surfaces stay readable.
const rails=platforms.filter(s=>s.w>=32&&['isle','bridge','tower','pillar'].includes(s.type)&&roomAt(s,s.x+s.w/2))
export function balconyRails(c,cam){
  for(const s of rails){
    if(s.y<cam-4||s.y>cam+H+24)continue
    for(const dir of [-1,1]){
      const x=dir>0?s.x+1:s.x+s.w-2,y=s.y
      const len=Math.floor(s.w*.28)
      box(c,dark,x-1,y-14,3,17)
      box(c,brass,x,y-13,1,14)
      box(c,brass,x-2,y-14,5,3)
      box(c,gold,x-1,y-16,3,3)
      box(c,wax,x,y-17,1,3)
      for(let j=1;j<=len;j++){
        const u=x+dir*j,v=y-10+Math.round(j*5/len)
        if(j%5===0||j===len)box(c,dark,u,v,1,y-v+1)
        box(c,dark,u,v-1,1,3)
        box(c,j%4?brass:gold,u,v)
      }
    }
  }
}
function chamber(c,room,p){
  const {id,l,r,h,kind,floor}=room
  const w=r-l,m=Math.floor(w/2),rand=seed(57*id)
  const b=(...args)=>box(c,...args)
  c.save()
  c.translate(l,floor-h)
  function light(x,y,r,color){
    const glow=c.createRadialGradient(x,y,0,x,y,r)
    glow.addColorStop(0,color)
    glow.addColorStop(1,color.slice(0,7)+'00')
    b(glow,x-r,y-r,2*r,2*r)
  }
  function line(color,x,y,u,v,size=1){
    const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
    for(let i=0;i<=n;i++)b(color,x+(u-x)*i/n,y+(v-y)*i/n,size,size)
  }
  function circle(x,y,rx,ry,color,size=1){
    const n=Math.ceil(Math.max(rx,ry)*7)
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n
      b(color,x+rx*Math.cos(a),y+ry*Math.sin(a),size,size)
    }
  }
  function cornice(x,y,width){
    b(dark,x,y,width,8)
    b(p[4],x+1,y+1,width-2,2)
    b(p[5],x+2,y+1,width-4)
    b(p[3],x+3,y+4,width-6,3)
    for(let k=5;k<width-4;k+=8)b(p[2],x+k,y+4,3,3)
  }
  function post(x,y,height,rad=7){
    b(dark,x-rad,y,rad*2+1,height)
    b(p[3],x-rad+1,y,rad*2-3,height)
    b(p[4],x-rad+2,y,2,height)
    b(p[2],x,y,3,height)
    for(let j=12;j<height-9;j+=15)b(p[2],x-rad+1,y+j,rad*2-2)
    for(const dy of [0,height-8])cornice(x-rad-3,y+dy,rad*2+7)
  }
  function candle(x,y,n=8){
    b('#773b3a',x-2,y-n,5,n)
    b('#f3b577',x-1,y-n,2,n)
    b(brass,x-3,y-2,7,2)
    b('#fc6e36',x-1,y-n-5,3,5)
    b(wax,x,y-n-6,1,5)
    light(x,y-n-2,22,'#ff912a60')
  }
  function chandelier(x,y){
    for(let k=0;k<y;k+=4){
      b(dark,x-1,k,4,5)
      b(brass,x,k,2,2)
    }
    for(let i=-20;i<=20;i++){
      const v=y+9-Math.round(i*i/50)
      b(ink,x+i,v,1,4)
      b(gold,x+i,v+1)
      if(i%10===0)candle(x+i,v+1,7)
    }
    b(brass,x-2,y-9,5,26)
    b(gold,x-1,y-7,1,22)
    b(wax,x-1,y+17,3,3)
    light(x,y,44,'#ffa33d41')
  }
  // Real apertures in the cached stonework, showing the existing sky.
  function window(x,y,rad,end,mullions=false){
    for(let k=-rad;k<=rad;k++){
      const t=Math.abs(k)/rad
      const v=y+Math.round(rad*1.35*(1-Math.sqrt((1-t)*(1+.52*t))))
      b(dark,x+k,v-8,1,end-v+9)
      b(k%7?p[4]:p[2],x+k,v-6,1,4)
      if(Math.abs(k)>=rad-3)continue
      c.clearRect(x+k,v,1,end-v)
      b('#29204651',x+k,v,1,end-v)
      if(mullions&&k%14===0){
        b(ink,x+k,v,2,end-v)
        b(p[4],x+k,v,1,end-v)
      }
    }
    if(mullions){
      for(let j=y+Math.ceil(rad*1.35);j<end;j+=26)b(ink,x-rad+2,j,rad*2-4,2)
    }
    cornice(x-rad-3,end,rad*2+7)
  }
  function wall(){
    b(dark,0,0,w,h+4)
    for(let j=0;j<h-10;j+=10){
      for(let i=0;i<w;){
        const width=Math.min(w-i,15+rand(14))
        b(rand(3)?p[2]:p[3],i,j,width-1,9)
        b(p[4],i+1,j+1,width-3)
        b(dark,i+rand(width),j+3+rand(4),2)
        i+=width
      }
    }
    b('#100d29aa',0,0,w,h)
    for(let j=0;j<20;j++)b('#0a0a2010',0,0,w,j+1)
    b(ink,0,h-14,w,16)
    for(let j=0;j<4;j++)b(p[2],0,h-13+4*j,w)
  }
  function gable(rise){
    for(let x=-7;x<=w+7;x++){
      const v=-Math.round(rise*(1-Math.abs(x-m)/(m+7)))
      b(ink,x,v,1,8-v)
      b(p[2],x,v+3,1,4-v)
      b(p[4],x,v,1,3)
      b(p[5],x,v)
      b(dark,x,v+6,1,2)
      if(x%12===0)b(p[3],x,v+7,2,Math.max(1,-v))
    }
    b(brass,m-1,-rise-17,3,18)
    b(gold,m-6,-rise-12,13,2)
    b(wax,m,-rise-19,1,4)
  }
  function dome(rx,rise,glass){
    for(let i=-rx;i<=rx;i++){
      const n=Math.round(Math.sqrt(1-(i/rx)**2)*rise)
      if(glass)c.clearRect(m+i,-n,1,n)
      b(glass?'#3e857c59':p[2],m+i,-n,1,n)
      b(glass?'#98c9ad':gold,m+i,-n-2,1,3)
      if(!glass)b(p[4],m+i,-n+2,1,3)
    }
    for(let j=0;j<=rise;j++){
      const radius=Math.round(rx*Math.sqrt(1-(j/rise)**2))
      if(j%14===0)b(p[3],m-radius,-j,radius*2,2)
      for(let i=-3;i<=3;i++){
        const u=m+Math.round(radius*i/3)
        b(ink,u-1,-j,4,2)
        b(glass?p[5]:brass,u,-j,1,2)
      }
    }
    cornice(m-11,-rise-4,23)
    b(gold,m-1,-rise-21,3,18)
    b(wax,m-2,-rise-22,5,4)
  }
  function drapes(){
    for(const side of [-1,1]){
      const x=side===1?10:w-10
      for(let j=0;j<h-10;j++){
        const n=Math.round(7+Math.max(0,1-j/(h*.63))**2*32+Math.max(0,j/h-.63)*26)
        const tie=Math.abs(j-Math.round(h*.6))<2
        for(let i=0;i<n;i++){
          const fold=Math.floor(12*i/n)%4
          const color=['#541833','#842035','#ab3734','#73213a'][fold]
          b(tie||i===n-2?gold:color,x+side*i,j,1)
        }
      }
    }
  }
  function shelves(x,y,width,height){
    b('#321926',x-3,y-4,width+6,height+4)
    for(let j=0;j<height-12;j+=17){
      b('#190f24',x,y+j,width,16)
      for(let k=1;k<width-4;){
        const n=3+rand(4),t=8+rand(7),u=x+k,v=y+j+15-t
        b(books[rand(books.length)],u,v,n-1,t)
        b('#db9b6877',u,v,1,t)
        b('#d7995c',u,v+2,n-1)
        if(rand(2))b(brass,u,v+t-3,n-1)
        k+=n+rand(2)
      }
      b('#794239',x-2,y+j+15,width+4,3)
      b('#ba7550',x-2,y+j+15,width+4)
    }
    for(const u of [x-4,x+width])b('#754136',u,y-3,3,height+4)
    b(brass,x-5,y-5,width+10,3)
  }
  function ivy(x,y,n){
    let u=x
    for(let j=0;j<n;j++){
      if(j%2===0)u+=rand(3)-1
      b('#113540',u,y+j,2,2)
      if(j%3)continue
      const v=u+(j%2?-4:1)
      b('#10333c',v,y+j,5,6)
      b('#26715d',v,y+j,5,4)
      b(rand(2)?'#84b957':'#459858',v,y+j,3,2)
      if(!rand(5))b('#ec8992',v+2,y+j+3,2,2)
    }
  }
  function bell(x,y,s){
    b(ink,x-5,0,10,y+2)
    b(brass,x-3,0,2,y+2)
    b('#412237',x-s,y,2*s,8)
    b('#a15a3b',x-s,y,2*s,2)
    b(brass,x-2,y+6,5,s+12)
    b(gold,x-1,y+6,1,s+10)
    for(let j=0;j<=s;j++){
      const t=j/s,r=Math.round(s*(.29+.26*Math.sqrt(t)+.36*t**5))
      const v=y+s+9+j
      b(dark,x-r-2,v,2*r+5,1)
      b('#7e433d',x-r,v,2*r)
      b('#be7541',x-r+2,v,r)
      b(gold,x-r+4,v,3)
      if(j===4||j===s-5||j===s)b(gold,x-r,v,2*r)
    }
    b(ink,x-3,y+s*2+10,7,7)
    b(gold,x-2,y+s*2+11,4,3)
    b('#965939',x+s-2,y+1,2,s*2+47)
    b(brass,x+s-4,y+s*2+46,6,6)
  }
  function dial(x,y,r){
    for(let i=-r;i<=r;i++){
      const n=Math.round(Math.sqrt(r*r-i*i))
      b('#191730',x-n,y+i,n*2+1)
    }
    for(const j of [r,r-5,r-14])circle(x,y,j,j,j===r?brass:gold,2)
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30
      const tick=i%5?2:7
      for(let j=0;j<tick;j++)b(gold,x+(r-7-j)*Math.sin(a),y+(r-7-j)*Math.cos(a),2,2)
    }
    line(brass,x,y,x-13,y-17,4)
    line(gold,x,y,x+20,y-29,2)
    circle(x,y,5,5,gold,2)
    light(x,y,r,'#ec81462e')
  }
  const open=['loggia','garden','cloister','bells','belfry'].includes(kind)
  if(!open)wall()
  if(kind==='library'||kind==='archive'){
    const tall=kind==='archive'
    if(!tall)gable(38)
    const x=tall?m:60
    window(x,19,tall?50:34,h-22,true)
    shelves(w-81,24,61,h-27)
    if(tall)shelves(18,24,61,h-27)
    chandelier(tall?m+58:99,38)
    for(let k=0;k<3;k++)candle(x-22+7*k,h-22,5+rand(9))
    if(!tall)drapes()
  }else if(kind==='organ'||kind==='chapel'||kind==='shrine'){
    const ice=kind==='chapel'
    if(kind!=='shrine')gable(ice?54:34)
    for(const x of [44,w-44])window(x,32,26,h-22,true)
    if(kind==='organ'){
      for(let i=-6;i<=6;i++){
        const x=m+i*6,y=24+Math.round(40*Math.abs(Math.sin(i*.55)))
        b(dark,x-3,y,7,h-y-21)
        b(brass,x-2,y+1,5,h-y-24)
        b(gold,x-1,y+1,2,h-y-26)
        b(ink,x-1,y+3,3,5)
      }
      b('#71373a',m-44,h-36,88,24)
      for(let i=-13;i<=13;i++)b('#e1b580',m+i*3,h-32,2,6)
    }else{
      window(m,12,35,h-28,true)
      b('#3b235683',m-30,58,60,h-86)
      b(brass,m-2,25,5,56)
      b(gold,m-14,43,29,4)
      cornice(m-36,h-32,72)
      b(p[3],m-29,h-24,58,19)
      b(p[2],m-23,h-23,46,16)
    }
    for(const x of [m-30,m+30])for(let i=-1;i<=1;i++)candle(x+i*7,h-35,9+rand(12))
    if(ice)for(let k=0;k<w;k+=3+rand(7)){
      const n=rand(22)+2
      b('#5a85bb',k,5,3,n)
      b('#a2dde3',k,6,1,n+3)
    }
    if(kind==='shrine')for(let k=0;k<15;k++)candle(14+rand(w-28),h-6,3+rand(13))
    if(!ice)drapes()
  }else if(kind==='bells'||kind==='belfry'){
    const twin=kind==='belfry'
    if(twin)dome(m-5,47,false)
    else gable(58)
    for(const x of [13,w-13]){
      const dir=x<m?1:-1
      line(dark,x,62,x+dir*56,3,8)
      line(brass,x,62,x+dir*56,3,2)
    }
    if(twin){bell(52,10,26);bell(w-57,10,32)}
    else bell(m,11,39)
  }else if(kind==='clock'){
    for(const x of [42,w-42])window(x,26,24,h-22)
    dial(m,63,53)
    for(let i=0;i<2;i++)chandelier(i?w-72:73,50+i*15)
  }else if(kind==='stars'){
    // High chapel with a pierced rose window and a star of eight points.
    const cy=66,r=55
    for(let i=-r;i<=r;i++){
      const v=Math.floor(Math.sqrt(r*r-i*i))
      c.clearRect(m+i,cy-v,1,2*v)
      b('#28164e4a',m+i,cy-v,1,2*v)
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=m+Math.cos(a)*r,y=cy+Math.sin(a)*r
      line(dark,m,cy,x,y,3)
      for(const s of [-1,1]){
        const u=m+Math.cos(a+s*Math.PI/8)*21,v=cy+Math.sin(a+s*Math.PI/8)*21
        line(brass,u,v,x,y,2)
        line(gold,u,v,x,y)
      }
      circle(m+Math.cos(a+Math.PI/8)*40,cy+Math.sin(a+Math.PI/8)*40,9,9,brass,2)
    }
    for(const j of [9,21,r,r+5])circle(m,cy,j,j,gold,2)
    light(m,cy,34,'#ffa634ab')
    for(const x of [25,w-25])chandelier(x,62)
    gable(48)
  }else if(kind==='orrery'){
    dome(m-6,57,false)
    for(let k=-1;k<=1;k++)window(m+k*64,18+16*Math.abs(k),28,h-18)
    for(let j=0;j<36;j++)b('#ffce8f',18+rand(w-36),9+rand(h-34))
    const y=68
    b(brass,m-2,y+22,5,h-y-28)
    for(const a of [12,28,40]){
      circle(m,y,a,34,brass,2)
      circle(m,y,40,a/2,gold)
    }
    line(gold,m-16,y+42,m+16,y-42,2)
    light(m,y,40,'#ffb43091')
    b(wax,m-5,y-5,11,11)
    for(const k of [-1,1]){
      const u=m+k*52,v=43+16*k
      b(brass,u,0,1,v)
      circle(u,v,8,8,gold,2)
      b('#905a48',u-4,v-4,9,9)
    }
  }else{
    if(kind==='garden')dome(m-4,46,true)
    const n=room.posts.length-1
    for(let i=0;i<n;i++){
      const a=Math.round(i*w/n),z=Math.round((i+1)*w/n),x=Math.floor((a+z)/2)
      b(p[2],a,0,z-a,62)
      window(x,12,x-a-6,h-15)
      if(i)post(a,0,h,6)
      if(kind==='loggia'){
        for(let k=0;k<z-a;k++){
          const d=Math.round(24*Math.sin(Math.PI*k/(z-a)))
          b(k%7<3?'#812942':'#ae4143',a+k,5+d,1,13)
          b(gold,a+k,17+d)
        }
      }else{
        for(let k=a;k<z;k+=3+rand(6))ivy(k,-4,10+rand(52))
        for(let k=a+4;k<z;k+=6+rand(6))ivy(k,h+7,8+rand(40))
      }
    }
    if(kind==='cloister')chandelier(m,53)
  }
  // Deep, shaded floor recedes behind the bright playable balcony lips.
  b(ink,-6,h-6,w+12,16)
  for(let i=0;i<w;i+=12)b(p[2],i,h-5,10,4)
  cornice(-9,h+5,w+18)
  for(const x of [6,w-6])post(x,-4,h+10,9)
  cornice(-9,-5,w+18)
  if(kind==='clock'||kind==='shrine'||kind==='archive'){
    for(let i=-6;i<w;i+=19)cornice(i,-12,11)
  }
  c.restore()
}

export function rooms(c,top,bottom,palette,brace){
  for(const room of interiors){
    if(room.floor+170<top||room.floor-room.h-90>bottom)continue
    brace(room.l+6,room.floor+7)
    brace(room.r-6,room.floor+7)
    chamber(c,room,palette(room.floor))
  }
}
