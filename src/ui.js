import {guide} from './prologue.js'
import {pageComplete} from './dialogue.js'
import {lopePortrait} from './travellers.js'
import {sagePortrait} from './dungeon.js'
import {box,sprite,seed} from './stone.js'
import {meters,DT,heightOf} from './climb.js'
import {entering} from './interiors.js'
import {clockText} from './ghost.js'
import {titleDelay} from './score.js'
import {illuminate} from './title.js'

const accents={Í:'I',É:'E',Á:'A',Ó:'O',Ú:'U'}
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
 '¿':'0400040810110e','←':'0004081f080400',',':'00000000000408','.':'00000000000404','+':'0004041f040400','→':'0004021f020400',
 '«':'00050a140a0500','»':'00140a050a1400','%':'19190204081313'
}
export function label(c,str,x,y,col='#fff6d5',size=1,center=true,shadow=true){
  if(center)x-=Math.floor((str.length*6-1)*size/2)
  function print(ink,shift){
    for(const [i,ch] of [...str].entries()){
      const code=glyphs[ch]||glyphs[accents[ch]]
      if(!code)continue
      const u=x+i*6*size
      for(let j=0;j<7;j++){
        const row=parseInt(code.slice(j*2,j*2+2),16)
        for(let k=0;k<5;k++)if(row&(16>>k))box(c,ink,u+k*size,y+j*size+shift,size,size)
      }
      if(!glyphs[ch])box(c,ink,u+3*size,y-2*size+shift,size,size)
    }
  }
  if(shadow)print('#281b35',size)
  print(col,0)
}
const capitals={
 D:['11111100','01100110','01100011','01100011','01100011','01100011','01100011','01100011','01100110','11111100'],
 F:['1111111','0110011','0110001','0110100','0111100','0110100','0110000','0110000','0110000','1111000'],
 G:['00111110','01100111','11000001','11000000','11000000','11001111','11000011','11000011','01100111','00111110'],
 J:['0011111','0000110','0000110','0000110','0000110','0000110','0000110','1100110','1100110','0111100'],
 V:['11100111','11000011','11000011','11000011','01100110','01100110','01100110','00111100','00111100','00011000'],
 Y:['11100111','11000011','01100110','01100110','00111100','00011000','00011000','00011000','00011000','00111100'],
 Z:['11111111','11000011','10000110','00001100','00011000','00110000','01100000','11000001','11000011','11111111'],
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
// Stamp a single line at native resolution. Reuse the carved capitals from
// the title, including a separate two-pixel accent above the cap height.
let inscription
function engrave(name){
  const c=document.createElement('canvas').getContext('2d')
  const points=[]
  let x=0
  for(const ch of name){
    if(ch===' '){x+=4;continue}
    const glyph=capitals[accents[ch]??ch]
    if(accents[ch]){
      const mid=x+Math.floor(glyph[0].length/2)
      points.push([mid+1,0],[mid+2,0],[mid,1],[mid+1,1])
    }
    glyph.forEach((row,y)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='1')points.push([x+i,y+3])
    })
    x+=glyph[0].length+1
  }
  const half=Math.ceil(x/2)+2
  c.canvas.width=half*2
  c.canvas.height=18
  for(const [u,v] of points)box(c,'#100d24',u+1,v,3,4)
  const ivory=c.createLinearGradient(0,4,0,14)
  ivory.addColorStop(0,'#ffffff')
  ivory.addColorStop(.55,'#fff8df')
  ivory.addColorStop(1,'#ecc183')
  for(const [u,v] of points)box(c,ivory,u+2,v+1)
  return {name,half,image:c.canvas}
}

function placeTitle(c,game,t,y=19){
  const paused=game.mode==='pause'
  const age=paused?1:t-game.placeSince
  if(!game.place||(!paused&&(game.placeSince==null||age>=4||game.p.transition||game.p.respawning)))return
  const {name,color}=game.place
  if(inscription?.name!==name)inscription=engrave(name)
  const {half,image}=inscription
  const open=1-(1-Math.min(1,age/.6))**3
  const span=Math.round(46*open)
  c.save()
  c.globalAlpha*=Math.min(1,age/.32,(4-age)/.78)
  c.translate(320,y+Math.round(4*(1-open)))
  // A soft shadow keeps the line legible in front of moonlit glass.
  c.save()
  c.scale((half+80)/18,1)
  const shade=c.createRadialGradient(0,0,2,0,0,18)
  shade.addColorStop(0,'#100d27b0')
  shade.addColorStop(.63,'#100d2775')
  shade.addColorStop(1,'#100d2700')
  box(c,shade,-18,-18,36,36)
  c.restore()
  c.drawImage(image,-half,-9)
  for(const side of [-1,1]){
    c.save()
    c.scale(side,1)
    c.translate(half+10,0)
    box(c,'#171229',0,-1,span+1,3)
    box(c,'#f3d097',0,0,span)
    box(c,'#fffce7',0,0,Math.round(span*.55))
    for(let i=-5;i<=5;i++){
      const r=5-Math.abs(i)
      box(c,'#18122c',-r,i,2*r+1)
      if(r)box(c,'#f8cb7c',1-r,i,2*r-1)
      if(r>1)box(c,'#37203d',2-r,i,2*r-3)
      if(r>2)box(c,color,3-r,i,2*r-5)
    }
    box(c,'#fffce4',-1,-1,2,2)
    if(span>14){
      box(c,'#231834',span-4,-2,5,5)
      box(c,color,span-3,-1,3,3)
      box(c,'#fffce4',span-2,-2,1,5)
      box(c,'#fffce4',span-4,0,5)
      box(c,'#ffecb8',span+4,0,2)
    }
    c.restore()
  }
  c.restore()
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
export function crown(c,x,y){
  sprite(c,x-11,y-7,[
    '..........xxx..........',
    '.........xwygx.........',
    '.xxx.....xyygx.....xxx.',
    'xwwyx...xwyyygx...xywwx',
    'xwyygx..xyyygx..xwyygx.',
    '.xwyygxxwyryygxxwyygx..',
    '.xwyyygyyrrryygyyyygx..',
    '..xygwywyyrgyywwyggx...',
    '..xyyyyyyyyyyyyyyggx...',
    '..xggggggggggggggggx...',
    '..xxxxxxxxxxxxxxxxxx...',
    '..xwwwwwwwwwwwwwwwyx...',
    '..xyygyygyyryygyyggx...',
    '..xgggggggggggggggdx...',
    '...xxxxxxxxxxxxxxxx....'
  ],royal)
}
const icons={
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
const pauseScale=matchMedia('(pointer:coarse)').matches ? .92 : .58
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
  {id:'resume',text:'Seguir',y:107},
  {id:'reset',text:'Reiniciar',y:142},
  {id:'settings',text:'Ajustes',y:177},
  {id:'menu',text:'Menú principal',y:212}
].map(item=>({...item,x:240-99*pauseScale,top:135+(item.y-135)*pauseScale,
  w:198*pauseScale,h:28*pauseScale}))

// The same folded crimson ribbon marks the selection in both menus.
export function ribbon(c,x,y,w,h,compact=false){
  const b=(...args)=>box(c,...args)
  for(const sign of [-1,1]){
    c.save()
    c.translate(x+w/2,y)
    c.scale(sign,1)
    for(let i=0;i<h-4;i++){
      const length=(compact?10:14)+Math.floor(Math.abs((h-4)/2-i)*.54)
      b('#251432',w/2-7,6+i,length+2,2)
      b(i===1||i===h-6?'#ed9c52':'#941536',w/2-7,6+i,length)
      if(i<6)b('#570f31',w/2-7,h-3+i,7-i)
    }
    c.restore()
  }
  panel(c,x,y,w,h,'#b91f39','#ffce6b')
  b('#fa533e',x+3,y+2,w-6,compact?1:2)
  b('#721131',x+3,y+h-5,w-6,3)
  const inset=compact?13:8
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
  c.drawImage(pauseTitle,60,49)
  crest(c,240,34)
  for(const {id,text,y} of pauseItems){
    const active=selection===id
    if(active)ribbon(c,141,y,198,28)
    label(c,text.toUpperCase(),240,y+7,active?'#fff5bf':'#e6dff0',2)
  }
}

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
export const playButton=[186,103,108,27]
const lettering=document.createElement('canvas').getContext('2d')
lettering.canvas.width=360
lettering.canvas.height=112
lettering.imageSmoothingEnabled=false
function titleArt(shine,width=180){
  const ink=lettering
  ink.clearRect(0,0,360,112)
  ink.drawImage(title,0,0)
  ink.drawImage(second,-45,37,450,65)
  ink.globalAlpha=1
  // Confine the travelling glint to the opaque pixels of the letters.
  if(width<180){
    ink.save()
    ink.globalCompositeOperation='source-atop'
    for(let i=0;i<Math.min(18,width);i++){
      ink.globalAlpha=(1-i/18)**2
      box(ink,'#fff6b8',180-width+i,0,1,112)
      box(ink,'#fff6b8',179+width-i,0,1,112)
    }
    ink.restore()
  }else if(shine>=0&&shine<.86){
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
  illuminate(c,age,titleArt,crest)
  if(age<titleDelay)return
  const b=(...args)=>box(c,...args)
  c.globalAlpha=Math.min(1,(age-titleDelay)/.32)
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
    if(active)ribbon(c,x,y,w,h,true)
    else{
      panel(c,x,y,w,h,locked?'#211d36ed':'#261f3f',locked?'#8f6c68':'#d99e61')
      if(locked){
        sprite(c,x+10,y+h/2-6,badges[id],{w:'#dfbaa3',a:'#957892','#':'#221d36'})
        sprite(c,x+w-20,y+h/2-6,badges.lock,{w:'#f7d38c',a:'#be8b67',d:'#684352','#':'#44304a'})
      }
    }
    fineLabel(c,text.toUpperCase(),center,y+h/2-5,locked?'#c9bdd2':active?'#fff8d5':'#ffdf9a')
  }
}
const audioIcons={
  music:['....#######','....#######','....#.....#','....#.....#','....#.....#','....#..####','....#.#####','.####.####.','#####......','####.......'],
  effects:['........###','.......#w##','......#w##.','.....#w##..','#...#w##...','.#.#w##....','..###......','..##.#.....','.#....#....','##.........'],
  ambient:['......###..','.....#...#.','.........#.','..#######..','...........','##########.','..........#','...####...#','.......#.#.','....###....']
}
function settingsPanel(c,game){
  const {x,y,w,h,items}=game.settings
  const mid=x+w/2
  box(c,'#100d2685',0,0,c.canvas.width,c.canvas.height)
  const fill=c.createLinearGradient(0,y,0,y+h)
  fill.addColorStop(0,'#37203f')
  fill.addColorStop(.45,'#211b37')
  fill.addColorStop(1,'#14132b')
  panel(c,x,y,w,h,fill,'#d79655')
  box(c,'#ffec9b',x+6,y+1,w-12)
  for(const side of [-1,1]){
    const edge=mid+side*(w/2-5)
    for(let i=0;i<6;i++){
      box(c,'#ffdd8a',edge-side*i,y+9-i)
      box(c,'#e1a259',edge-side*i,y+h-10+i)
    }
    const u=mid+side*57
    box(c,'#b17151',u,y+25,side*52)
    for(let i=-2;i<=2;i++)box(c,'#ffd479',u-2+Math.abs(i),y+25+i,5-2*Math.abs(i))
  }
  crest(c,mid,y)
  label(c,'AJUSTES',mid,y+18,'#ffdf8a',2)
  for(const item of items){
    const {id,text,x:left,top,w:span,h:height}=item
    const active=game.selection===id
    if(!item.slider){
      if(active)ribbon(c,left,top,span,height,true)
      else panel(c,left,top,span,height,'#682039','#df9c61')
      fineLabel(c,'VOLVER',mid,top+9,'#ffedbc')
      continue
    }
    const value=game.levels[id],ink=active?'#ffe697':'#dda762'
    const line=top+height/2,knob=left+Math.round(span*value/100)
    const size=height>30?2:1,baseline=top-(size===2?14:11)
    if(active)panel(c,left-14,top-19,span+28,height+21,'#3f2744','#92505a')
    sprite(c,left-3,top-13,audioIcons[id],{'#':ink,w:'#fff9cf'})
    label(c,text.toUpperCase(),left+16,baseline,active?'#fff5ce':'#ede1ce',size,false)
    const percent=value+'%'
    label(c,percent,left+span-percent.length*6*size,baseline,ink,size,false)
    panel(c,left-4,line-4,span+8,8,'#100f26',active?'#bd835f':'#694a60')
    box(c,'#a82443',left,line-2,knob-left,4)
    box(c,'#ff9348',left,line-2,knob-left)
    for(let i=1;i<10;i++)box(c,'#171124a6',left+span*i/10,line-2,1,4)
    for(let i=-7;i<=7;i++){
      const r=7-Math.abs(i)
      box(c,'#140f29',knob-r,line+i,2*r+1)
      if(r>0)box(c,ink,knob-r+1,line+i,2*r-1)
      if(r>2)box(c,active?'#ed4250':'#962845',knob-r+3,line+i,2*r-5)
    }
    box(c,'#fff6bb',knob-1,line-2,2,2)
  }
}
function wakeHint(c,{touch,waiting}){
  const age=waiting-6
  c.save()
  c.globalAlpha=Math.min(1,age*1.6)
  c.translate(320,329+Math.round(5*Math.max(0,1-age*1.6)))
  const w=touch?152:240
  panel(c,-w/2,-15,w,31,'#151329ec','#ad805e')
  if(!touch){
    for(const [i,key] of [...'WASD'].entries()){
      const x=-114+i*26,active=Math.floor(age*3)%10===i
      const y=active?-9:-11
      panel(c,x,y,23,23,active?'#90412f':'#16142fe8',active?'#fff5b5':'#c6af8e')
      label(c,key,x+12,y+4,'#ffecb4',2)
    }
  }
  label(c,touch?'TOCA PARA LEVANTARTE':'PARA LEVANTARTE',touch?0:55,-4,'#fff0c1',1)
  c.restore()
}

export function renderUI(c,game,t,buttons,hover){
  const {p,mode,muted,record}=game
  const {width,height}=c.canvas
  pauseLayer.canvas.hidden=mode!=='pause'||!!game.settings
  if(mode==='cell'){
    if(game.waiting>6)wakeHint(c,game)
    return
  }
  if(mode==='celebrate')return placeTitle(c,game,t)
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
  if(game.settings){
    settingsPanel(c,game)
  }else if(mode==='home'||mode==='exit'){
    mainMenu(c,game,t)
  }else if(mode==='title'||mode==='vista'||mode==='intro'){
    c.save()
    c.translate((width-480)/2,(height-270)/2)
    revealTitle(c,game.titleAge,t,button)
    c.restore()
    c.globalAlpha=Math.min(1,Math.max(0,(game.titleAge-titleDelay)/.32))
  }else if(mode==='play'&&!game.story){
    panel(c,8,8,74,22,'#1b1934e8')
    crown(c,23,18)
    label(c,heightOf(p)+' M',56,15)
    if(game.ghost){
      panel(c,90,8,198,22,'#1b1934e8')
      label(c,'FANTASMA '+clockText(game.ghost.track.ticks*DT),188,15,'#99f6ff')
    }
    if(game.room){
      const rival=game.room.rival
      panel(c,90,8,198,22,'#1b1934e8')
      label(c,'RIVAL '+(rival.won?'CIMA':rival.paused?'PAUSA':heightOf(rival)+' M'),188,15,'#99f6ff')
    }
    const entrance=entering(p)
    const hint=entrance&&Math.abs(entrance.x-p.x)<146&&!game.reading&&!game.prompt
    if(!game.reading)placeTitle(c,game,t,hint||game.ghost||game.room||p.flying?48:19)
    if(hint&&!p.transition){
      const title=entrance.hint
      const w=title.length*6+22,x=entrance.kind==='mirror'?425:game.ghost||game.room?395:320
      panel(c,x-w/2,8,w,22,'#1b1934e8')
      label(c,title,x,15,'#ffe29a')
    }
    if(p.flying){
      panel(c,88,8,90,22,'#1b1934e8')
      label(c,'VUELO',133,15,'#99f6ff')
    }
    if(game.reading){
      if(game.reading.person.entries)journal(c,game.reading.person,game.touch)
      else dialogue(c,game.reading,t,game.touch)
    }else if(game.prompt)prompt(c,game.prompt,game.touch)
  }else if(mode==='play'){
    storyUI(c,game,t)
    if(game.story.phase==='climb')placeTitle(c,game,t)
  }else if(mode==='pause'){
    pauseMenu(c,game.selection)
    placeTitle(c,game,t,30)
  }else{
    c.save()
    c.translate((width-480)/2+winOffset,(height-270)/2)
    panel(c,122,28,236,202,'#17132ef5')
    crest(c,240,29)
    label(c,'VICTORIA',240,50,'#ffda7c',2)
    label(c,'Y LAS CADENAS CAYERON.',240,77,'#ffe7a4')
    label(c,'CIMA  '+meters(p.y)+' M    RÉCORD  '+record+' M',240,106)
    label(c,p.jumps+(p.jumps===1?' SALTO    ':' SALTOS    ')+Math.floor(p.elapsed/60)+':'+String(Math.floor(p.elapsed%60)).padStart(2,'0'),240,121)
    if(game.newBest)label(c,'NUEVO RÉCORD FANTASMA',240,138,'#99f6ff')
    button('resume',172,153,136,25,'REPETIR')
    button('menu',172,187,136,18,'MENÚ PRINCIPAL')
    c.restore()
  }
  if(mode==='play'&&game.story?.phase==='rise'){
    c.globalAlpha=Math.min(1,game.story.age*2)
  }
  for(const {id,x,y} of buttons){
    if(!icons[id])continue
    if(id==='sound'&&(game.audioPending||(game.settings&&muted))){
      panel(c,x-110,y,108,20,'#1c1936d9','#d99e61')
      label(c,muted?'ACTIVAR SONIDO':'ESCUCHAR MÚSICA',x-56,y+7,'#ffecab')
    }
    panel(c,x,y,21,20,hover===id?'#4c436b':'#1c1936d9')
    sprite(c,x+5,y+5,icons[id==='sound'&&muted?'mute':id],{'#':'#fff0c1'})
  }
  c.globalAlpha=1
}

export function dialogueBox(state){
  const extra=state.pages[state.page].rows.length===3?14:0
  const x=state.person?.x??320
  return [x-134,(state.person?120:249)-extra,268,76+extra]
}
export const journalBox=[144,45,352,270]
function journal(c,person,touch){
  const [x,y,w,h]=journalBox
  const rand=seed(person.on.id)
  box(c,'#100d21b8',0,0,640,360)
  c.save()
  c.translate(x,y)
  const b=(...args)=>box(c,...args)
  const paper=c.createLinearGradient(0,0,w,h)
  paper.addColorStop(0,'#c7925c')
  paper.addColorStop(.24,'#f1d59d')
  paper.addColorStop(.69,'#efd198')
  paper.addColorStop(1,'#c28b56')
  b('#100d22',-2,0,w+4,h+5)
  b(paper,0,0,w,h)
  for(let i=0;i<460;i++)b(i%2?'#9b552421':'#fff4c844',rand(w-4),rand(h),1+rand(4))
  for(const u of [8,w-9]){
    b('#99542f',u,0,1,h)
    b('#a362394d',u+(u<10?2:-2),0,1,h)
    for(let i=0;i<17;i++)b('#64372277',u<10?0:w-3,rand(h),3,rand(6)+1)
  }
  for(const v of [-4,h-7]){
    b('#211327',-7,v,w+14,13)
    b('#844029',-5,v+1,w+10,11)
    b('#ce8950',-4,v+2,w+8,7)
    b('#f1c483',-3,v+3,w+6,3)
    for(const u of [9,w-15]){
      b('#542438',u,v,6,13)
      b('#b44632',u+1,v+2,4,7)
      b('#e18b4d',u+1,v+3,4,2)
    }
  }
  fineLabel(c,'DIARIO DE '+person.name,w/2,20,'#60242c')
  b('#9e6239',74,36,w-148)
  for(const u of [72,w/2,w-72]){
    for(let i=-3;i<=3;i++)b('#903634',u-3+Math.abs(i),36+i,7-2*Math.abs(i))
    b('#ffc873',u,36)
  }
  for(const [i,[day,...rows]] of person.entries.entries()){
    const top=46+i*65
    fineLabel(c,day,w/2,top,'#913831')
    rows.forEach((row,j)=>fineLabel(c,row,w/2,top+15+j*13,'#362033'))
  }
  label(c,touch?'TOCA PARA CERRAR':'E   CERRAR',w/2,244,'#733731',1,true,false)
  // Broken wax seal with a small heraldic cross.
  for(let j=-10;j<=10;j++){
    const d=Math.round(Math.sqrt(105-j*j))
    b('#6c2330',w-34-d,245+j,d*2+2,2)
    if(d>2)b(j<-5?'#db5340':'#a32230',w-33-d,245+j,d*2-2)
  }
  b('#ed8751',w-35,239,2,12)
  b('#ed8751',w-38,242,8,2)
  c.restore()
}
function prompt(c,{x,y,w,h,person},touch){
  panel(c,x,y,w,h,'#19152df5','#d09256')
  const mid=x+w/2
  for(let j=0;j<4;j++)box(c,'#f6c26c',mid-3+j,y+h+j,7-j*2)
  if(!touch){
    panel(c,x+5,y+4,15,13,'#763142','#edaf61')
    label(c,'E',x+13,y+7,'#fff6ca')
  }
  const verb=person.speech?'HABLAR':'LEER NOTA'
  label(c,(touch?'TOCA PARA ':'PARA ')+verb,mid+(touch?0:10),y+7,'#fff0c8')
}
// Native six by nine lettering for the menu and journals.
const fineGlyphs={
  A:'0c121221213f212121',B:'3e2121213e2121213e',C:'1e212020202020211e',
  D:'3c222121212121223c',E:'3f2020203e2020203f',F:'3f2020203e20202020',
  G:'1e212020272121211e',H:'212121213f21212121',I:'1c080808080808081c',
  J:'0f020202020202221c',K:'212224283028242221',L:'20202020202020203f',
  M:'21332d2d2121212121',N:'213129292525232321',O:'1e212121212121211e',
  P:'3e2121213e20202020',Q:'1e212121212125221d',R:'3e2121213e28242221',
  S:'1e2120201e0101211e',T:'3e0808080808080808',U:'21212121212121211e',
  V:'212121212112120c0c',W:'21212121212d2d3321',X:'212112120c12122121',
  Y:'222214140808080808',Z:'3f010204080810203f',
  '¿':'04000404081020211e','?':'1e2101010204080008',
  '«':'000009122412090000','»':'000024120912240000',
  ',':'0000000000000c0408','.':'000000000000000c0c'
}
function fineLabel(c,text,center,y,color='#fff6dc',visible=text.length,font=fineGlyphs){
  const width=font===glyphs?5:6
  const advance=ch=>' .,'.includes(ch)?4:'IÍ'.includes(ch)?width:width+2
  // Measure the full line so letters already on screen never shift.
  let x=center-Math.floor([...text].reduce((w,ch)=>w+advance(ch),0)/2)
  for(const ch of text.slice(0,visible)){
    const w=advance(ch)
    if(ch!==' '){
      const base=ch==='Ñ'?'N':accents[ch]||ch
      const code=font[base]||font['?'],left=x+Math.floor((w-width)/2)
      if(ch==='Ñ'){
        box(c,color,left,y-2,3)
        box(c,color,left+3,y-1,width-3)
      }else if(base!==ch)box(c,color,left+3,y-2,2)
      for(let j=0;j<code.length/2;j++){
        const row=parseInt(code.slice(j*2,j*2+2),16)
        for(let k=0;k<width;k++)if(row&(1<<(width-1-k)))box(c,color,left+k,y+j)
      }
    }
    x+=w
  }
}
function dialogue(c,state,t,touch){
  const {page,pages,shown,voice,person}=state
  const {rows}=pages[page]
  const [x,y,w,h]=dialogueBox(state),half=w/2
  c.save()
  c.translate(x+half,y)
  const b=(...args)=>box(c,...args)
  const ink=c.createLinearGradient(0,14,0,h)
  ink.addColorStop(0,'#30203e')
  ink.addColorStop(.55,'#1c1932')
  ink.addColorStop(1,'#111329')
  panel(c,-half,13,w,h-13,ink,'#c38b59')
  b('#ffdf89',-half+7,14,w-14)
  for(const side of [-1,1]){
    c.save()
    c.scale(side,1)
    for(const edge of [14,h-2]){
      const step=edge===14?1:-1
      for(let j=0;j<5;j++)b('#ffe69b',half-8+j,edge+step*j,2)
    }
    c.restore()
  }
  // Enamel nameplate with the same blinking portrait as the speaker.
  panel(c,-46,5,92,18,person?'#24535c':'#8e1e3d','#ffc971')
  b(person?'#44938c':'#c53b48',-43,7,86)
  b(person?'#172d44':'#5b1835',-42,19,84,2)
  label(c,person?.name??'ANCIANO',11,11,'#ffecab')
  panel(c,-42,0,27,27,'#27203f','#ffcd73')
  if(person){
    lopePortrait(c,-37,4,t,voice)
    panel(c,half-19,4,16,16,'#30203e','#cb8d50')
    label(c,'X',half-11,8,'#ffe7b0')
    for(let j=0;j<5;j++)b('#da9d60',j-4,h+j,9-2*j)
  }else sagePortrait(c,-37,3,t,voice)
  const single=rows.length===1
  let remaining=shown
  for(const [i,line] of rows.entries()){
    if(remaining<=0)break
    fineLabel(c,line,0,single?38:31+14*i,single?'#ffda82':'#fff6dc',remaining,glyphs)
    remaining-=line.length
  }
  c.translate(0,h-76)
  for(let i=0;i<pages.length;i++){
    const u=-half+15+i*9
    for(let j=-2;j<=2;j++){
      const r=2-Math.abs(j)
      b(i===page?'#ffda82':'#68536a',u-r,64+j,2*r+1)
    }
  }
  const ready=pageComplete(state)
  const last=person&&page===pages.length-1
  const verb=ready?(last?'CERRAR':'SEGUIR'):'COMPLETAR'
  const hint=(touch?'TOCA PARA ':person?'E  ':'ESPACIO  ')+verb
  label(c,hint,half-22-hint.length*3,61,ready?'#ffda82':'#beaec6')
  if(ready){
    for(let i=0;i<4;i++)b('#ffd265',half-16+i+Math.round(Math.sin(t*5)),61+i,1,7-i*2)
  }else{
    for(let i=0;i<3;i++){
      const rise=voice>.025?1+i%2:0
      b('#ffda82',half-18+i*3,64-rise,1,1+2*rise)
    }
  }
  c.restore()
}
function storyUI(c,game,t){
  const {phase,index,p}=game.story
  if(phase==='talk')return dialogue(c,game.story,t,game.touch)
  if(phase!=='climb')return
  panel(c,8,8,116,22,'#181631ed')
  label(c,'MAZMORRA  '+index+' / 4',66,15,'#ffe29a')
  if(!p.on)return
  const bounce=index===2
  const side=bounce?(game.touch?'←':'A'):(game.touch?'→':'D')
  const keys=side+(game.touch?' + SALTAR':' + ESPACIO')
  const approach=index===1&&!guide(game.story).success
  const hint=['PRIMER SALTO','CARGA AL MÁXIMO','REBOTA CONTRA LA REJA IZQUIERDA','CRUZA EL CANAL'][index]
  const text=approach?'CAMINA CON '+side:index===0?'MANTÉN '+keys:keys
  panel(c,202,38,236,48,'#181631ed')
  label(c,approach?'ACÉRCATE AL BORDE':hint,320,44,bounce?'#84f6ff':'#ffce82')
  label(c,text,320,57,'#fff6d5',2)
  box(c,'#574359',212,77,216,3)
  box(c,'#ffcd55',212,77,Math.floor(216*p.charge),3)
}
