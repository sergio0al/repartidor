import {lines,guide} from './prologue.js'
import {box,sprite} from './stone.js'
import {meters,DT} from './climb.js'
import {clockText} from './ghost.js'

const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e',
 '2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f101e0101110e',
 '6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
 ':':'00040400040400','-':'0000001f000000','/':'01010204081010','?':'0e110102040004',
 '¿':'0400040810110e','←':'0004081f080400',',':'00000000000408','.':'00000000000404','+':'0004041f040400','→':'0004021f020400'
}
export function label(c,str,x,y,col='#fff6d5',size=1,center=true,shadow=true){
  if(center)x-=Math.floor((str.length*6-1)*size/2)
  function print(ink,shift){
    for(const [i,ch] of [...str].entries()){
      const code=glyphs[ch]||glyphs[{Í:'I',É:'E',Á:'A',Ó:'O',Ú:'U',Ñ:'N'}[ch]]
      if(!code)continue
      const u=x+i*6*size
      for(let j=0;j<7;j++){
        const row=parseInt(code.slice(j*2,j*2+2),16)
        for(let k=0;k<5;k++)if(row&(16>>k))box(c,ink,u+k*size,y+j*size+shift,size,size)
      }
      if(ch==='Ñ'){
        for(const k of [0,1,2,3,4])box(c,ink,u+k*size,y-(k===1||k===4?3:2)*size+shift,size,size)
      }else if(!glyphs[ch])box(c,ink,u+3*size,y-2*size+shift,size,size)
    }
  }
  if(shadow)print('#281b35',size)
  print(col,0)
}
const capitals={
 H:['11100111','11000011','11000011','11000011','11111111','11111111','11000011','11000011','11000011','11100111'],
 O:['00111100','01100110','11000011','11000011','11000011','11000011','11000011','11000011','01100110','00111100'],
 B:['11111100','01100110','01100011','01100110','01111100','01100110','01100011','01100011','01100110','11111100'],
 L:['1110000','1100000','1100000','1100000','1100000','1100000','1100000','1100001','1100011','1111111'],
 W:['111000111','110000011','110000011','110010011','110010011','110111011','110111011','011101110','011101110','011000110'],
 P:['11111100','11111110','11000111','11000111','11111110','11111100','11000000','11000000','11000000','11100000'],
 U:['11100111','11000011','11000011','11000011','11000011','11000011','11000011','11000011','01111110','00111100'],
 S:['00111110','01111111','11000001','11000000','01111100','00111110','00000011','10000011','11111110','01111100'],
 C:['00111111','01100111','11000001','11000000','11000000','11000000','11000000','11000001','01100011','00111110'],
 I:['1111','0110','0110','0110','0110','0110','0110','0110','0110','1111'],
 M:['111000111','011101110','011101110','011111110','011010110','011010110','011000110','011000110','011000110','111000111'],
 A:['00011000','00111000','00111100','00101100','01101100','01000110','01111110','11000110','11000110','11100111'],
 E:['1111111','0110011','0110001','0110100','0111100','0110100','0110001','0110001','0110011','1111111'],
 T:['11111111','11011011','10011001','00011000','00011000','00011000','00011000','00011000','00011000','00111100'],
 R:['11111100','01100110','01100011','01100011','01100110','01111100','01101100','01100110','01100110','11100011'],
 N:['11100111','01100010','01110010','01111010','01011010','01011110','01001110','01000110','01000110','11100010']
}
function logo(word){
  const c=document.createElement('canvas').getContext('2d')
  c.canvas.width=360
  c.canvas.height=52
  const width=ch=>ch===' '?10:(capitals[ch][0].length+1)*3
  const start=Math.round((363-[...word].reduce((v,ch)=>v+width(ch),0))/2)
  function stamp(ink,offset,stroke){
    let x=start
    for(const ch of word){
      capitals[ch]?.forEach((line,j)=>[...line].forEach((bit,i)=>{
        if(bit==='1')box(c,ink,x+3*i-stroke,6+3*j+offset-stroke,3+2*stroke,3+2*stroke)
      }))
      x+=width(ch)
    }
  }
  stamp('#171638',5,3)
  stamp('#281833',0,3)
  stamp('#91402f',3,1)
  stamp('#c57837',1,1)
  const gold=c.createLinearGradient(0,6,0,36)
  for(const [n,col] of [[0,'#fffecb'],[.46,'#fff6b8'],[.49,'#ffde82'],[.9,'#ffae46'],[1,'#ffda80']])gold.addColorStop(n,col)
  stamp(gold,0,0)
  c.globalCompositeOperation='source-atop'
  for(let x=0;x<360;x++){
    let data=c.getImageData(x,0,1,39).data
    for(let j=5;j<37;j++)if(data[j*4+1]>165&&data[j*4-3]<160)box(c,'#ffffef',x,j)
  }
  return c.canvas
}
const title=logo('THE IMPOSSIBLE'),second=logo('CROWN'),pauseTitle=logo('PAUSA')
const royal={x:'#281833',d:'#8e3d29',g:'#ec8536',y:'#ffcf52',w:'#fff5ac',r:'#d22d43'}
const gold={
  '#':'#15132c',d:'#772f38',g:'#d8792b',y:'#ffbf3e',f:'#ffdf77',w:'#ffffde',
  r:'#a70f38',o:'#ff3e36',p:'#ffac71',b:'#305275',t:'#59eeff',a:'#ffea99'
}
const diadem=[
  '...........#...........',
  '..........#w#..........',
  '.........#wfy#.........',
  '.##......#fyg#......##.',
  '#wf#....#fyyyg#....#fg#',
  '#ayf#..#fygdgyg#..#fyg#',
  '.#wyy##fygdrdgyg##fyg#.',
  '.#gfyffygdropdgyyygdd#.',
  '..#gyyggdrowordgggyg#..',
  '..#gybgygdrordgygbgd#..',
  '..#dbtbgfgdrdgfgbtbd#..',
  '..#dgbgdyygdgyydgbgd#..',
  '..#wwffffyyyyyyyffyg#..',
  '..#gggddgggggggddggd#..',
  '...#################...'
]
export function crown(c,x,y,shine=0){
  sprite(c,x-11,y-7,diadem,gold)
  // Run a reflected glint over the facets, leaving the outline intact.
  if(shine<=0||shine>=1)return
  const glint=Math.round(32*shine)-4
  for(let j=0;j<diadem.length;j++){
    const u=glint-Math.floor(j/3)
    if(/[fyga]/.test(diadem[j][u]||''))box(c,gold.w,x+u-11,y+j-7)
  }
}
const icons={
 music:['......####.','...#######.','...####.##.','...##...##.','...##...##.','...##.####.','...########','#####.####.','#####......','.###.......'],
 sound:['...##....#.','..###..#..#','.####...#.#','#####...#.#','#####...#.#','#####...#.#','.####...#.#','..###..#..#','...##....#.'],
 mute:['...##......','..###......','.####.#...#','#####..#.#.','#####...#..','#####..#.#.','.####.#...#','..###......','...##......'],
 pause:['.###...###.','.###...###.','.###...###.','.###...###.','.###...###.','.###...###.','.###...###.','.###...###.','.###...###.'],
 full:['####...####','#.........#','#.........#','...........','...........','...........','#.........#','#.........#','####...####']
}
export function panel(c,x,y,w,h,fill='#1d1934',rim='#ffe29a'){
  const b=(...args)=>box(c,...args)
  b('#1c152e',x+2,y,w-4,h+2)
  b('#1c152e',x,y+2,w,h-2)
  b(rim,x+3,y+1,w-6,h-2)
  b(rim,x+1,y+3,w-2,h-6)
  b(fill,x+3,y+2,w-6,h-4)
  b(fill,x+2,y+3,w-4,h-6)
}
// Keep the menu at its own pixel resolution so smaller lettering isn't
// resampled twice. Its screen area and the pointer targets share a scale.
const pauseScale=matchMedia('(pointer:coarse)').matches ? .68 : .58
const pauseLayer=document.createElement('canvas').getContext('2d')
pauseLayer.canvas.width=480
pauseLayer.canvas.height=270
pauseLayer.canvas.hidden=true
pauseLayer.canvas.setAttribute('aria-hidden','true')
const extent=480/640*pauseScale*100
Object.assign(pauseLayer.canvas.style,{
  position:'absolute',inset:(100-extent)/2+'%',width:extent+'%',height:extent+'%',pointerEvents:'none'
})
document.querySelector('#world').after(pauseLayer.canvas)
export const pauseItems=[
  {id:'resume',text:'Seguir',y:119},
  {id:'reset',text:'Reiniciar',y:154},
  {id:'menu',text:'Menú principal',y:189}
].map(item=>({...item,x:240-99*pauseScale,top:135+(item.y-135)*pauseScale,
  w:198*pauseScale,h:28*pauseScale}))

// The same folded crimson ribbon marks the selection in both menus.
export function ribbon(c,x,y,w,h){
  const b=(...args)=>box(c,...args)
  for(const sign of [-1,1]){
    c.save()
    c.translate(x+w/2,y)
    c.scale(sign,1)
    for(let i=0;i<h-4;i++){
      const length=14+Math.floor(Math.abs((h-4)/2-i)*.54)
      b('#251432',w/2-7,6+i,length+2,2)
      b(i===1||i===h-6?'#ed9c52':'#941536',w/2-7,6+i,length)
      if(i<6)b('#570f31',w/2-7,h-3+i,7-i)
    }
    c.restore()
  }
  panel(c,x,y,w,h,'#b91f39','#ffce6b')
  b('#fa533e',x+3,y+2,w-6,2)
  b('#721131',x+3,y+h-5,w-6,3)
  const inset=h===28?8:14
  for(const u of [x+inset,x+w-inset]){
    for(let d=-3;d<=3;d++)b('#ffcf6a',u-3+Math.abs(d),y+h/2+d,7-2*Math.abs(d))
    b('#fff4b8',u-1,y+h/2-1,3,3)
  }
}
function pauseMenu(screen,selection){
  const c=pauseLayer
  const shade=screen.createRadialGradient(320,180,38,320,180,325)
  shade.addColorStop(0,'#100d2de6')
  shade.addColorStop(1,'#0e10286e')
  box(screen,shade,0,0,640,360)
  c.clearRect(0,0,480,270)
  c.drawImage(pauseTitle,60,61)
  crest(c,240,46)
  for(const {id,text,y} of pauseItems){
    const active=selection===id
    if(active)ribbon(c,141,y,198,28)
    label(c,text.toUpperCase(),240,y+7,active?'#fff5bf':'#e6dff0',2)
  }
}

// Position the lens in the clear centre of the O, including its inner shadow.
// CROWN starts at column 113 in the 360 px logo, with C and R 27 px each.
const eyeX=113+2*27+12,eyeY=23.5
// Laurels grow out from the two rubies as the crown settles.
const sprig=[
  '......xx',
  '....xxwx',
  '..xxwwyx',
  '.xwyyygx',
  'xwyyggx.',
  'xyggdx..',
  'xgddx...',
  'xxxx....'
]
const bud=['..xxx..','.xwryx.','xwrrrdx','xyrdrdx','.xgddx.','..xxx..']
export function crest(c,x,y,unfurl=1){
  for(const sign of [-1,1]){
    c.save()
    c.translate(x+(sign===1?1:0),y)
    c.scale(sign,1)
    for(let i=0;i<Math.round(unfurl*32);i++){
      const v=6-Math.round(i*i/100)
      box(c,royal.x,12+i,v-1,1,3)
      box(c,royal.g,12+i,v)
    }
    for(let i=0;i<5;i++){
      const bloom=Math.min(1,Math.max(0,unfurl*6-i))
      if(!bloom)continue
      const u=16+i*7,v=6-Math.round((u-12)**2/100)
      for(const d of i===4?[-1]:[-1,1]){
        c.save()
        c.globalAlpha*=bloom
        c.translate(u,v+d)
        c.scale(1,-d)
        sprite(c,0,-8+Math.round(4*(1-bloom)),sprig,royal)
        c.restore()
      }
    }
    sprite(c,11,1,bud,royal)
    c.restore()
  }
  crown(c,x,y)
}
export const winOffset=147
export const titleDelay=3.48
export const playButton=[186,103,108,27]
export const backButton=[186,165,108,19]
const lettering=document.createElement('canvas').getContext('2d')
lettering.canvas.width=360
lettering.canvas.height=112
lettering.imageSmoothingEnabled=false
function titleArt(shine){
  const ink=lettering
  ink.clearRect(0,0,360,112)
  ink.drawImage(title,0,0)
  ink.drawImage(second,-45,37,450,65)
  ink.globalAlpha=1
  // Confine the travelling glint to the opaque pixels of the letters.
  if(shine>=0&&shine<.86){
    ink.save()
    ink.globalCompositeOperation='source-atop'
    const x=Math.round(shine*530)
    for(let i=0;i<100;i++){
      const u=x-Math.floor(i/2)
      box(ink,'#fffada52',u-22,i,22)
      box(ink,'#ffffe988',u-7,i,5)
    }
    ink.restore()
  }
  return ink.canvas
}
function revealTitle(c,age,t,button){
  if(age<1.04)return
  const b=(...args)=>box(c,...args)
  function fade(start,duration){
    const u=Math.max(0,Math.min(1,(age-start)/duration))
    return u*u*(3-2*u)
  }
  const pull=fade(1.04,1.92),arrival=fade(2.62,.66)
  // Draw at native pixel density all the way through the aperture. Exponential
  // magnification keeps the last few letters in motion as the title settles.
  const scale=1.25*112**(1-pull)
  const centre=fade(1.48,1.43)
  const x=240+(15+1.25*eyeX-240)*centre
  const y=135+(35+1.25*eyeY-135)*centre
  const shine=(age-3)%6
  if(pull<1){
    const zoom=scale/1.25
    c.drawImage(second,x-eyeX*scale,y-eyeY*scale,360*scale,52*scale)
    c.drawImage(title,x-(1.25*eyeX-45)*zoom,y-(37+1.25*eyeY)*zoom,360*zoom,52*zoom)
  }else c.drawImage(titleArt(shine),60,-2)
  if(arrival>0){
    c.globalAlpha=arrival
    const y=-17-Math.round(12*(1-arrival))
    crest(c,240,y,fade(2.85,.56))
    c.globalAlpha=1
    const ray=Math.round(8*Math.max(0,1-Math.abs(shine-.3)*5))
    if(ray){
      b('#fffed0',239,y-7-ray,2,ray*2+1)
      b('#ffffff',240-ray,y-8,ray*2+1,2)
    }
  }
  if(age<titleDelay)return
  c.globalAlpha=fade(titleDelay,.32)
  button('play',...playButton,'JUGAR')
  for(const side of [-1,1]){
    const x=240+side*(64+Math.round(1.5*Math.sin(t*3)))
    for(let k=-3;k<=3;k++){
      b('#502642',x-4+Math.abs(k),116+k,9-2*Math.abs(k),2)
      b('#ffdb73',x-3+Math.abs(k),116+k,7-2*Math.abs(k))
    }
  }
  c.globalAlpha=1
}

const badges={
  ghost:['....www....','..wwaaaww..','.waaaaaaaw.','.waaaaaaaw.','wa##aaa##aw','wa##aaa##aw','waaaaaaaaaw','waaaa#aaaaw','waaaaaaaaaw','waaaaaaaaaw','waa..a..aaw','wa...a...aw'],
  room:['ww.w.w.w.ww','waaaaaaaaaw','wwwwwwwwwww','.aaaaaaaaa.','.aaawwwaaa.','.aaww#wwaa.','.aaw###waa.','.aaw###waa.','.aaw###waa.','.aaw###waa.','wwww###wwww'],
  ranking:['..wwwwwww..','wwwaaaaawww','w.waaaaaw.w','w.waaaaaw.w','.wwaaaaaww.','..wwaaaww..','...wwaww...','....www....','.....a.....','....aaa....','..wwwwwww..'],
  lock:['...www...','..w...w..','.wa...aw.','.wa...aw.','.wa...aw.','wwwwwwwww','aaaaaaaaa','aaa###aaa','aaaa#aaaa','aaaa#aaaa','aaaaaaaaa','ddddddddd']
}
function ghostBadge(c,x,y){
  sprite(c,x,y,badges.ghost,{w:'#caffff',a:'#47becf','#':'#163155'})
}
function mainMenu(c,game,t){
  const exit=game.mode==='exit'
  const {width,height,crestY,items}=game.menu
  const center=width/2
  if(exit)box(c,'#120f2c99',0,0,width,height)
  crest(c,center,crestY)
  c.drawImage(titleArt(t%6),center-180,crestY+14)
  if(exit){
    label(c,'HASTA PRONTO',center,crestY+140,'#ffde82',2)
    label(c,'PUEDES CERRAR ESTA VENTANA',center,crestY+171,'#fff2cd')
  }
  for(const {id,text,x,top:y,w,h,locked} of items){
    const active=game.selection===id
    if(active)ribbon(c,x,y,w,h)
    else{
      panel(c,x,y,w,h,locked?'#211d36ed':'#261f3f','#af7a62')
      box(c,locked?'#4b3b58':'#8c5853',x+3,y+2,w-6)
      box(c,'#17142c',x+3,y+h-5,w-6,3)
      if(locked){
        sprite(c,x+10,y+h/2-6,badges[id],{w:'#dfbaa3',a:'#957892','#':'#221d36'})
        sprite(c,x+w-20,y+h/2-6,badges.lock,{w:'#f7d38c',a:'#be8b67',d:'#684352','#':'#44304a'})
      }
    }
    if(id==='ghost'&&!locked)ghostBadge(c,x+22,y+h/2-6)
    if(id==='room')sprite(c,x+22,y+h/2-6,badges.room,{w:'#fff4bc',a:'#eaa95b','#':'#311933'})
    label(c,text.toUpperCase(),center,y+h/2-7,locked?'#bbafc3':active?'#fff5bf':id==='ghost'?'#9dfbff':'#ffdf9a',2)
  }
}

function hintStrip(c,x,y,w,h){
  c.fillStyle='#17152cee'
  c.beginPath()
  c.roundRect(x,y,w,h,4)
  c.fill()
}
function wakeHint(c,{touch,waiting}){
  const text=touch?'TOCA PARA DESPERTAR':'PULSA ESPACIO PARA DESPERTAR'
  const w=text.length*6+18
  c.save()
  c.globalAlpha=Math.min(1,(waiting-6)*1.6)
  hintStrip(c,320-w/2,320,w,19)
  label(c,text,320,326)
  c.restore()
}

function jumpKeys(c,state,touch){
  const {p,index}=state
  const approach=index<2&&!guide(state).success
  const side=index===2?(touch?'←':'A'):(touch?'→':'D')
  const text=approach?'ACÉRCATE AL BORDE':
    ['MANTÉN','CARGA A TOPE','REBOTA','AL CAMINO'][index]
  const jump=touch?'SALTAR':'ESPACIO'
  const keyWidth=key=>key.length*6+8
  const w=44+text.length*6+6+keyWidth(side)+(approach?0:14+keyWidth(jump))+6
  const x=320-w/2
  hintStrip(c,x,8,w,25)
  for(let i=0;i<4;i++){
    const color=i<index?'#ffbf56':i===index?'#fff2b0':'#68637e'
    for(let k=-2;k<=2;k++)box(c,color,x+9+i*8+k,18+Math.abs(k),1,5-2*Math.abs(k))
  }
  label(c,text,x+44,17,'#fff6d5',1,false)
  function keycap(key,left){
    const w=keyWidth(key)
    box(c,'#957354',left+1,14,w-2,14)
    box(c,'#ffe9b5',left,15,w,10)
    box(c,'#ffe9b5',left+1,14,w-2,12)
    label(c,key,left+w/2,17,'#211934',1,true,false)
  }
  const left=x+44+text.length*6+6
  keycap(side,left)
  if(!approach){
    label(c,'+',left+keyWidth(side)+7,17)
    keycap(jump,left+keyWidth(side)+14)
  }
  if(p.charging)box(c,'#ffce68',x+4,31,Math.round((w-8)*p.charge),2)
}

export function renderUI(c,game,t,buttons,hover){
  const {p,mode,muted,record}=game
  const {width,height}=c.canvas
  pauseLayer.canvas.hidden=mode!=='pause'
  if(mode==='celebrate')return
  const b=(...args)=>box(c,...args)
  const button=(id,x,y,w,h,txt)=>{
    const hot=hover===id
    const primary=id==='play'||id==='resume'
    panel(c,x,y,w,h,primary?hot?'#ed4c3a':'#bd263c':hot?'#534575':'#292342')
    if(primary){
      b('#ff8560',x+3,y+2,w-6)
      b('#7e1631',x+3,y+h-5,w-6,3)
      b('#931a35',x+3,y+h-6,w-6)
      for(let i=0;i<5;i++)b('#fff3bc',x+11+i,y+8+i,1,9-i*2)
    }
    label(c,txt,x+w/2+(primary?5:0),y+(primary?5:6),hot?'#ffffff':'#fff4c4',primary?2:1)
  }
  if(mode==='home'||mode==='exit'){
    mainMenu(c,game,t)
  }else if(mode==='camp'){
    if(game.waiting>6)wakeHint(c,game)
  }else if(mode==='title'||mode==='vista'||mode==='intro'){
    c.save()
    c.translate((width-480)/2,(height-270)/2)
    revealTitle(c,game.titleAge,t,button)
    if(game.ghost){
      panel(c,135,136,210,21,'#141932eb','#7de5f4')
      ghostBadge(c,143,141)
      const title=game.demo?'FANTASMA DE PRUEBA':'MODO FANTASMA'
      label(c,title+'   '+clockText(game.ghost.track.ticks*DT),248,143,'#abfbff')
      button('menu',...backButton,'VOLVER AL MENÚ')
    }
    c.restore()
    c.globalAlpha=Math.min(1,Math.max(0,(game.titleAge-titleDelay)/.32))
  }else if(mode==='countdown'){
    panel(c,238,92,164,92,'#17132eea','#efbb64')
    crest(c,320,92)
    label(c,'SUBIDA A DÚO',320,112,'#ffe9a7',2)
    label(c,String(game.countdown),320,135,'#96f4ff',5)
  }else if(mode==='play'&&!game.story){
    panel(c,8,8,74,22,'#1b1934e8')
    crown(c,23,18)
    label(c,meters(p.y)+' M',56,15)
    if(p.flying){
      panel(c,88,8,90,22,'#1b1934e8')
      label(c,'VUELO',133,15,'#99f6ff')
    }else if(game.room){
      const rival=game.room.rival
      const status=rival.won?'CIMA':rival.paused?'PAUSA':meters(rival.y)+' M'
      panel(c,88,8,105,22,'#151931e8','#8ee9fa')
      label(c,'RIVAL  '+status,140,15,'#99f6ff')
    }else if(game.notice?.until>t){
      panel(c,88,8,224,22,'#1b1934e8')
      label(c,game.notice.message.toUpperCase(),200,15,'#ffdea0')
    }else if(game.ghost){
      panel(c,88,8,game.demo?200:157,22,'#151931e8','#8ee9fa')
      ghostBadge(c,95,13)
      label(c,clockText(p.elapsed),112,15,'#fff5cc',1,false)
      label(c,'/ '+clockText(game.ghost.track.ticks*DT),176,15,'#8efaff',1,false)
      if(game.demo)label(c,'PRUEBA',261,15,'#ffda7c')
    }

  }else if(mode==='play'){
    storyUI(c,game,t)
  }else if(mode==='pause'){
    pauseMenu(c,game.selection)
  }else{
    c.save()
    c.translate((width-480)/2+winOffset,(height-270)/2)
    panel(c,122,28,236,202,'#17132ef5')
    crest(c,240,29)
    label(c,'VICTORIA',240,50,'#ffda7c',2)
    const message=game.demo?'PRUEBA COMPLETADA SIN GUARDAR':
      game.unlocked?'MODO FANTASMA DESBLOQUEADO':game.newBest?'NUEVO RÉCORD DE TIEMPO':'LA CORONA ES TUYA.'
    label(c,message,240,77,game.newBest?'#8efaff':'#ffe7a4')
    const reference=game.demo?'SOMBRA  '+clockText(game.ghost.track.ticks*DT):'RÉCORD  '+record+' M'
    label(c,'CIMA  '+meters(p.y)+' M    '+reference,240,106)
    label(c,p.jumps+(p.jumps===1?' SALTO    ':' SALTOS    ')+clockText(p.elapsed),240,121)
    if(game.best&&!p.assisted){
      const text=game.best.sessionOnly?'FANTASMA SOLO EN ESTA SESIÓN':'MEJOR TIEMPO  '+clockText(game.best.ticks*DT)
      label(c,text,240,136,'#8efaff')
    }
    button('resume',172,153,136,25,'REPETIR')
    button('menu',172,187,136,18,'MENÚ PRINCIPAL')
    c.restore()
  }
  if(mode==='play'&&game.story?.phase==='rise'){
    c.globalAlpha=Math.min(1,game.story.age*2)
  }
  for(const {id,x,y} of buttons){
    if(!icons[id])continue
    panel(c,x,y,21,20,hover===id?'#4c436b':'#1c1936d9')
    const icon=id==='sound'?(game.listen?'music':muted?'mute':'sound'):id
    sprite(c,x+5,y+5,icons[icon],{'#':'#fff0c1'})
  }
  c.globalAlpha=1
}

// The pointer target and the panel share the same 640 × 360 coordinates.
export const dialogueBox=[217,236,206,56]
function storyUI(c,game,t){
  const {phase,page,p}=game.story
  if(phase==='talk'){
    const [x,y,w,h]=dialogueBox
    const fill='#1b1831',rim='#d69b60'
    panel(c,x,y,w,h,fill,rim)
    // A small tail points up at the speaker, clear of the characters' feet.
    for(let i=0;i<=8;i++){
      const tip=x+136
      box(c,'#1c152e',tip-i,y-6+i,2*i+1)
      if(i)box(c,rim,tip-i+1,y-6+i,2*i-1)
      if(i>1)box(c,fill,tip-i+2,y-6+i,2*i-3)
    }
    for(let i=-3;i<=3;i++)box(c,'#ffab50',x+14+i,y+9+Math.abs(i),1,7-2*Math.abs(i))
    label(c,'ANCIANO',x+22,y+9,'#ffda82',1,false)
    box(c,'#534057',x+11,y+20,w-22)
    label(c,game.touch?'TOCA':'INTRO',x+w-34,y+9,'#e1c4a4')
    for(let i=0;i<4;i++)box(c,'#ffd265',x+w-15+i+Math.round(Math.sin(t*5)),y+9+i,1,7-i*2)
    lines[page].forEach((line,i)=>label(c,line,x+w/2,y+26+i*13))
  }
  if(phase==='climb'&&p.on)jumpKeys(c,game.story,game.touch)
}
