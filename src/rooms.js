import {platforms,H} from './climb.js'
import {box,seed} from './stone.js'
import {wings,roofY} from './architecture.js'

const dark='#121028',ink='#1c1730',brass='#a56546',gold='#e4ab64',wax='#ffdf95'
const books=['#8c3842','#58334b','#386067','#514170','#904935','#2a4357']

// Keep the stonework in the strip cache. The firelight and embers
// change with the game clock.
export function hearthLight(c,cam,t){
  for(const a of wings){
    if(a.fire===null||a.floor<cam||a.floor>cam+H+110)continue
    const x=a.fire,y=a.floor-21
    const flicker=.54+.13*Math.sin(t*7)+.09*Math.sin(t*13)
    const g=c.createRadialGradient(x,y,0,x,y,78)
    g.addColorStop(0,'rgba(255,111,19,'+flicker+')')
    g.addColorStop(1,'#ff440000')
    box(c,g,x-78,y-78,156,156)
    for(let i=0;i<23;i++){
      const height=Math.round(7+5*Math.sin(i*3+t*11)+4*Math.cos(i+t*7))
      box(c,'#ffb42c',x-22+2*i,y-height,2,height+1)
      box(c,'#ffeb8c',x-22+2*i,y-height/2,1,Math.ceil(height/2)+1)
    }
    for(let i=0;i<9;i++){
      const k=(i*.37+t*.73)%1
      box(c,k>.5?'#ff8b38':'#ffe489',x+Math.sin(i*7+k*4)*17,y-5-k*30,1,2)
    }
  }
}

// Put only the side rails in front of the knight. The middle of the
// balcony and the silhouettes of all special surfaces stay readable.
const rails=platforms.filter(s=>s.type==='balcony'||(s.type==='tower'&&s.w>=48&&!s.join&&s.id!==1))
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
  const {first:id,l,r,h,kind,floor}=room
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
      b(mullions?'#2920463a':'#29204628',x+k,v,1,end-v)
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
  // Two lancets sharing a central mullion under a small round light.
  // Keep the tracery and the sill in the shadow plane behind the player.
  function lancets(x,y,end){
    window(x,y,49,end)
    for(let i=-45;i<=45;i++){
      const u=Math.abs(Math.abs(i)-22)/23
      const v=y+40+Math.round(35*(1-Math.sqrt(1-u*u)))
      b(ink,x+i,v-4,1,6)
      b(p[3],x+i,v-3,1,2)
    }
    b(ink,x-3,y+63,7,end-y-63)
    b(p[4],x-2,y+65,2,end-y-65)
    // The transom also takes the brackets of the shelf by the organ.
    b(dark,x-47,y+73,95,8)
    b(p[3],x-46,y+74,93,3)
    for(const dx of [-44,0,44])b(p[4],x+dx-1,y+75,3,3)
    circle(x,y+40,13,13,ink,5)
    circle(x+1,y+41,13,13,p[4],2)
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2
      circle(x+2+5*Math.sin(a),y+42+5*Math.cos(a),5,5,ink,2)
    }
  }
  function oculus(x,y,r){
    for(let i=-r;i<=r;i++){
      const v=Math.floor(Math.sqrt(r*r-i*i))
      c.clearRect(x+i,y-v,1,2*v)
      b('#28164e4a',x+i,y-v,1,2*v)
    }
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
  // Lamps and furnishings are recessed a little behind the jumping plane.
  function niche(x,y,width,height){
    const r=Math.floor(width/2)
    for(let i=-r;i<=r;i++){
      const v=Math.floor(r-Math.sqrt(r*r-i*i))
      b(dark,x+i,y+v,1,height-v)
      b(i%11?p[3]:p[2],x+i,y+v,1,7)
      b('#0c0b1c',x+i,y+v+8,1,height-v-8)
      if(Math.abs(i)<r-8)b('#19172b',x+i,y+v+14,1,height-v-14)
    }
    for(const u of [x-r,x+r-6])b(p[2],u,y+r,7,height-r)
    b('#09081866',x-r,y+r,width,height-r)
    if(width>74){
      for(let j=0;j<height-17;j+=9){
        const dy=Math.max(0,r-j)
        const dx=Math.floor(Math.sqrt(r*r-dy*dy))-11
        for(let i=-dx;i<dx;){
          const n=Math.min(dx-i,14+rand(12))
          b(rand(3)?'#29233a':'#322637',x+i,y+j+12,n-1,8)
          if(n>4)b('#56405377',x+i+1,y+j+12,n-3)
          i+=n
        }
      }
      const shade=c.createLinearGradient(0,y+r*.3,0,y+height)
      shade.addColorStop(0,'#0c0b2200')
      shade.addColorStop(.4,'#0c0b22a0')
      shade.addColorStop(1,'#0c0b2200')
      b(shade,x-r+8,y+r,width-16,height-r)
    }
  }
  function doorway(s,exit){
    const x=Math.max(39,Math.min(w-39,Math.round(s.x+s.w/2)-l)),y=s.y-room.top
    niche(x,y-62,53,62)
    b('#0b0a15',x-17,y-39,35,39)
    for(let i=-20;i<=20;i++){
      const n=8+Math.round(Math.abs(i)*1.3)
      b('#58182a',x+i,y-43,1,n)
      b(i%4?'#892436':'#c44c37',x+i,y-43,1,n-3)
      b('#d6904d',x+i,y-43+n-2)
    }
    for(const d of [-1,1]){
      const u=x+d*19
      b('#742139',u-4,y-42,9,42)
      b('#a93739',u-2,y-42,2,42)
      b(gold,u-5,y-16,11,2)
    }
    if(exit){
      light(x,y-29,30,'#ffb34e52')
      for(let j=0;j<7;j++){
        b(gold,x-j,y-55+j,2)
        b(gold,x+j,y-55+j,2)
      }
    }
  }
  function beam(x,y,n){
    b('#110e1c',x,y,n,10)
    b('#533035',x+1,y+1,n-2,7)
    b('#874735',x+1,y+1,n-2)
    for(let i=3;i<n-6;i+=16){
      b('#331e2c',x+i,y+4,10,2)
      b('#b0714b',x+i,y+3,2,2)
    }
  }
  function keg(x,y,n=26){
    for(let j=0;j<n;j++){
      const r=Math.round(n*.34+2*Math.sin(j*Math.PI/n))
      b(dark,x-r-1,y-n+j,2*r+2)
      b('#67352c',x-r,y-n+j,2*r)
      for(let i=-r;i<r;i+=5)b('#a25735',x+i,y-n+j)
      if(j===4||j===n-6){
        b('#262033',x-r-2,y-n+j,2*r+4,3)
        b('#90817b',x-r-1,y-n+j,2*r+2)
      }
    }
  }
  function desk(x,y){
    for(const u of [x+6,x+61]){
      b(dark,u-2,y-31,11,31)
      b('#7b4232',u,y-26,6,26)
      b(brass,u,y-25,2,23)
    }
    beam(x,y-34,76)
    for(let i=0;i<5;i++){
      const u=x+6+rand(5),v=y-38-4*i
      b(books[rand(books.length)],u,v,21,5)
      b('#c29371',u+4,v+1,17,2)
    }
    for(let i=0;i<28;i++){
      const v=y-37-Math.round(Math.sin(Math.PI*(i%14)/14)*3)
      b('#eabd82',x+34+i,v,1,3)
      b('#875143',x+34+i,v+3,1,2)
    }
    candle(x+68,y-34,15)
  }
  function torch(x,y){
    b(ink,x-5,y+5,10,19)
    b(brass,x-2,y+2,4,19)
    b('#b3683d',x-6,y,12,6)
    for(let i=-5;i<=5;i++){
      const len=13-Math.abs(i)*2+rand(5)
      b('#ff7d20',x+i,y-len,1,len)
      b('#ffdc71',x+i,y-Math.round(len*.55),1,Math.ceil(len*.55))
    }
    light(x,y-5,58,'#ff912a69')
  }
  function bottles(x,y,n){
    for(let i=0;i<n;i++){
      const u=x+i*10,height=6+rand(9)
      const tint=['#337067','#9d512d','#6d8392','#8a3836'][rand(4)]
      b(dark,u-1,y-height,9,height)
      b(tint,u,y-height+1,7,height-1)
      b(tint,u+2,y-height-4,3,7)
      b('#d49458',u+1,y-height-5,5,2)
      b('#ffdfa488',u+1,y-height+2,1,4)
    }
  }
  function hearth(x,y,size){
    const r=Math.floor(size/2)
    b('#241b29',x-20,0,40,y-64)
    for(let j=0;j<y-64;j+=9){
      b('#41303a',x-18,j,36,8)
      b('#221927',x+rand(23)-12,j,2,8)
    }
    for(let i=-r;i<=r;i++){
      const v=y-98+Math.floor(Math.abs(i)*.78)
      b('#211825',x+i,v,1,y-v)
      b('#68423a',x+i,v,1,4)
    }
    for(let j=0;j<6;j++){
      for(let i=0;i<size-11;i+=12){
        b('#4f3030',x-r+i,y-62+j*10,11,9)
        b('#90543c',x-r+i+1,y-62+j*10,9)
      }
    }
    beam(x-r-5,y-66,size+10)
    niche(x,y-55,size-16,55)
    for(let i=-r+18;i<=r-18;i++){
      const flame=10+rand(9)+Math.round(9*Math.cos(i*.38))
      b('#a62820',x+i,y-flame-9,1,flame+4)
      b('#ff721c',x+i,y-flame-3,1,flame)
      b('#ffd568',x+i,y-7-rand(6),1,9)
    }
    b('#1c1622',x-r+9,y-7,size-18,7)
    for(let k=0;k<size-23;k+=6)b('#311e27',x-r+13+k,y-15,2,13)
    light(x,y-24,111,'#fb65176b')
    light(x,y-22,53,'#ffac375c')
    candle(x-r+4,y-66)
  }
  function rack(x,y,n){
    beam(x,y,n)
    for(let i=10;i<n-8;i+=21){
      const v=y+17+rand(14)
      b('#a46a42',x+i,y+4,2,v-y-2)
      if(i%2){
        for(let j=0;j<16;j++)b(j%3?'#ac512c':'#d78344',x+i-4+Math.floor(j/4),v+j,8-Math.floor(j/2))
        b('#608048',x+i-4,v-4,9,5)
      }else{
        circle(x+i,v+2,7,8,'#0e111e',2)
        circle(x+i,v+2,6,7,'#ad6847')
        b('#a24d31',x+i-4,v-2,9,10)
        b('#d9844c',x+i-3,v-2,2,8)
      }
    }
  }
  function wheel(x,y,r){
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,u=Math.cos(a),v=Math.sin(a)
      if(j%2===0)line('#583537',x,y,x+u*r,y+v*r,5)
      b('#895241',x+u*r-4,y+v*r-4,9,9)
    }
    circle(x,y,r-5,r-5,'#60363b',6)
    circle(x,y,r,r,brass,2)
    circle(x,y,9,9,brass,4)
    b(gold,x-4,y-4,10,10)
  }
  function conduit(x,y,u,v){
    for(const [color,n] of [['#131321',12],['#476875',8],['#a57764',3]]){
      line(color,x,y,x,v,n)
      line(color,x,v,u,v,n)
    }
    for(let i=y;i<v;i+=29)b('#75534c',x-2,i,16,5)
  }
  function pipeOrgan(x,y){
    for(let i=-10;i<=10;i++){
      const u=x+i*7,v=y-165+Math.round(70*Math.abs(Math.sin(i*.31)))
      b(dark,u-3,v,7,y-v)
      b(brass,u-2,v+1,5,y-v-1)
      b(gold,u-1,v+1,2,y-v-2)
      b(ink,u-1,v+3,3,7)
    }
    beam(x-82,y-43,165)
    b('#663336',x-75,y-34,151,34)
    for(let j=-15;j<=15;j++){
      b('#d9b78c',x+j*4,y-28,3,10)
      if(j%3)b(dark,x+j*4-1,y-28,2,5)
    }
  }
  // The cutaway follows the vault and the step in the adjoining stair.
  // Leave the spandrels solid, so a gallery can pass beneath the reading
  // room and the clock sits inside the round head of its tower.
  function ceiling(x){
    const t=x/w
    const vault=(rise,center=.5)=>{
      const u=Math.abs(t-center)/Math.max(center,1-center)
      return Math.round(rise*(1-Math.sqrt(Math.max(0,1-u*u))))
    }
    switch(kind){
      case 'kitchen':return x<97?Math.round((97-x)*.47):0
      case 'library':return x<118?45:0
      case 'foundry':return t>.66?Math.round(150*(t-.66)):0
      case 'bells':return vault(122,.24)
      case 'clock':return vault(145,.59)
      case 'chapel':return vault(93,.62)
      case 'garden':return 0
      case 'cistern':return x<182?97:x<289?46:0
      case 'archive':return t<.24?63:0
      case 'orrery':return vault(155,.61)
      case 'stars':return vault(152,.68)
      case 'shrine':return vault(81,.66)
      default:return 0
    }
  }
  function sill(x){
    if(kind==='library'&&x>=90)return h-55
    if(kind==='bells'&&x<139)return h-75
    if(kind==='stars'&&x>w-127)return h-55
    if(kind==='cistern'&&x>w-159)return h-88
    return h
  }
  c.save()
  c.beginPath()
  c.moveTo(0,ceiling(0))
  for(let x=0;x<w;x++){
    const v=ceiling(x)
    c.lineTo(x,v)
    c.lineTo(x+1,v)
  }
  for(let x=w-1;x>=0;x--){
    const v=sill(x)+3
    c.lineTo(x+1,v)
    c.lineTo(x,v)
  }
  c.closePath()
  c.clip()
  wall()
  const ground=h-9
  // Recesses in a solid wall give the closed rooms depth without exposing sky.
  const bays=Math.floor(w/125)
  for(let k=0;k<bays;k++){
    const span=Math.floor((w-32)/bays)
    niche(16+Math.floor((k+.5)*span),22,span-13,h-32)
  }
  if(kind==='kitchen'||kind==='foundry'){
    const kitchen=kind==='kitchen'
    const fire=room.fire-l
    hearth(fire,ground,kitchen?78:94)
    if(kitchen){
      beam(31,56,123)
      bottles(40,56,10)
      rack(33,83,91)
      rack(159,29,89)
      beam(74,h-33,79)
      bottles(78,h-33,6)
      keg(95,ground,32)
      keg(191,ground,27)
      keg(214,ground,21)
      chandelier(147,50)
    }else{
      conduit(w-174,1,w-62,59)
      wheel(w-111,h-104,55)
      wheel(w-192,h-72,29)
      for(let i=0;i<5;i++)keg(185+23*i,ground,25+rand(8))
      conduit(37,7,82,42)
      beam(163,64,102)
      for(let k=0;k<4;k++){
        const u=177+k*22
        b('#a9623b',u,67,3,33)
        b('#685667',u-5,91,14,9)
        b('#bda18b',u-4,92,12,2)
      }
      light(w-125,h-65,110,'#ff601e40')
    }
  }else if(kind==='library'||kind==='archive'){
    // Book galleries with a service ladder and upper catwalk.
    const frost=kind==='archive'
    for(let i=0;i<bays;i++){
      const span=Math.floor((w-30)/bays),x=21+i*span
      if(frost&&i===1){
        // A faded star chart above the archivist's writing desk.
        b('#744842',x+4,36,span-21,h-124)
        b('#bb8357',x+9,41,span-31,h-134)
        const u=x+Math.floor(span/2)-6,v=Math.floor(h/2)-24
        for(const n of [12,26,38])circle(u,v,n,n,'#692f37',2)
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6
          line('#71363c',u,v,u+Math.cos(a)*43,v+Math.sin(a)*43)
        }
        for(const t of [40,h-87])beam(x,t,span-13)
        continue
      }
      const top=ceiling(x)+32
      shelves(x,top,span-13,sill(x+span-13)-top-12)
      for(let j=0;j<3;j++)candle(x+j*8+9,top-5,5+rand(8))
    }
    b('#160f2277',13,22,w-26,h-31)
    for(const u of frost?[w-89]:[m-64,w-86]){
      const y=sill(u)
      for(let j=0;j<12;j++)beam(u+j*2,y-15-j*12,27)
      for(const q of [0,24])line(brass,u+q,y-10,u+q+26,y-164,3)
    }
    chandelier(m,60)
    desk(m-32,sill(m)-9)
    if(frost)for(let k=13;k<w-12;k+=3+rand(7)){
      const n=rand(28)+2
      b('#5a85bb',k,5,3,n)
      b('#a2dde3',k,6,1,n+3)
    }
  }else if(kind==='bells'||kind==='loggia'||kind==='garden'){
    const n=kind==='loggia'?4:3
    for(let i=0;i<n;i++){
      const a=12+Math.round(i*(w-24)/n),z=12+Math.round((i+1)*(w-24)/n)
      const x=Math.floor((a+z)/2)
      window(x,30,x-a-4,h-35,kind==='garden')
      if(i)post(a,8,h-12,7)
      if(kind==='loggia'){
        for(let k=0;k<z-a;k++){
          const d=Math.round(32*Math.sin(Math.PI*k/(z-a)))
          b(k%7<3?'#812942':'#ae4143',a+k,6+d,1,19)
          b(gold,a+k,24+d)
        }
        chandelier(x,56+i%2*37)
        for(let k=a+4;k<z;k+=7){
          b(ink,k,h-51,3,20)
          b(p[4],k+1,h-50,1,17)
        }
        b(ink,a,h-53,z-a,4)
        b(p[4],a,h-52,z-a)
      }else if(kind==='garden'){
        for(let k=a;k<z;k+=3+rand(6))ivy(k,-4,12+rand(78))
        for(let k=a+4;k<z;k+=6+rand(6))ivy(k,h+7,8+rand(40))
        for(let k=a;k<z;k+=10){
          const y=h-35-rand(34)
          b('#124539',k,y,3,h-y-35)
          b('#46734a',k-7,y,16,9)
          b('#87ac53',k-4,y-3,10,6)
          b('#e18c8b',k-1,y-6,5,5)
        }
      }else bell(x,38+i%2*50,Math.round((z-a)*.31))
    }
    if(kind==='loggia')drapes()
  }else if(kind==='clock'){
    // Let the sky silhouette the gear train on either side of the dial.
    for(const x of [89,w-89])window(x,83,52,h-34)
    for(const v of [99,245]){
      b(dark,32,v-5,115,13)
      b(p[3],34,v-4,111,3)
      for(const x of [34,140])b(brass,x,v-2,4,4)
    }
    for(const [x,y,r] of [[98,99,51],[m-23,173,68],[m+69,202,26],[88,245,65],[m+62,298,58]])wheel(x,y,r)
    dial(m+7,88,74)
    for(const x of [44,w-68]){
      for(let i=0;i<h-82;i+=6)circle(x,i,2,4,brass)
      b('#8c5440',x-10,h-82,21,54)
      b(gold,x-8,h-82,3,52)
      light(x,h-50,60,'#ff874342')
    }
    torch(34,h-79)
    torch(w-35,h-79)
    chandelier(144,51)
  }else if(kind==='chapel'||kind==='shrine'){
    if(kind==='chapel'){
      for(const x of [m-113,m,m+113])window(x,32,39,h-61,true)
      for(let k=0;k<w;k+=5+rand(7)){
        const n=rand(28)+2
        b('#5a85bb',k,5,3,n)
        b('#a2dde3',k,6,1,n+3)
      }
    }else{
      for(const x of [90,w-90])lancets(x,54,h-53)
      pipeOrgan(m,ground)
      drapes()
      for(const x of [156,w-156])chandelier(x,62)
    }
    b(brass,m-3,29,7,88)
    b(gold,m-24,59,49,6)
    light(m,74,70,'#ffbb6149')
    for(let k=0;k<34;k++)candle(17+rand(w-34),ground,4+rand(17))
  }else if(kind==='cistern'){
    for(let i=0;i<4;i++){
      const x=34+i*93
      conduit(x,0,x+59,i%2?124:274)
      wheel(x+6,195+i%2*85,33)
      for(let j=0;j<6;j++){
        const u=x+54+rand(11)
        b('#59e8fd42',u,i%2?133:283,2,i%2?h-143:h-293)
      }
    }
    for(let k=0;k<38;k++)b('#65ccd478',rand(w-30),ground-rand(10),12+rand(20))
    for(const x of [56,269])torch(x,h-101)
    for(const x of [100,270])light(x,h-42,97,'#56eefa56')
    chandelier(m,76)
  }else if(kind==='stars'){
    const cy=146,r=112
    oculus(m,cy,r)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=m+Math.cos(a)*r,y=cy+Math.sin(a)*r
      line(dark,m,cy,x,y,4)
      for(const s of [-1,1]){
        const u=m+Math.cos(a+s*Math.PI/8)*43,v=cy+Math.sin(a+s*Math.PI/8)*43
        line(brass,u,v,x,y,3)
        line(gold,u,v,x,y)
      }
      circle(m+Math.cos(a+Math.PI/8)*79,cy+Math.sin(a+Math.PI/8)*79,21,21,brass,3)
    }
    for(const j of [16,43,r,r+6])circle(m,cy,j,j,gold,2)
    light(m,cy,60,'#ffa634ab')
    for(const x of [60,w-60])chandelier(x,105)
    for(let i=0;i<18;i++)candle(m-96+rand(185),ground,4+rand(14))
  }else if(kind==='orrery'){
    for(let j=0;j<110;j++)b('#ffce8fa3',18+rand(w-36),9+rand(h-34))
    const y=151
    oculus(m,y,105)
    circle(m,y,108,108,dark,5)
    circle(m+1,y+1,108,108,p[4],2)
    b(brass,m-4,y+22,9,h-y-28)
    for(const a of [23,65,112]){
      circle(m,y,a,104,brass,3)
      circle(m,y,116,a/2,gold,2)
    }
    line(gold,m-37,y+114,m+37,y-114,3)
    light(m,y,117,'#ffb43091')
    for(let j=-12;j<=12;j++){
      const n=Math.floor(Math.sqrt(144-j*j))
      b(wax,m-n,y+j,n*2+1)
    }
    for(const k of [-1,1]){
      const u=m+k*154,v=98+43*k
      b(brass,u,0,2,v)
      circle(u,v,17,17,gold,2)
      b('#905a48',u-10,v-10,21,21)
      shelves(u-41,h-105,82,86)
    }
    desk(m+43,ground)
    torch(42,h-146)
    torch(w-42,h-146)
  }
  // Timber braces are confined to timber ceilings. Stone vaults carry
  // their loads through the shoulders and jambs below.
  if(['kitchen','foundry','archive','library'].includes(kind)){
    beam(0,4,w)
    for(const d of [-1,1]){
      const x=d===1?10:w-15
      line(dark,x,92,x+84*d,6,10)
      line('#654038',x,92,x+84*d,6,5)
    }
  }
  if(['kitchen','foundry','shrine'].includes(kind))doorway(room.entrance,false)
  if(['kitchen','archive','cistern'].includes(kind))doorway(room.exit,true)
  b('#0b0a2133',0,0,w,h)
  c.restore()
  // Key the lining to the cutaway, one voussoir at a time. Avoid a
  // continuous bright trim at the sill: it isn't a playable surface.
  for(let x=0;x<w;x++){
    const v=ceiling(x),end=sill(x)
    b(dark,x,v-9,1,13)
    b(x%13?p[2]:ink,x,v-8,1,7)
    b(p[3],x,v-7)
    b('#100e2099',x,end-5,1,8)
    if(x&&sill(x-1)!==end){
      const lower=Math.max(sill(x-1),end)
      post(x,Math.min(sill(x-1),end),lower-Math.min(sill(x-1),end)+4)
    }
    if(x&&Math.abs(ceiling(x-1)-v)>12){
      const u=ceiling(x-1)
      post(x,Math.min(u,v)-7,Math.abs(u-v)+16,6)
    }
  }
  for(const x of [6,w-6]){
    const v=ceiling(x)
    post(x,v-5,sill(x)-v+9,8)
  }
  c.restore()
  // Sample the same outline used for the wall. Both chains of a carriage
  // can meet a curved or stepped roof at different heights.
  for(let i=room.first;i<=room.last;i++)mount(c,platforms[i],room,p,ceiling,sill)
}
const slates={
  clay:['#251929','#512536','#70303a','#904330','#bc6747'],
  copper:['#13182c','#1c3240','#245055','#336565','#67a08a'],
  glass:['#112538','#143747','#246356','#368977','#86b48c']
}
function rooftop(c,a){
  const {l,r,ridge,top,rise,roof}=a
  const p=slates[roof],b=(...args)=>box(c,...args),rand=seed(129+a.first)
  // Stagger the courses, keeping both slopes darker than the playable caps.
  c.save()
  c.translate(ridge,top-rise)
  const glass=roof==='glass'
  const step=glass?22:9
  const pitch=t=>glass?Math.sqrt(t*(2-t)):t
  for(let y=0;y<rise;y+=step){
    const t=pitch(y/rise),x=Math.round((l-ridge)*t),end=Math.round((r-ridge)*t)
    const n=Math.min(rise-y,step)
    b(p[0],x,y,end-x,n)
    for(let i=x;i<end;){
      const size=Math.min(end-i,glass?26:11+rand(8))
      if(size>4&&n>3){
        if(glass){
          c.clearRect(i+1,y+1,size-2,n-2)
          b('#236d7e88',i+1,y+1,size-2,n-2)
        }else{
          b(p[1+rand(2)],i+1,y,size-1,n-1)
          b(p[1],i+3,y+n-2,size-4,2)
          b(p[3],i+2,y+n-3,size-3)
          b(p[3],i+1,y+1,2,n-3)
          if(rand(4)===0)b(p[4],i+2,y+n-4,3)
        }
        if(glass)b('#6ecbcd99',i+2,y+2,2,n-3)
      }
      i+=size
    }
  }
  for(const end of [l-ridge,r-ridge]){
    for(let i=0;i<rise;i++){
      const n=Math.round(end*pitch(i/rise))
      const u=Math.round(end*pitch(Math.floor(i/step)*step/rise))
      const x=Math.min(u,n)
      b(p[2],x-1,i,Math.abs(n-u)+3)
      b(p[0],n-4,i,9)
      b(p[3],n-2,i,5)
      b(p[4],n-2,i,2)
      if(i%11===0)b(p[1],n-3,i,7)
    }
  }
  b(p[0],-6,-6,13,rise+6)
  b(p[3],-4,-6,8,rise+6)
  b(p[4],-3,-5,2,rise)
  b(brass,-1,-27,3,23)
  b(gold,-6,-19,13,2)
  b(wax,-1,-28,3,4)
  // Recessed dormers face the player, below the traversable ridge.
  if(!glass&&rise>96){
    for(let x=l+48;x<r-35;x+=76+rand(17)){
      const clearance=top-Math.max(roofY(a,x-21),roofY(a,x+21))
      if(clearance<76||Math.abs(x-ridge)<26)continue
      const u=x-ridge,v=rise-16-rand(Math.min(37,clearance-74))
      b(dark,u-20,v-43,41,43)
      b(p[2],u-17,v-42,35,39)
      for(let j=-22;j<=22;j++){
        const dy=Math.abs(j)
        b(dark,u+j,v-66+dy,1,29-dy)
        b(p[3],u+j,v-64+dy,1,24-dy)
        b(p[4],u+j,v-65+dy,1,3)
        if(dy<=10){
          const d=Math.floor(11-Math.sqrt(121-j*j))
          b(ink,u+j,v-44+d,1,39-d)
          if(dy<=7)b(dy%4?'#b46a4b':ink,u+j,v-39+d,1,30-d)
        }
      }
      b('#fbb86b',u-6,v-33,2,22)
      b(ink,u-9,v-24,20,3)
      b(p[4],u-20,v-3,41,2)
      b(dark,u-22,v,45,4)
    }
  }
  c.restore()
}
function mount(c,s,a,p,ceiling,sill){
  const mid=Math.round(s.x+s.w/2),y=s.y+6
  const b=(...args)=>box(c,...args)
  const half=Math.floor(s.w*.42)+s.travel
  if(s.travel){
    for(const k of [y,y+5]){
      b(dark,mid-half,k,half*2,4)
      b(brass,mid-half,k,half*2)
    }
    for(let x=mid-half;x<mid+half;x+=6)b(brass,x,y+1,2,6)
  }
  if(s.type==='table'||s.type==='cupboard'){
    const feet=s.y+s.depth
    if(feet<a.floor){
      b(ink,s.x+3,feet,s.w-6,a.floor-feet)
      for(let x=s.x+5;x<s.x+s.w-8;x+=10)b('#633238',x,feet+1,8,a.floor-feet-1)
      b('#93523d',s.x+1,feet,s.w-2,3)
    }
    return
  }
  if(s===a.entrance)return
  if(s.type==='tower'||s.type==='buttress'){
    const start=s.y+s.depth-12
    const foot=s.hull.at(-1),u=s.x+Math.round((foot.left+foot.right)/2)
    const end=a.top+sill(u-a.l)
    if(start<end){
      b(dark,u-13,start,26,end-start)
      for(let v=start;v<end;v+=13){
        const n=Math.min(12,end-v)
        b(p[2],u-12,v,24,n)
        b(p[3],u-10,v,6,n)
        b(p[4],u-9,v,2,n)
      }
      for(const v of [start,end-7]){
        b(dark,u-18,v,36,7)
        b(p[4],u-17,v+1,34,2)
      }
    }
    return
  }
  const suspended=['bells','garden','loggia','stars','chapel'].includes(a.kind)&&!s.join
  if(s.travel||s.type==='crack'||s.type==='spring'||s.type==='pier'||suspended){
    for(const side of [-1,1]){
      const u=mid+side*(half-4)
      const anchor=a.top+ceiling(u-a.l)
      b(dark,u-1,anchor,4,y-anchor+5)
      for(let v=anchor+5;v<y;v+=5)b(brass,u,v,2,3)
      b(dark,u-5,anchor-3,12,8)
      b(p[4],u-4,anchor-2,10,3)
      b(brass,u-1,anchor+1,4,2)
    }
    if(!s.travel&&s.type!=='crack')b('#422836',mid-half,y+2,2*half,5)
  }else if(s.type==='shelf'||s.type==='ice'){
    // Wall brackets sit behind the playable edge, never across a jump.
    for(const d of [-1,1]){
      const x=mid+d*(half-3)
      b(ink,x-3,y,7,26)
      b('#804636',x-2,y+2,3,22)
      b(gold,x-1,y+20,2,2)
      for(let j=0;j<13;j++)b(brass,x-d*j,y+18-j,2,2)
    }
  }
}

export function rooms(c,top,bottom,palette){
  for(const room of wings){
    const p=palette(room.floor)
    if(room.floor+89>=top&&room.top-15<=bottom){
      chamber(c,room,p)
    }
    if(room.roof&&room.top>=top&&room.top-room.rise-32<=bottom)rooftop(c,room)
  }
}
