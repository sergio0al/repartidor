import {START,W} from './climb.js'
import {box,seed} from './stone.js'
import {ashlar,shaft} from './stonework.js'

// The section is drawn in elevation, from the gate (0) up to the crown.
// Each opening is bounded by the two jambs, the sill and the crown of the
// arch. Adjacent spans share the masonry between them, never a free brace.
const courts=[
  //     west, east,  sill, vault, arches, lighting
  [-65,162, 0,236,1,'sky'],
  [279,545,-104,17,3,'shade'],
  [22,523,239,440,1,'sky'],
  [80,486,467,573,4,'hall'],
  [514,702,467,757,1,'sky'],
  [432,501,596,739,1,'slit'],
  [14,129,770,1084,1,'sky'],
  [201,588,778,887,4,'hall'],
  [42,552,1152,1431,1,'sky'],
  [32,173,1457,1760,1,'sky'],
  [173,254,1457,1760,1,'slit'],
  [12,232,1778,1861,2,'hall'],
  [1,92,2153,2429,1,'slit'],
  [92,416,2153,2429,1,'sky'],
  [416,640,2153,2429,1,'sky'],
  [601,727,2460,2803,1,'sky'],
  [13,482,2892,3089,4,'frost'],
  [514,626,2861,3110,1,'slit'],
  [489,707,3140,3411,1,'sky'],
  [-45,312,3436,3768,1,'sky'],
  [346,609,3410,3770,2,'shade'],
  [608,727,3830,4117,1,'sky'],
  [24,617,4128,4462,2,'sky'],
  [497,636,4515,4884,1,'slit'],
  // Two open bays in the covered passage between cistern and archive.
  [11,134,4939,5048,1,'shade'],
  [134,257,4939,5048,1,'sky'],
  [257,380,4939,5048,1,'shade'],
  [380,503,4939,5048,1,'sky'],
  [503,626,4939,5048,1,'shade'],
  [606,739,5060,5354,1,'sky'],
  [151,514,5387,5675,2,'sky'],
  [536,622,5418,5658,1,'slit'],
  [571,712,5723,6030,1,'sky'],
  [0,635,6080,6471,3,'shade'],
  [11,117,6544,6862,1,'slit'],
  [-36,94,6896,7129,1,'sky'],
  [94,576,6896,7129,2,'sky']
]
const ink='#100e20',shade='#1a162c',gilt='#a47454'
export function curtainWall(c,top,bottom,palette){
  const b=(...args)=>box(c,...args)
  const visible=(base,peak)=>START-base>=top&&START-peak<bottom
  // A continuous bond, seeded per row so the seams of cached strips agree.
  function blocks(l,r,y,end){
    const step=10
    for(let j=y+Math.max(0,Math.floor((top-y)/step))*step;j<Math.min(end,bottom);j+=step){
      const p=palette(j),random=seed(j+l*7)
      const h=Math.min(end-j,step)
      for(let x=l;x<r;){
        let w=14+random(16)
        if(r-x-w<9)w=r-x
        ashlar(c,x,j,w,h,p,!random(3))
        x+=w
      }
      b('#13122b52',l,j,r-l,h)
    }
  }
  function course(x,y,w,p){
    b(ink,x,y,w,12)
    b(p[3],x+1,y+1,w-2,3)
    b(p[4],x+2,y+1,w-4)
    b(p[2],x+3,y+5,w-6,5)
    for(let k=5;k<w-7;k+=12){
      b(ink,x+k,y+6,5,4)
      b(p[3],x+k+5,y+6,2,4)
      b(p[4],x+k+5,y+6,3)
      b(p[2],x+k,y+1,1,3)
    }
  }
  function jamb(u,y,end,p){
    b(ink,u-8,y,17,end-y)
    shaft(c,u-6,y,13,end-y,p)
    course(u-12,y,25,p)
    course(u-11,end-12,23,p)
  }
  function arch(left,right,sill,crown,mode){
    const p=palette(crown),mid=Math.round((left+right)/2)
    const width=right-left,r=width/2
    const rise=Math.floor(Math.min(r*1.05,(sill-crown)*.54))
    const spring=crown+rise,slit=mode==='slit'
    const open=mode!=='shade'
    const frost=mode==='frost',random=seed(left+crown)
    const tint=c.createLinearGradient(0,crown,0,sill)
    tint.addColorStop(0,open?'#191328ad':'#0d0e1cef')
    tint.addColorStop(.52,mode==='sky'?'#22203718':open?'#271e3e62':'#1c1a31fa')
    tint.addColorStop(1,open?'#1a142da8':'#0c0c1a')
    for(let i=0;i<width;i++){
      const u=Math.abs((i+.5)/r-1)
      const v=crown+Math.round(rise*(1-Math.sqrt((1-u)*(1+.57*u))))
      const x=left+i
      if(open)c.clearRect(x,v,1,sill-v)
      b(tint,x,v,1,sill-v)
      b(ink,x,v-14,1,16)
      const joint=i%11
      b(p[3],x,v-12,1,2)
      b(joint===0?ink:joint<3?p[3]:p[2],x,v-9,1,7)
      if(joint>1&&joint<8)b(p[4],x,v-9)
      if(joint===2)b(p[4],x,v-8,1,2)
      b(joint?p[3]:ink,x,v-4)
      b(p[4],x,v-2)
      if(slit&&i%13<3)b(ink,x,v,1,sill-v)
      if(frost&&i>8&&i<width-8&&i%5===1&&random(4)){
        const n=3+random(27)
        b('#283453',x-1,v,4,n)
        b('#385588',x,v,2,n+4)
        b('#789abd',x,v,1,n+1)
      }
    }
    jamb(left,spring-5,sill+3,p)
    jamb(right,spring-5,sill+3,p)
    for(let i=-6;i<=6;i++){
      const h=21-Math.abs(i)
      b(ink,mid+i,crown-16,1,h+2)
      b(p[3],mid+i,crown-15,1,h)
    }
    b(p[4],mid-5,crown-15,11)
    for(let i=-4;i<=4;i++){
      const h=5-Math.abs(i)
      b(ink,mid+i,crown-7-h,1,2*h+1)
      if(h>1)b(i<0?p[5]:gilt,mid+i,crown-6-h,1,2*h-1)
      if(h>2)b(p[2],mid+i,crown-5-h,1,2*h-3)
    }
    b(p[5],mid,crown-8,1,3)
    if(mode==='hall'||slit||frost){
      b(shade,left+5,sill-16,width-10,3)
      b(p[4],left+6,sill-16,width-12)
      for(let x=left+8;x<right-6;x+=8){
        b(shade,x,sill-14,3,14)
        b(p[3],x,sill-13,1,11)
        b(p[2],x-1,sill-12,5,3)
        b(p[4],x,sill-12,2)
      }
    }
  }
  function lamp(x,y,n){
    b(ink,x-1,y,3,n)
    for(let k=1;k<n;k+=5){
      b('#91654e',x-1,y+k,3,4)
      b(ink,x,y+k+1,1,2)
      b('#ca9063',x-1,y+k)
    }
    y+=n
    for(let i=-6;i<=6;i++){
      const v=y-4+Math.floor(Math.abs(i)*.67)
      b(ink,x+i,v,1,5)
      b(i<0?'#d3935e':gilt,x+i,v+1,1,2)
    }
    b(ink,x-6,y,13,16)
    b(gilt,x-5,y+1,11,2)
    b('#cc6b38',x-4,y+4,9,9)
    b('#ffce72',x-2,y+5,4,7)
    b('#fff5b4',x-2,y+6,2,4)
    b('#ffc06e',x-5,y+2,7)
    b(gilt,x-5,y+4,1,9)
    b('#663843',x-4,y+11,9)
    b(ink,x,y+4,1,9)
    b(gilt,x-3,y+15,7,2)
    b('#dda36a',x-1,y+17,3,2)
    const g=c.createRadialGradient(x,y+7,0,x,y+7,32)
    g.addColorStop(0,'#ff912a64')
    g.addColorStop(1,'#ff912a00')
    b(g,x-32,y-25,64,64)
  }
  function turret(x,r,base,peak,cap){
    const y=START-peak,end=START-base,p=palette(y)
    if(!visible(base,peak+cap+25))return
    const l=x-r,w=r*2
    blocks(l,l+w,y,end)
    b('#0b0c1d73',x+6,y,r-6,end-y)
    for(const u of [l,l+w-7]){
      b(ink,u,y,8,end-y)
      shaft(c,u+1,y,6,end-y,p)
    }
    for(let j=y+34;j+64<end;j+=104){
      for(let i=-6;i<=6;i++){
        const v=j-8+Math.abs(i)
        b(ink,x+i,v,1,10)
        b(i<0?p[4]:p[3],x+i,v+1,1,2)
        if(Math.abs(i)<3)b('#8b4936',x+i,v+4,1,6)
      }
      b(ink,x-6,j,13,46)
      b(p[3],x-5,j+2,2,40)
      b(p[4],x-4,j+4,1,35)
      b(p[2],x+3,j+2,2,40)
      b('#8b4936',x-3,j+4,6,36)
      b('#e4924e',x-2,j+8,2,31)
      b('#ffce72',x-2,j+9,1,11)
      b(ink,x-5,j+23,10,3)
      b(p[3],x-5,j+23,10)
      b(ink,x-8,j+46,17,5)
      b(p[3],x-8,j+46,17,2)
      b(p[4],x-7,j+46,14)
      for(const d of [-1,1]){
        b(ink,x+5*d-1,j+50,4,5)
        b(p[3],x+5*d,j+51,2,3)
      }
    }
    if(cap){
      for(let j=0;j<cap;j++){
        const d=Math.round((r+6)*(j/cap)**1.35)
        b(ink,x-d-1,y-cap+j,2*d+3)
        b(j%7?p[2]:shade,x-d,y-cap+j,2*d)
        b(p[3],x-d,y-cap+j,2)
      }
      b(gilt,x-1,y-cap-18,3,20)
      b('#d5a666',x-5,y-cap-11,11,2)
    }else{
      for(let i=l-4;i<l+w-4;i+=18)ashlar(c,i,y-14,11,15,p)
    }
    course(l-6,y,w+12,p)
  }
  // The keep is unbroken from its foundations to the upper sanctuary.
  const last=START-7460
  if(bottom>last)blocks(0,W,last,START+410)
  for(const [l,r,low,high,n,mode] of courts){
    if(!visible(low-22,high+20))continue
    const y=START-high,sill=START-low,p=palette(y)
    const stride=(r-l)/n
    for(let j=0;j<n;j++){
      const x=l+Math.round(j*stride),end=l+Math.round((j+1)*stride)
      arch(x+8,end-8,sill,y,mode)
      if(mode==='hall'||mode==='shade'||mode==='frost')lamp(Math.round((x+end)/2),y,Math.min(64,Math.floor((high-low)*.31)))
    }
    course(l-4,sill,r-l+8,p)
  }
  // A stair seen in the back wall joins the landing to the wind gallery.
  if(visible(1773,1884)){
    const p=palette(START-1830)
    for(let i=0;i<18;i++){
      const x=234+i*9,y=START-1786-i*5
      b(ink,x,y,9,13)
      b(p[2],x,y,9,4)
      b(p[3],x,y,9)
      if(i%2===0)b(ink,x,y-22,3,22)
      for(let j=0;j<9;j++)b(ink,x+j,y-22-Math.round(5*j/9),1,4)
    }
    course(396,START-1876,W-396,p)
  }
  // The royal gallery is enclosed. Its paired tapestries reappear on
  // the battlements above the sanctuary.
  if(visible(6070,6495)){
    for(let i=0;i<3;i++){
      const x=106+i*206
      if(i===1){
        arch(x-54,x+54,START-6102,START-6366,'slit')
      }else{
        const rod=START-6370
        for(const d of [-1,1]){
          b(ink,x+d*41-1,START-6454,3,84)
          b('#735044',x+d*41,START-6454,1,84)
          lamp(x+d*63,START-6450,152)
        }
        b(ink,x-47,rod-4,95,5)
        standard(x,6370,196,40)
      }
    }
  }
  if(visible(1141,1510)){
    // The stepped parapet is in front of the arch carrying the bell tower.
    for(const [x,w,level] of [[0,134,1191],[134,132,1220],[266,126,1266],[392,248,1347]]){
      const y=START-level
      blocks(x,x+w,y,START-1152)
      for(let k=x+2;k<x+w-14;k+=23)ashlar(c,k,y-13,14,13,palette(y))
      course(x,y,w,palette(y))
    }
    turret(48,39,1152,1176,0)
    turret(335,31,1220,1320,0)
    turret(564,65,1152,1480,0)
  }
  // Squat tower ends and high side chapels carry the ceilings at setbacks.
  turret(591,46,-120,251,0)
  turret(573,40,248,464,0)
  turret(565,44,2448,2812,0)
  turret(587,42,3380,3615,94)
  turret(582,39,3820,4112,0)
  turret(42,32,5340,5724,0)
  turret(132,27,5350,5603,0)
  turret(580,38,5052,5340,0)
  turret(567,42,7156,7428,0)
  // Crown keep. Two vaulted bridges carry the stepped parapet. The
  // crumbling ledges along the facade are anchored in the solid piers.
  if(visible(7430,8430)){
    const p=palette(START-8100)
    function parapet(l,r,h){
      const y=START-h
      blocks(l,r,y,START-7455)
      course(l,y,r-l,p)
      for(let x=l;x+12<r;x+=22){
        ashlar(c,x,y-12,13,12,p,true)
      }
    }
    parapet(28,219,8294)
    parapet(219,334,8231)
    parapet(334,377,8207)
    parapet(377,598,8004)
    arch(236,301,START-7455,START-8100,'sky')
    arch(371,463,START-7455,START-7929,'sky')
    arch(495,565,START-7455,START-7937,'sky')
    arch(139,167,START-7912,START-8191,'slit')
    turret(99,43,7428,8357,0)
    turret(189,25,7428,8302,0)
    turret(333,32,7428,8204,0)
    turret(479,29,7428,8139,0)
    turret(579,29,7428,8073,0)
    // Long split standards below the royal battlements.
    for(const [x,h,len] of [[99,8314,229],[334,8158,164],[579,8030,135]])standard(x,h,len,16)
  }
  function standard(x,h,len,r){
    const y=START-h
    b(ink,x-r-8,y-3,2*r+17,6)
    b(gilt,x-r-7,y,2*r+15,2)
    const fold=['#55152f','#651832','#80203a','#93283b','#a2313d','#912039','#751934']
    for(let i=-r;i<=r;i++){
      const n=len+Math.abs(i)
      b(ink,x+i,y+2,1,n+3)
      b(Math.abs(i)===r-1?gilt:fold[Math.abs(i)%7],x+i,y+3,1,n)
      if(Math.abs(i)===r-4)b('#da8751',x+i,y+7,1,n-17)
      b(gilt,x+i,y+n-4,1,2)
      if(Math.abs(i)<=10){
        const v=y+42+Math.abs(i)
        b('#c4864c',x+i,v,1,22-Math.abs(i)*2)
      }
      if(r>20){
        const u=Math.abs(i)
        for(const d of [-1,1]){
          b('#d18c56',x+i,y+57+d*(31-u),1,2)
          b('#db9562',x+i,y+len-68+d*u,1,2)
        }
        b('#62233c',x+i,y+115,1,r-u)
      }
    }
    for(const d of [-1,0,1])b('#edba68',x+8*d-2,y+36+Math.abs(d)*5,5,14)
    for(let j=-5;j<=5;j++){
      const size=5-Math.abs(j)
      b('#77233e',x-size,y+52+j,2*size+1)
      if(size>1)b('#ffce76',x-size+2,y+52+j,2*size-3)
    }
  }
}
