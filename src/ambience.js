import {box,line,disk,glow} from './pixels.js'

const tau=Math.PI*2,ink='#151126',wood='#653044',brass='#a56140',gold='#eab268',wax='#ffdf98'

export function flame(x,y){
  const phase=x*.37+y*.19
  return (c,t)=>{
    const flicker=Math.sin(t*7+phase)+.6*Math.sin(t*13+x)
    const h=5+Math.round(flicker)
    glow(c,x,y-2,16,'#ff912a',.28+flicker*.1)
    box(c,'#f97520',x-1,y-h,3,h)
    box(c,'#ffab38',x+Math.round(flicker*.8),y-h-2,1,3)
    box(c,'#ffedac',x,y-h+1,1,h-1)
  }
}
function smoke(c,x,y,t){
  for(let j=0;j<3;j++){
    for(let i=0;i<18;i++){
      const k=(i/18+t*.53+j*.31)%1
      const u=x+6*(j-1)+Math.sin(k*8-t*3+j)*(2+6*k)
      const w=1+Math.floor(k*3)
      box(c,k<.28?'#ffdeae65':k<.65?'#efdbce36':'#d7cdeb1a',u,y-43*k,w,3)
    }
  }
}
export function supper(c,x,y){
  // The bail is hooked onto the underside of the lintel.
  box(c,ink,x-1,y-22,3,11)
  box(c,brass,x,y-22,1,10)
  for(const d of [-1,1]){
    line(c,ink,x-1,y-14,x+d*16-1,y,3)
    line(c,gold,x,y-14,x+d*16,y)
  }
  for(let i=0;i<=15;i++){
    const r=Math.round(17*Math.sqrt(1-(i/17)**2))
    box(c,ink,x-r-1,y+i,r*2+3)
    box(c,'#853b30',x-r+1,y+i,2*r-2)
    box(c,'#cf6633',x-r+2,y+i,r)
    box(c,'#f9b251',x-r+4,y+i,2)
  }
  box(c,ink,x-20,y-2,41,5)
  box(c,brass,x-18,y,37,2)
  box(c,'#e68833',x-14,y-2,28,2)
  return (c,t)=>{
    for(let i=0;i<5;i++){
      const k=(t*1.35+i*.41)%1
      disk(c,'#ffe095',x-12+(i*11)%24,y-2-2*Math.sin(k*Math.PI),k<.55?1:0)
    }
    smoke(c,x,y-4,t)
  }
}

// A mouse ventures out from under the casks, stops to nibble, then darts
// back. Its feet, nose and tail follow the same direction of travel.
export function mouse(y){
  return (c,t)=>{
    const time=t%8
    const run=Math.min(1,Math.max(0,time<4?time-.5:5-time))
    const facing=time<3.96?1:-1
    for(let i=0;i<5;i++)box(c,gold,229+i*2,y-1-(i%2),2,2)
    if(time>5.1||time<.4)return
    const walk=run>0&&run<1
    c.save()
    c.beginPath()
    c.rect(127,y-17,118,20)
    c.clip()
    c.translate(100+Math.round(118*run*run*(3-2*run)),y-4)
    c.scale(facing,1)
    for(let i=0;i<17;i++)box(c,'#d68c86',-5-i,1+2*Math.sin(i*.27+t*6))
    for(const d of [-1,1])box(c,'#df9f84',d*4+(walk?2*Math.sin(t*22):0),3,3,2)
    const bob=Math.round(Math.sin(t*(walk?22:9)))
    disk(c,ink,0,-1,5)
    disk(c,'#827283',0,-1,4)
    disk(c,'#ae8b87',5,bob,4)
    disk(c,'#674963',3,bob-4,3)
    disk(c,'#ce9085',3,bob-4,1)
    box(c,ink,6,bob-2,2,2)
    box(c,wax,6,bob-2)
    box(c,'#e9877c',9,bob,2,2)
    c.restore()
  }
}

export function manuscript(c,x,y){
  // Quill, ink bottle and the two halves of the book on the reading desk.
  box(c,ink,x+16,y-4,9,8)
  box(c,'#478081',x+17,y-3,6,5)
  line(c,brass,x+21,y-4,x+32,y-23,2)
  for(let i=0;i<12;i++){
    const n=Math.round(Math.sin(Math.PI*i/12)*4)
    box(c,i%3?wax:gold,x+25+i*.6-n,y-12-i,2*n+1)
  }
  return (c,t)=>{
    const f=(t*.25+x*.13)%1
    // Let the page rest flat between turns. Fold at the spine.
    const a=Math.PI*Math.min(1,f*2.7),d=Math.cos(a)
    for(let i=0;i<14;i++){
      const u=x+d*i,v=y-1-Math.sin(a)*i-Math.sin(i*.22)*3
      line(c,i%4&&i>2&&i<12?'#edc792':'#b98660',u,v,u+2,v-5,2)
    }
    glow(c,x,y-3,31,'#ffb464',.17+.09*Math.sin(t*2))
    for(let i=0;i<10;i++){
      const u=x+Math.sin(i*17+t*.91)*24
      const k=(i*.373+t*.15)%1
      box(c,k<.6?'#f6c982ad':'#f6c98244',u,y-6-k*59,i%3?1:2,2)
    }
  }
}

export function astrolabe(c,x,y){
  for(let i=0;i<8;i++){
    const a=i*tau/8
    for(const d of [-1,1]){
      line(c,'#6f3637',x+Math.cos(a+.48*d)*9,y+Math.sin(a+.48*d)*9,
        x+Math.cos(a)*(i%2?26:36),y+Math.sin(a)*(i%2?26:36),2)
    }
    for(let j=0;j<4;j++)box(c,'#794437',x-48+j*8,y+50+i*3,3+(j*9+i*3)%5)
  }
  for(let i=0;i<48;i++){
    const a=tau*i/48
    const u=Math.sin(a),v=Math.cos(a)
    line(c,i%4?'#7b4740':gold,x+u*40,y+v*40,x+u*44,y+v*44)
  }
  for(const d of [-1,1]){
    disk(c,wood,x+d*49,y-61,5)
    disk(c,gold,x+d*49,y-61,2)
  }
  return (c,t)=>{
    const a=t*.107
    for(const d of [-1,1]){
      const u=x+Math.cos(a)*38*d,v=y+Math.sin(a)*38*d
      line(c,ink,x-1,y-1,u-1,v-1,4)
      line(c,d>0?gold:'#6197a1',x,y,u,v,2)
      disk(c,brass,u,v,4)
      disk(c,d>0?wax:'#8dddef',u,v,2)
      glow(c,u,v,16,d>0?'#ffc24a':'#5cbfff',.36)
    }
    for(let i=0;i<3;i++){
      const b=t*(.24+i*.12)+i*2,r=12+i*13
      disk(c,wax,x+r*Math.cos(b),y+r*Math.sin(b),2)
    }
    disk(c,wood,x,y,6)
    disk(c,gold,x,y,3)
  }
}

// Swags are fixed to the roof. The free ends of the standards catch
// the crosswind, with a delayed ripple towards the point of each tail.
export function standard(c,x,y){
  box(c,ink,x-23,y,46,6)
  box(c,gold,x-22,y+1,44,2)
  for(const d of [-1,1])disk(c,brass,x+d*22,y+2,4)
  return (c,t)=>{
    for(let j=0;j<112;j++){
      const k=j/112,wave=Math.sin(7*k-2.6*t+x)
      const u=x+Math.round(k*(19+8*wave+2*Math.sin(4*t-11*k)))
      const v=y+4+j,r=Math.min(17,112-j)
      box(c,ink,u-r-1,v,r*2+3)
      box(c,'#7c1c38',u-r,v,r*2+1)
      box(c,'#c73c44',u-r+2,v,Math.min(2*r-1,5+Math.round(2*wave)))
      box(c,'#531934',u+r-3,v,3)
      if(r>10){
        box(c,'#921c35',u+5+wave*2,v,4)
        box(c,'#d44f40',u-4+wave*3,v,1)
      }
      for(const d of [-1,1])box(c,gold,u+d*(r-1),v)
      if(Math.abs(j-40)<=14){
        const n=Math.round((14-Math.abs(j-40))*.7)
        for(const d of [-1,1])box(c,gold,u+d*n,v,2)
        if(n>6)box(c,wax,u-1,v,3)
      }
      if(j===8||j===84)box(c,gold,u-r,v,2*r)
      if(j>=60&&j<71){
        for(const d of [-1,0,1])if(j>=60+Math.abs(d)*3)box(c,gold,u+6*d-1,v,3)
        if(j>=68)box(c,gold,u-7,v,15)
      }
    }
  }
}

export function snowfall(x,y){
  return (c,t)=>{
    for(let i=0;i<22;i++){
      const k=(i*.57+t*(.078+.018*(i%4)))%1
      const u=x+(i*29%54)-27+Math.sin(t+3*i+k*7)*4
      box(c,i%3?'#d7f5ff99':'#87bdf384',u,y+k*124,i%3?1:2,2)
    }
  }
}

export function incense(c,x,y){
  for(const d of [-1,1]){
    line(c,ink,x,y-26,x+d*11,y,2)
    line(c,brass,x,y-26,x+d*11,y)
  }
  box(c,ink,x-1,0,3,y-25)
  for(let j=0;j<y-25;j+=5)box(c,brass,x,j,1,3)
  for(let j=0;j<13;j++){
    const r=12-Math.floor(j*.65)
    box(c,ink,x-r-1,y+j,2*r+2)
    box(c,j%4?brass:gold,x-r,y+j,2*r)
  }
  disk(c,brass,x,y+14,3)
  return (c,t)=>{
    box(c,'#ffb35a',x-7,y-1,14,2)
    glow(c,x,y,30,'#ff9047',.3+.11*Math.sin(t*4))
    smoke(c,x,y-1,t*.74)
  }
}

export function garden(c,w,h){
  const petals=['#dc4e73','#ffa76b','#e6acda','#78cacc']
  for(let i=0;i<47;i++){
    const x=27+(i*167)%(w-54),y=h-47-(i*41%54)
    line(c,'#32655a',x,y,x-5,h-35,2)
    for(const d of [-1,1]){
      line(c,'#669143',x-2,y+14,x+d*7,y+8,3)
      disk(c,petals[i%4],x+d*3,y,2)
      disk(c,petals[i%4],x,y+d*3,2)
    }
    disk(c,'#ffc460',x,y,2)
  }
  return (c,t)=>{
    for(let i=0;i<6;i++){
      const a=i*23+t*(.66+i*.05)
      const x=58+i*(w-116)/5+Math.sin(a*1.5)*35
      const y=h-123+Math.sin(2*a)*37+Math.cos(a*.81)*30
      const flap=Math.round(4.5+Math.sin(15*t+i*3)*2.8)
      box(c,ink,x-1,y-2,3,6)
      for(const d of [-1,1]){
        for(let j=1;j<=flap;j++){
          const n=Math.round(6*j/flap)
          box(c,ink,x+d*j,y-1-n,1,n+3)
          if(j<flap)box(c,i%2?'#fd9455':'#63d3da',x+d*j,y-n,1,n)
        }
        box(c,wax,x+d*(flap-1),y-4,1,2)
        disk(c,ink,x+d*3,y+2,2)
        disk(c,petals[i%4],x+d*3,y+2,1)
      }
      glow(c,x,y,16,'#ffdc62',.17)
    }
    for(let i=0;i<24;i++){
      const u=22+(i*137)%(w-44)+Math.sin(i*63+t*1.25)*12
      const v=h-67-(i*31)%136+13*Math.cos(t+i)
      glow(c,u,v,8,'#fff269',.26+.2*Math.sin(i+t*2))
      box(c,'#e4f589',u,v,2,2)
    }
  }
}

export function planets(x,y){
  return (c,t)=>{
    for(let j=0;j<12;j++){
      const a=j*tau/12+t*.12,r=21+3*Math.sin(j+t*2)
      line(c,'#f6c368',x+15*Math.cos(a),y+15*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a))
    }
    glow(c,x,y,42,'#ffcc42',.42+.1*Math.sin(t*2))
    // Use the radii of the three brass tracks around the sun.
    for(const [r,rate,phase,color,size] of [[23,.51,1.3,'#ef8b49',5],[65,-.27,3.8,'#53b7cf',8],[112,.16,0,'#e7aa65',10]]){
      const a=t*rate+phase,u=x+116*Math.cos(a),v=y+r/2*Math.sin(a)
      disk(c,ink,u,v,size+2)
      disk(c,color,u,v,size)
      disk(c,'#38203c8c',u+2,v+2,size-2)
      disk(c,'#ffe494',u-3,v-3,2)
      if(size===10)line(c,gold,u-15,v+5,u+15,v-5,2)
      if(size===8)disk(c,'#dfd9c8',u+18*Math.cos(t*1.4),v+13*Math.sin(t*1.4),3)
    }
  }
}

export function rose(c,x,y){
  // The panes are fixed. A band of moonlight travels over the leadwork.
  const panes=[]
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8,u=x+Math.cos(a)*79,v=y+Math.sin(a)*79
    disk(c,i%2?'#b3357066':'#416cd072',u,v,19)
    disk(c,'#22183975',u,v,10)
    for(let j=-6;j<=6;j++){
      const n=7-Math.abs(j)
      box(c,gold,u-n,v+j,2*n)
    }
    panes.push([u,v])
  }
  return (c,t)=>{
    for(let i=0;i<8;i++){
      const [u,v]=panes[i]
      const a=Math.max(0,Math.cos(t*.7-i*tau/8))**5
      glow(c,u,v,34,i%2?'#ff6587':'#6addff',.1+a*.72)
      if(a>.68){
        const r=Math.round((a-.68)*23)
        box(c,wax,u-r,v,2*r)
        box(c,wax,u,v-r,1,2*r)
      }
    }
    glow(c,x,y,48,'#ffb146',.24+.12*Math.sin(t*2))
  }
}

export function organ(c,x,y){
  for(const d of [-1,1]){
    box(c,wood,x+d*85-7,y-143,14,143)
    box(c,brass,x+d*85-4,y-139,3,131)
    for(let j=0;j<6;j++)disk(c,gold,x+d*85,y-16-j*20,3)
    disk(c,brass,x+d*85,y-145,8)
    disk(c,wax,x+d*85,y-147,3)
  }
  // Two pages of notation on a sloped music stand.
  box(c,wood,x-26,y-80,52,36)
  for(const d of [-1,1]){
    const u=d<0?x-23:x+1
    box(c,'#e2af77',u,y-77,22,29)
    for(let j=0;j<2;j++){
      const v=y-74+j*13
      for(let k=0;k<4;k++)box(c,'#a67152',u+2,v+k*2,18)
      for(let k=0;k<4;k++){
        const n=v+3+(k*7+j)%5
        box(c,ink,u+2+k*5,n,2,2)
        box(c,ink,u+3+k*5,n-3,1,4)
      }
    }
  }
  const melody=[0,4,7,9,7,4,2,-3,0,2,4,7,4,2,-1,-5]
  return (c,t)=>{
    const beat=t*1.62,phase=beat%1
    const note=melody[Math.floor(beat)%melody.length]
    for(const i of [note,note-5]){
      const u=x+i*7,v=y-165+Math.round(70*Math.abs(Math.sin(i*.31)))
      const strength=1-phase**3
      glow(c,u,v+10,35,'#ffb251',strength*.88)
      const end=y-(Math.abs(i)<4?81:44)
      box(c,'#ffc450ac',u-1,v+10,2,Math.floor((end-v-10)*strength))
      box(c,'#ffe69c',u-1,v+4,3,6)
      box(c,brass,x+i*4,y-28,3,8)
      box(c,wax,x+i*4,y-19,3,2)
    }
  }
}
