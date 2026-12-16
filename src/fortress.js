import {H,W,START,summit,terrain,forks,leftAt} from './climb.js'
import {seed,box} from './stone.js'

// The recessed side of each building. Coordinates here are elevations above
// the gate. Only the projecting, brightly edged courses in stone.js are solid.
const top=START-summit.y+60
const c=document.createElement('canvas').getContext('2d')
c.canvas.width=W
c.canvas.height=top+H-START
const rand=seed(4802)
const b=(color,x,h,w=1,d=1)=>box(c,color,x,top-h,w,d)
const shadow='#201c39', iron='#39304d', brass='#c58152', gold='#ffda84'
const moss=['#17373f','#286050','#569044','#a6c64e']
const red=['#4f2440','#98314a','#e05438','#ffaf47']
const blue=['#293663','#3e639d','#62abcf','#c4faff']
const leaves=h=>h>=2458?blue:h>=974?red:moss
const ash=['#26213f','#352e4d','#473d5d','#63536d','#907687']
const ice=['#1b2449','#2b3562','#39497e','#54669a','#87a6ce']
const rock=h=>h>=2458?ice:ash

function growth(x,h,length){
  const v=leaves(h)
  for(let i=0;i<length;i++){
    const u=x+(v===blue?0:Math.round(Math.sin(i*.32+x)*2))
    b(v[0],u-1,h-i,2)
    if(v===blue){
      b(v[2],u,h-i,i<length*.6?2:1)
      if(i<length*.65)b(v[3],u,h-i)
    }else if(!rand(3)){
      const dx=rand(2)?1:-2
      b(v[1],u+dx,h-i,3,3)
      b(v[1+rand(2)],u+dx,h-i,2,2)
      b(v[3],u+dx,h-i)
    }
  }
}

function trim(x,h,w){
  const p=rock(h)
  b(shadow,x-2,h,w+4,7)
  b(p[3],x-1,h-1,w+2,2)
  b(p[4],x,h-1,w-2)
  b(p[2],x,h-4,w,2)
  for(let j=2;j<w-2;j+=5)b(p[0],x+j,h-4,2,2)
}

function column(cx,base,h,w){
  const x=cx-Math.floor(w/2),p=rock(h)
  b(shadow,x,h,w,h-base)
  for(let y=h;y>base;y-=9){
    const d=Math.min(8,y-base)
    b(p[rand(2)+1],x+1,y,w-2,d)
    b(p[3],x+1,y,2,d)
    b(p[0],x+w-4,y,3,d)
    b(p[2],x+3,y,w-4)
    if(w>12){
      b(p[0],x+5,y,3,d)
      b(p[3],x+8,y,1,d)
      b(p[3],x+9+rand(w-11),y-rand(d),2)
    }
  }
  // Recessed diamond carvings break up the tallest shafts.
  if(w>=15 && h-base>170){
    for(let y=h-48;y>base+38;y-=112){
      for(let i=-5;i<=5;i++){
        const d=10-Math.abs(i)*2
        b(p[3],cx+i,y+d,1,d*2+3)
        b(shadow,cx+i,y+d-1,1,d*2+1)
        if(d>2)b(p[2],cx+i,y+d-3,1,d*2-5)
        if(d>5)b(p[4],cx+i,y+d-6,1,d*2-11)
      }
    }
  }
  trim(x,h,w)
  trim(x,base+7,w)
  if(h-base>90)trim(x,Math.round((h+base)/2),w)
}

// A stepped stone rib between offset piers, with radial mortar joints.
function rib(x,h,u,k,thickness){
  const dir=Math.sign(u-x),run=Math.abs(u-x),p=rock(h)
  for(let i=0;i<=run;i++){
    const t=i/run
    // Fill the vertical step at the springing, even on a steep rib.
    const prev=Math.max(0,i-1)/run
    const y=h+Math.round((k-h)*(1-Math.sqrt(1-prev*prev)))
    const end=h+Math.round((k-h)*(1-Math.sqrt(1-t*t)))
    const d=thickness+Math.floor(t**6*9)+y-end
    const width=1+Math.round(t**4*thickness*.55)
    const a=x+i*dir-(dir===1?width-1:0)
    b(shadow,a,y,width,d)
    if(i%9!==0){
      b(p[1+Math.floor(i/9)%2],a,y-1,width,d-4)
      b(p[3],a,y-1)
      b(p[3],a,y-d+4)
      if(i%9===1)b(p[3],a,y-2,1,d-5)
    }
  }
}

function lamp(x,h,chain){
  const cold=h>=2458
  b(shadow,x-1,h,3,chain)
  for(let i=1;i<chain;i+=4)b(brass,x,h-i,1,2)
  h-=chain
  b(shadow,x-3,h,7,11)
  b(shadow,x-5,h-2,11,2)
  b(brass,x-4,h-2,9)
  b(cold?'#3676cc':'#e76532',x-2,h-4,5,6)
  b(cold?'#95f9ff':gold,x-1,h-4,3,5)
  b('#fffacd',x,h-5,1,3)
  b(brass,x-2,h-11,5)
  b(shadow,x-1,h-12,3,2)
}

function standard(x,h,len){
  const v=leaves(h)
  b(shadow,x-10,h+1,21,4)
  b(brass,x-9,h,19)
  for(let i=-7;i<=7;i++){
    const d=len-Math.abs(i)
    b(shadow,x+i,h-2,1,d)
    b(v[1],x+i,h-2,1,d-2)
    if((i+7)%5<2)b(v[0],x+i,h-3,1,d-4)
    if(Math.abs(i)===6)b(brass,x+i,h-2,1,d-3)
    b(gold,x+i,h-d+2)
    if(Math.abs(i)<5){
      b(gold,x+i,h-11+Math.abs(i))
      b(gold,x+i,h-19-Math.abs(i))
    }
  }
}

function rose(cx,h,r){
  const v=leaves(h),p=rock(h)
  for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++){
    const d=Math.hypot(x,y)
    if(d>r)continue
    const a=Math.atan2(y,x),petal=Math.cos(8*a)
    const col=d>=r-1?shadow:d>=r-4?p[petal<-.7?1:y>0?4:3]:
      d>=r-6?shadow:d<2?gold:d<4?brass:petal<-.58?shadow:
      d<r*.49?v[3]:d<r*.66+petal*2?v[2]:v[0]
    b(col,cx+x,h+y)
  }
}

// Each bay is open to the landscape. The top course is tucked into the
// underside of the playable floor, with a keystone over the opening.
function arcade(base,h,xs,w=12,ornament='lamp'){
  for(const x of xs)column(x,base,h,w)
  for(let i=1;i<xs.length;i++){
    const l=xs[i-1],r=xs[i],mid=Math.floor((l+r)/2)
    const rise=Math.min(Math.floor((r-l)*.47),Math.floor((h-base)*.46))
    for(const x of [l,r]){
      rib(mid,h,x,h-rise,12)
      trim(x-Math.floor(w/2),h-rise+2,w)
      growth(x+(x===l?6:-6),h-2,9+rand(22))
    }
    trim(mid-4,h,8)
    if(ornament==='rose'){
      const size=Math.min(21,Math.floor((r-l)*.23))
      rose(mid,h-size-7,size)
      for(const x of [l,r])rib(mid,h-size*2+2,x,h-rise-16,6)
    }else if(ornament==='lamp')lamp(mid,h-8,8+rand(14))
    else if(ornament==='cloth')standard(mid,h-8,34+rand(10))
  }
}

// A thicker stairwell with recessed lancets between the open galleries.
function turret(cx,base,h,w){
  const x=cx-Math.floor(w/2),p=rock(h)
  const cold=h>=2458
  b(shadow,x,h,w,h-base)
  for(let y=h;y>base;y-=9){
    for(let i=1;i<w-1;){
      const size=Math.min(w-1-i,10+rand(10))
      b(p[1+rand(2)],x+i,y,size-1,Math.min(8,y-base))
      b(p[3],x+i,y,size-1)
      if(size>4)b(p[0],x+i+rand(size-3),y-3,2)
      i+=size
    }
  }
  for(const u of [x+1,x+w-5]){
    b(p[0],u,h,4,h-base)
    for(let y=h;y>base;y-=13)b(p[3],u,y,2,Math.min(11,y-base))
  }
  for(let y=h;y-base>=58;y-=78){
    trim(x,y,w)
    for(const mid of w>=38?[cx-7,cx+7]:[cx]){
      for(let j=-5;j<=5;j++){
        const a=Math.abs(j)
        b(shadow,mid+j,y-15-a*2,1,39-a*2)
        b(p[a%2?3:4],mid+j,y-16-a*2,1,3)
        if(a<3)b(cold?'#3475ad':'#aa4940',mid+j,y-24-a,1,27-a)
        if(a<2)b(cold?'#8bf7ff':'#ffb35a',mid+j,y-26-a,1,22-a)
      }
      b(shadow,mid-4,y-36,9,2)
      b(p[4],mid-6,y-54,13,2)
    }
    growth(x+rand(w),y-2,14+rand(21))
  }
  trim(x,base+8,w)
}

function chain(x,h,u,k,sag){
  const n=Math.max(Math.abs(x-u),Math.abs(h-k))
  for(let i=0;i<=n;i++){
    const t=i/n,a=Math.round(x+(u-x)*t),y=Math.round(h+(k-h)*t-4*t*(1-t)*sag)
    b(shadow,a-1,y,3,3)
  }
  for(let i=0;i<=n;i++){
    const t=i/n,a=Math.round(x+(u-x)*t),y=Math.round(h+(k-h)*t-4*t*(1-t)*sag)
    b(i%5===0?brass:i%5===1?'#967480':iron,a,y-1)
  }
}

// Drapes of ivy give way to clusters of icicles on the upper masonry.
function fringe(x,h,width,length){
  const v=leaves(h)
  for(let j=0;j<width;j+=2){
    const d=Math.round((.25+.75*Math.sin(j/width*Math.PI))*(length/3+rand(length)))
    growth(x+j,h,d)
    if(v===blue)continue
    for(let i=0;i<d*.45;i+=2){
      b(v[0],x+j-1,h-i,4,4)
      b(v[1],x+j-1,h-i,4,2)
      b(v[2],x+j-1,h-i,2,2)
      if(!rand(3))b(v[3],x+j,h-i)
    }
  }
}

// Projecting brackets climb out of the main piers. Keep the chain and
// sockets behind fragile steps so the gap stays visible when they fall.
const byId=new Map(terrain.map(s=>[s.id,s]))
function bracket(id,anchor,drop=58){
  const s=byId.get(id),h=START-s.y-6,x=s.x+Math.floor(s.w/2)
  rib(x,h,anchor,h-drop,10)
  trim(x-5,h,10)
  growth(x+Math.sign(x-anchor)*3,h-1,10+rand(22))
}
function sling(id,x,h){
  const s=byId.get(id),y=START-s.y-6
  for(const u of [s.x+4,s.x+s.w-5])chain(x,h,u,y,5)
}

// Stepped springers spread a pier onto the narrower shaft or arch
// beneath it. Each course overlaps the next, including offset joints.
function springer(cx,h,width,foot,bottom,neck){
  const count=Math.ceil((h-bottom)/5),p=rock(h)
  for(let i=0;i<count;i++){
    const t=i/(count-1)
    const w=Math.round(width+(neck-width)*t)
    const x=Math.round(cx+(foot-cx)*t-w/2),y=h-i*5
    b(shadow,x,y,w,6)
    b(p[2],x+1,y-1,w-2,4)
    b(p[4],x+1,y-1,w-2)
    b(p[3],x+1,y-2,2,3)
    b(p[0],x+w-4,y-2,3,3)
    for(let j=6+i%2*4;j<w-3;j+=10)b(shadow,x+j,y-1,1,4)
  }
}

// Gatehouse, cloister and the two stair towers.
arcade(-105,82,[318,394],24,'rose')
turret(491,-105,131,33)
turret(585,-105,130,44)
arcade(78,272,[318,394],18,'rose')
standard(318,177,49)
lamp(394,174,23)
turret(246,29,138,26)
turret(132,-8,191,28)
bracket(3,582,52)
bracket(5,582,73)
bracket(85,250,69)
sling(86,318,284)
arcade(300,420,[345,394],16,'cloth')
sling(9,235,511)
rib(177,428,123,378,13)
column(123,185,428,18)
standard(119,313,39)
rib(119,427,52,365,13)
rib(52,365,117,302,12)
turret(52,384,457,24)
springer(52,389,28,55,359,13)
springer(39,454,38,51,431,21)
bracket(12,48,74)

// Lower aqueduct and belfry.
turret(235,483,642,32)
rib(235,465,119,395,15)
springer(235,486,36,235,459,14)
rib(230,642,119,528,13)
column(119,421,536,12)
arcade(642,715,[225,280,333],10)
rib(293,723,333,693,11)
springer(333,649,17,345,622,16)
rib(276,637,345,575,13)
springer(280,649,16,280,632,13)
column(345,418,653,16)
springer(345,445,20,345,422,24)
bracket(15,345,70)
turret(394,434,646,27)
springer(394,442,30,394,416,16)
bracket(18,413,58)
column(583,184,850,23)
standard(583,509,44)
rib(575,842,416,716,15)
turret(583,747,903,40)
springer(583,751,44,583,720,22)
bracket(87,233,90)
column(55,869,896,17)
rib(55,852,128,794,14)
springer(55,880,24,55,847,13)
column(128,596,952,17)
rib(128,714,18,602,13)
column(124,524,603,14)
bracket(89,52,62)
bracket(90,128,55)
// The eastern pier of the belfry bears on the tower beside the vault.
rib(378,752,412,698,14)
springer(378,737,19,378,701,22)
arcade(771,1018,[324,378],16,'rose')
column(378,732,782,16)
springer(324,787,22,324,769,19)
standard(378,895,38)
bracket(22,327,68)
sling(23,128,1122)

// Falcon court: a covered walk with an open upper gallery and a narrow
// stair spiralling around the west watchtower.
turret(128,946,1090,37)
bracket(25,126,79)
column(128,1155,1232,18)
bracket(26,128,48)
column(53,1217,1390,16)
springer(53,1229,19,53,1198,12)
rib(256,1009,324,951,15)
springer(256,1027,23,256,1004,14)
arcade(1017,1329,[256,317],17,'cloth')
rib(256,1265,129,1148,15)
turret(317,1023,1151,31)
arcade(1330,1401,[249,292,337],10)
rib(336,1400,415,1352,11)
bracket(28,530,93)
rib(530,896,579,836,14)
springer(530,914,24,530,891,14)
arcade(903,1328,[530,579],17,'rose')
turret(530,1178,1348,37)
springer(530,1182,40,530,1152,16)
// Two bays support the rebound tower, leaving the passage open.
arcade(1460,1536,[319,364],12,'')
bracket(93,78,56)
sling(91,74,1422)
turret(78,1418,1572,31)
sling(95,249,1662)
column(249,1452,1670,19)
rib(243,1662,76,1510,14)
lamp(249,1560,26)
rib(431,1683,359,1588,14)
bracket(35,324,84)
bracket(36,76,72)
turret(76,1590,1818,37)
springer(76,1596,41,78,1565,26)
rib(76,1799,246,1625,16)

// Wind galleries.
bracket(38,76,114)
rib(359,1732,321,1676,15)
springer(359,1758,20,359,1727,12)
arcade(1750,1992,[319,359],16,'cloth')
column(319,1715,1756,17)
turret(319,1852,1996,30)
springer(319,1855,34,319,1830,16)
rib(316,1953,76,1743,15)
bracket(40,355,90)
rib(603,1411,527,1355,13)
column(603,1430,2073,20)
springer(603,1434,24,603,1406,14)
standard(603,1771,60)
bracket(43,598,61)
arcade(2251,2332,[355,438],11,'rose')
bracket(44,600,101)
springer(438,2262,17,438,2240,20)
column(355,1987,2254,15)
rib(96,1896,76,1833,15)
springer(96,1923,34,96,1891,13)
turret(96,1918,2108,31)
bracket(97,97,64)
sling(99,95,2216)
arcade(2103,2226,[87,106],11,'')
bracket(101,96,55)
rib(277,2285,319,2224,13)
column(277,2275,2320,13)
column(319,1985,2236,16)
standard(319,2136,46)
column(188,2277,2385,13)
bracket(47,276,66)
rib(188,2291,96,2186,12)
turret(95,2221,2385,36)

// The frozen gate leads up to the divided ice chapel.
sling(50,329,2750)
sling(51,348,2730)
// The inner pier stands on a cantilever from the frozen gate.
rib(346,2722,449,2614,15)
turret(417,2344,2574,32)
bracket(55,454,76)
rib(572,2179,601,2121,13)
column(572,2196,2783,19)
springer(572,2202,23,572,2174,12)
standard(572,2510,51)
rib(571,2739,448,2619,15)
bracket(56,568,81)
turret(373,2811,2882,34)
springer(373,2818,38,373,2786,14)
rib(372,2791,442,2690,13)
rib(372,2791,346,2717,11)
rib(249,2982,145,2888,15)
springer(249,2999,35,247,2977,15)
rib(249,2982,372,2901,15)
column(87,2443,3054,16)
rib(145,2693,87,2555,15)
arcade(2710,3060,[87,145],14,'rose')
rib(114,3065,87,3040,12)
springer(145,2723,20,145,2688,13)
standard(87,2841,55)
turret(145,2750,2980,34)
springer(145,2755,38,145,2726,14)
rib(34,3104,114,3056,15)
springer(33,3117,33,39,3097,15)
arcade(3066,3156,[114,154,190],10)
bracket(62,185,69)
bracket(63,376,68)
bracket(102,570,102)
turret(573,2762,3027,36)
sling(104,435,3310)
column(376,2952,3211,16)
rib(434,3326,376,3201,14)
bracket(65,577,85)
turret(577,3087,3376,32)
springer(577,3093,36,576,3060,20)
springer(602,3389,38,584,3357,17)
springer(591,3419,21,582,3366,19)
bracket(67,597,90)
bracket(68,527,72)
sling(69,253,3673)
arcade(3238,3612,[249,269],12,'')
standard(249,3407,49)
rib(247,3490,435,3314,14)
turret(255,3476,3630,36)
springer(255,3492,38,258,3454,34)

// The last crossing hangs from the broken ribs of the crown spire.
column(44,3122,3789,18)
springer(44,3131,22,36,3099,15)
rib(49,3690,248,3540,16)
turret(44,3440,3636,32)
springer(44,3446,36,44,3418,18)
column(527,3530,3850,17)
rib(527,3516,597,3439,14)
springer(527,3536,21,527,3511,13)
rib(527,3690,625,3540,14)
sling(71,49,3792)
sling(73,228,3886)
column(227,3675,3887,15)
sling(106,334,3945)
sling(107,524,3832)
bracket(109,525,53)
column(334,3862,3949,19)
springer(334,3867,23,334,3843,12)
rib(334,3848,226,3722,12)
chain(334,3947,528,3831,38)
sling(76,480,4149)
sling(77,480,4149)
rib(579,3592,625,3549,12)
column(579,3607,4080,15)
springer(579,3610,19,579,3587,12)
rib(579,4080,525,3960,13)
column(525,3832,3976,15)
rib(478,4151,578,4050,14)
springer(478,4160,16,478,4146,12)
bracket(80,477,72)
sling(81,193,4307)
bracket(82,124,80)
rib(116,3852,49,3758,14)
arcade(3866,4334,[66,116],18,'rose')
column(49,3770,3874,22)
springer(66,3875,22,49,3844,21)
springer(116,3871,22,116,3847,13)
turret(116,4130,4256,34)
springer(116,4135,38,116,4102,18)
rib(116,4094,333,3919,13)

for(const [x,h] of [[122,191],[266,136],[303,265],[482,123],[570,126],[117,518],
  [52,362],[219,566],[380,416],[572,732],[120,841],[364,1015],[250,1320],[516,1225],
  [65,1442],[241,1587],[592,1754],[99,1940],[351,1992],[176,2280],[412,2495],
  [81,2681],[359,2800],[559,2830],[234,3479],[517,3737],[41,3555],[104,4128]]){
  fringe(x,h,10+rand(10),22+rand(24))
}

// Each ferry hangs from a trolley. The rail is fixed between two
// piers, while the sling shares the platform's simulation clock.
const lifts=[
  [7,396,583,413],[20,378,530,1013],[31,364,603,1580],
  [41,355,603,2137],[49,87,417,2565]
].map(([id,left,right,h])=>{
  const w=right-left
  b(shadow,left,h,w,6)
  b(iron,left,h-1,w,2)
  for(let x=left;x<right;x+=10)b(brass,x,h-1,2)
  for(const x of [left,right])trim(x-4,h+1,8)
  return {s:byId.get(id),y:START-h+3}
})

function drawLift(ctx,s,y,time){
  const x=Math.round(leftAt(s,time))+Math.floor(s.w/2)
  for(const side of [-1,1]){
    for(let i=0;i<s.y-y;i++){
      const dx=x+side*(4+Math.round(i*(s.w/2-9)/(s.y-y)))
      box(ctx,shadow,dx-1,y+i,3)
      box(ctx,i%4===0?brass:iron,dx,y+i)
    }
    box(ctx,shadow,x+side*5-3,y-3,7,7)
    box(ctx,brass,x+side*5-2,y-2,5,5)
    box(ctx,iron,x+side*5-1,y-1,3,3)
  }
}

// Recess the masonry without tinting the windows of open sky. Apply once
// to the cached art, before adding the interactive foreground.
c.save()
c.globalCompositeOperation='source-atop'
c.fillStyle='#0b102b85'
c.fillRect(0,0,c.canvas.width,c.canvas.height)
c.restore()

// A pair of lit braziers marks each choice of route.
function brazier(ctx,x,y,t,cold){
  const flame=cold?['#274dab','#48d4fa','#efffff']:['#bc383d','#ff9035','#fff497']
  box(ctx,shadow,x-2,y-13,5,13)
  box(ctx,brass,x-1,y-12,2,12)
  box(ctx,shadow,x-5,y-16,11,4)
  box(ctx,gold,x-4,y-15,9)
  box(ctx,brass,x-3,y-13,7)
  const phase=x+t*12
  for(let i=-3;i<=3;i++){
    const n=7-2*Math.abs(i)+Math.round(1.6*Math.sin(phase+i*2))
    for(let j=0;j<n;j++){
      const drift=Math.round(j*.23*Math.sin(phase*.5-j*.4))
      box(ctx,flame[j>=n-2?0:j>2?1:2],x+i+drift,y-17-j)
    }
  }
  for(let i=0;i<3;i++){
    const a=(t*1.6+i/3)%1
    box(ctx,flame[i],x+4*Math.sin(phase*.3+3*i),y-21-a*11)
  }
}

export function drawFortress(ctx,cam,time){
  const y=Math.round(cam)-4
  ctx.drawImage(c.canvas,0,top-START+y,W,H+8,0,y,W,H+8)
  for(const lift of lifts){
    if(lift.y<cam+H+4&&lift.s.y>=cam)drawLift(ctx,lift.s,lift.y,time)
  }
  for(const {from:s} of forks){
    if(s.y<cam||s.y>cam+H+34)continue
    for(const x of [s.x+7,s.x+s.w-8])brazier(ctx,x,s.y,time,START-s.y>=2458)
  }
}
