import {W,H,START,summit} from './climb.js'
import {box,sprite} from './stone.js'
import {cellInterior} from './dungeon.js'
import {label} from './ui.js'
import {vow} from './prologue.js'

export const finaleDuration=10.4
export const cues=[[1.28,'take'],[2.2,'lift'],[3.62,'coronation'],[6.28,'unlock'],[6.53,'gate'],[7.24,'freedom'],[9.52,'victory']]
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
function fireworks(c,age){
  const colors=['#ffc455','#70faff','#ff7a91','#fffaaf']
  for(const [x,y,delay,k] of [[76,73,0,0],[292,113,.64,1],[190,48,1.42,2],[567,62,2.1,3],[82,142,3,2],[272,55,3.8,0]]){
    const t=(age-delay)%5
    if(t<0||t>1.55)continue
    if(t<.32){
      const u=ease(t,0,.32)
      for(let j=0;j<8;j++)box(c,j<2?'#ffffdd':colors[k],x,y+230*(1-u)+j*3,1,2)
      continue
    }
    const a=t-.32
    c.save()
    c.globalAlpha=1-ease(a,.52,1.23)
    if(a<.26)light(c,x,y,43,'#fff3b694')
    for(let i=0;i<36;i++){
      const angle=i*2.4,r=(26+i%5*6)*(1-Math.exp(-a*3.8))
      const u=x+Math.sin(angle)*r,v=y+Math.cos(angle)*r+29*a*a
      box(c,colors[k],u,v,2,2)
      if((i+Math.floor(a*10))%4===0)star(c,u,v,1,colors[k])
    }
    c.restore()
  }
}

// Zoom the world layer independently of the moon and the aurora. The
// second framing leaves room on the right for the results and buttons.
export function summitView(c,layer,age){
  const pull=ease(age,.04,1.9),out=ease(age,8.94,10.48)
  const scale=1+3.45*pull-.92*out
  const x=Math.round(center+(W/2-center)*pull-140*out)
  const y=Math.round(START+10*pull-17*out)
  const contact=age-3.62
  if(contact>=0){
    const strength=1-ease(contact,.25,1.48)
    if(strength>0){
      const v=y-29*scale
      c.save()
      c.globalAlpha=strength
      light(c,x,v,249,'#ffffcd')
      for(let i=0;i<26;i++){
        const angle=i*2.4+contact*.16
        const reach=145+i%7*27
        c.beginPath()
        c.moveTo(x,v)
        for(const a of [angle-.034,angle+.034])c.lineTo(x+Math.cos(a)*reach,v+Math.sin(a)*reach)
        c.fillStyle='#ffed9d52'
        c.fill()
      }
      for(let i=0;i<65;i++){
        const r=(113+i%13*16)*(1-Math.exp(-contact*2.3))
        star(c,x+Math.sin(i*2.4)*r,v+Math.cos(i*2.4)*r+contact*contact*37,i%3+1,'#ffe294')
      }
      c.restore()
    }
    light(c,x,y-28*scale,146,'#ffcf683e')
  }
  if(age>9.15)fireworks(c,age-9.15)
  c.drawImage(layer,Math.round(x-scale*center),Math.round(y-scale*START),Math.round(W*scale),Math.round(H*scale))
  if(contact>=0&&contact<.5){
    c.globalAlpha=.38*(1-ease(contact,0,.5))
    box(c,'#fff2b0',0,0,W,H)
    c.globalAlpha=1
  }
  if(age>4.15){
    const sparkle=(age-4.15)%2.86
    if(sparkle<.63)star(c,x,y-39*scale,Math.round(9*Math.sin(sparkle*5)),'#fffcc9')
  }
}

const cell=document.createElement('canvas').getContext('2d')
cell.canvas.width=220
cell.canvas.height=124
const metal={x:'#100f22',s:'#393451',l:'#74607b',b:'#7c3930',g:'#ce7330',y:'#ffcb4e',w:'#fff4a8',r:'#d52a33'}
function portcullis(c,t){
  const unlock=ease(t,5.97,6.32)
  const lift=ease(t,6.49,7.36)
  c.save()
  c.translate(0,-Math.round(126*lift))
  for(let x=2;x<220;x+=18){
    box(c,metal.x,x-4,0,9,119)
    box(c,'#211d36',x-3,0,6,117)
    box(c,metal.s,x-3,0,2,116)
    box(c,metal.l,x-3,22,1,17)
    for(const y of [26,88]){
      box(c,metal.x,x-5,y,11,8)
      box(c,metal.s,x-4,y+1,9,5)
      box(c,metal.l,x-4,y+1,7)
    }
  }
  for(const y of [0,53,107]){
    box(c,metal.x,0,y,220,13)
    box(c,'#28233e',0,y+1,220,9)
    box(c,metal.l,0,y+1,220)
    box(c,metal.s,0,y+2,220,2)
    for(let x=2;x<220;x+=18)
      sprite(c,x-2,y+4,['.xxx.','xlssx','xsssx','xssxx','.xxx.'],metal)
  }
  // The key's ruby matches the gem on the crown.
  c.translate(110,60)
  for(const [w,h,color] of [[16,13,'x'],[14,12,'b'],[13,10,'g'],[12,9,'y'],[11,8,'b']]){
    box(c,metal[color],-w,2-h,2*w+1,2*h-3)
    box(c,metal[color],2-w,-h,2*w-3,2*h+1)
  }
  for(const x of [-10,9])for(const y of [-7,6])box(c,metal.w,x,y,2,2)
  sprite(c,-3,-5,['..xxx..','.xxxxx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','..xxx..','.xxxxx.','.xxxxx.','.xxxxx.'],metal)
  const enter=ease(t,5.34,5.94)
  c.translate(Math.round(75*(1-enter)),0)
  c.scale(1,Math.cos(unlock*Math.PI))
  light(c,10,0,25,'#ffe68697')
  sprite(c,0,-6,[
    '...............xxxxxx..',
    '..............xwwwwwyx.',
    '.............xwyyyyyygx',
    '............xwyxxxxxygx',
    'xxxxxxxxxxxxxwyxxrxxydx',
    'xwwwwwwwwwwwwyxwrrrxydx',
    'xyyyyyyyyyyyyyxrgrgxydx',
    'xggggggggggggyxxggxxydx',
    'xyyyxxyyxxxxxgyxxxxygdx',
    'xyyyxxyyx....xgyyyygdx.',
    'xxxxxxggx.....xggggdx..',
    '......xxx......xxxxx...'
  ],metal)
  c.restore()
  if(t>6.26&&t<6.87){
    const u=(t-6.26)/.61
    light(c,110,60,37,'#ffdc6b82')
    for(let i=0;i<14;i++)star(c,110+Math.cos(i*2.4)*u*45,60+Math.sin(i*2.4)*u*37,Math.round(2*(1-u)),'#ffdc77')
  }
}

const villagers=[
  {x:'#18132a',h:'#644053',l:'#997274',b:'#d08056',s:'#ffcb8c',d:'#303253',a:'#40798a',f:'#88bfa7'},
  {x:'#18132a',h:'#894038',l:'#da6542',b:'#8f4844',s:'#db8756',d:'#492957',a:'#7d4580',f:'#e3a79a'},
  {x:'#18132a',h:'#8e5135',l:'#f5aa46',b:'#cf6e44',s:'#ffda96',d:'#752037',a:'#c93935',f:'#ff8a40'}
]
function escape(c,t,i){
  // Each captive clears the same first step the player had to jump.
  const start=[118,82,46][i],go=Math.max(0,t-7.03-i*.22)
  const x=start+123*go*ease(go,0,.15)
  if(x>242)return
  const jump=Math.max(0,Math.min(1,(x-119)/41))
  const y=100-30*jump-23*Math.sin(Math.PI*jump)
  const stride=Math.sin(go*22)
  const ink=villagers[i]
  c.save()
  c.translate(Math.round(x),Math.round(y))
  if(i===2)c.scale(.8,.8)
  const bob=Math.round(-Math.abs(stride)*2+Math.sin(t*4+i)*.5)
  for(const s of [-1,1]){
    const foot=s*Math.round(2+4*stride)
    const toe=-3+Math.round(Math.min(0,s*stride)*4)
    for(let n=0;n<6;n++){
      const u=n/5
      box(c,ink.x,2*s*(1-u)+foot*u-2,(bob-8)*(1-u)+toe*u,5,4)
      box(c,ink.h,2*s*(1-u)+foot*u-1,(bob-8)*(1-u)+toe*u,2,2)
    }
    box(c,ink.x,foot-2,toe,6,3)
    box(c,ink.b,foot-1,toe,4)
  }
  c.translate(0,bob)
  if(i===1)sprite(c,-11,-27,['..xxx..','.xhlhxx','xhlhhhx','xhhxx..','xhx....','xx.....'],ink)
  sprite(c,-7,-29,[
    '......xxxxxx...','....xxllllhhx..','...xhlhhhlhlhx.','..xhlhhhlhhhhlx',
    '..xhhhhhbbhsssx','..xhhbhbssbssxx','...xhsbsssxssx.','...xhhbbssxsssx',
    '....xxbbsssssxx','.....xbbbsssx..','....xxabbbxx...','..xxffffaafx...',
    '..xaaaaaaadax..','..xaddaaafaax..','.xxdddaaaafax..','.xadddaaaafx...',
    '.xadddaaaafx...','.xdddaaaaafx...','xddddaaaafax...','xdaadaaaaafax..',
    'xadaaddaaaaxx..','xxddadddaaxx...','..xxxxxxxx.....'
  ],ink)
  const hand=Math.round(stride*6)
  for(let n=0;n<8;n++){
    box(c,ink.x,-6+hand*n/7,-16+n,5,4)
    box(c,ink.a,-5+hand*n/7,-16+n,2,3)
  }
  box(c,ink.s,-5+hand,-9,3,3)
  if(i===2)for(let k=0;k<16;k++){
    const v=-18+Math.sin(k*.46-t*11)*k*.12
    box(c,ink.d,-3-k,v,1,4)
    box(c,ink.a,-3-k,v,1,3)
    box(c,ink.f,-3-k,v)
  }
  c.restore()
}

export function epilogue(c,t,age){
  if(age<4.8||age>9.96)return
  const inside=ease(age,4.8,5.47)-ease(age,9.28,9.96)
  const dawn=ease(age,6.53,7.53)
  cellInterior(cell,t)
  box(cell,'#14112b68',0,0,220,124)
  for(let i=0;i<3;i++)escape(cell,age,i)
  if(age<7.36)portcullis(cell,age)
  cell.globalAlpha=dawn
  light(cell,206,45,165,'#fff6b8eb')
  for(let i=0;i<44;i++){
    const x=(i*67+age*18)%220,y=105-(i*61+age*12)%95
    box(cell,i%2?'#fff5b4':'#ffaa57',x,y,i%3?1:2)
  }
  cell.globalAlpha=1
  c.save()
  const zoom=ease(age,5.57,7.71)
  const w=Math.round(156+64*zoom),h=Math.round(w*9/16)
  c.globalAlpha=inside
  c.drawImage(cell.canvas,Math.round((220-w)/2),Math.round((124-h)/2),w,h,0,0,W,H)
  c.globalAlpha=inside
  box(c,'#100e25',0,0,W,36)
  box(c,'#100e25',0,H-52,W,52)
  label(c,vow[0],W/2,H-43,'#fff2d6',2)
  // The second half of the elder's prayer arrives as the lock gives way.
  c.globalAlpha=inside*ease(age,6.28,6.72)
  label(c,vow[1],W/2,H-22,'#ffda82',2)
  c.globalAlpha=Math.sin(inside*Math.PI)*.74
  box(c,'#fff1c1',0,0,W,H)
  c.restore()
}
