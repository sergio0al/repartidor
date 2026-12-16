import {box,sprite} from './stone.js'
import {meters,platforms} from './climb.js'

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
 '.':'00000000000404','+':'0004041f040400','→':'0004021f020400'
}
export function label(c,str,x,y,col='#fff6d5',size=1,center=true,shadow=true){
  if(center)x-=Math.floor((str.length*6-1)*size/2)
  function print(ink,shift){
    for(const [i,ch] of [...str].entries()){
      const code=glyphs[ch]||glyphs[{É:'E',Á:'A',Ó:'O',Ú:'U'}[ch]]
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
const title=logo('CIMA ETERNA'),pauseTitle=logo('PAUSA')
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
function pauseMenu(screen,selection){
  const c=pauseLayer
  const b=(...args)=>box(c,...args)
  const shade=screen.createRadialGradient(320,180,38,320,180,325)
  shade.addColorStop(0,'#100d2de6')
  shade.addColorStop(1,'#0e10286e')
  box(screen,shade,0,0,640,360)
  c.clearRect(0,0,480,270)
  c.drawImage(pauseTitle,60,61)
  crown(c,240,53)
  for(const sign of [-1,1]){
    c.save()
    c.translate(240,53)
    c.scale(sign,1)
    for(let i=0;i<3;i++){
      const w=30-8*i
      b('#311a36',14,i*4-4,w,5)
      b('#ea8e34',14,i*4-4,w-2,3)
      b('#ffef98',14,i*4-4,w-2)
    }
    b('#ffce67',48,-3,19)
    b('#fff5c3',70,-5,1,5)
    b('#fff5c3',69,-4,3,3)
    c.restore()
  }
  for(const {id,text,y} of pauseItems){
    const active=selection===id
    if(active){
      for(const sign of [-1,1]){
        c.save()
        c.translate(240,y)
        c.scale(sign,1)
        for(let i=0;i<24;i++){
          const w=14+Math.floor(Math.abs(12-i)*.54)
          b('#251432',92,6+i,w+2,2)
          b(i===1||i===22?'#ed9c52':'#941536',92,6+i,w)
          if(i<6)b('#570f31',92,25+i,7-i)
        }
        c.restore()
      }
      panel(c,141,y,198,28,'#b91f39','#ffce6b')
      b('#fa533e',144,y+2,192,2)
      b('#721131',144,y+23,192,3)
      for(const x of [149,331]){
        for(let d=-3;d<=3;d++)b('#ffcf6a',x-3+Math.abs(d),y+14+d,7-2*Math.abs(d))
        b('#fff4b8',x-1,y+13,3,3)
      }
    }
    label(c,text.toUpperCase(),240,y+7,active?'#fff5bf':'#e6dff0',2)
  }
}

function firstJump(c,game,t){
  const {p,touch}=game
  const target=platforms[1]
  const end=target.x+Math.round(target.w*.6)
  const start=p.x+17
  const center=Math.round((start+end)/2)
  const b=(...args)=>box(c,...args)
  const ink='#301c37',gold='#ffd164',shine='#fff9cb'
  const phase=Math.floor(t*10)%15
  // A dotted arc leads to the first safe landing. The travelling spark
  // indicates direction even while waiting for the first input.
  for(let i=0;i<11;i++){
    const u=i/11
    const x=Math.round(start+(end-start)*u)
    const y=Math.round(p.y-30+(target.y-18-p.y+30)*u-43*4*u*(1-u))
    b(ink,x-1,y-1,4,4)
    b(gold,x,y,2,2)
    if(phase===i){
      const r=3
      b(ink,x-r-1,y-1,2*r+4,4)
      b(ink,x-1,y-r-1,4,2*r+4)
      b(shine,x-r,y,2*r+2,2)
      b(shine,x,y-r,2,2*r+2)
    }
  }
  const tip=target.y-12+Math.round(2*Math.sin(t*5))
  sprite(c,end-6,tip-9,[
    '.##.......##.','#yy#.....#yy#','#wwy#...#yww#','.#wwy#.#yww#.',
    '..#wwyyyww#..','...#wwyww#...','....#www#....','.....#y#.....','......#......'
  ],{'#':ink,y:gold,w:shine})
  const y=target.y-92
  const key=(x,w,text,down)=>{
    const top=y+(down?2:0)
    panel(c,x,top,w,18,down?'#b1223c':'#24203d',down?shine:gold)
    b(down?'#861931':'#514463',x+3,top+14,w-6,2)
    label(c,text,x+w/2,top+5,shine)
  }
  const stroke=(text,x,y)=>{
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[0,2]])label(c,text,x+dx,y+dy,ink,1,true,false)
    label(c,text,x,y,shine)
  }
  stroke('MANTÉN',center,y-12)
  key(center-46,19,touch?'→':'D',game.aimingRight)
  stroke('+',center-18,y+6)
  key(center-9,55,touch?'SALTAR':'ESPACIO',p.charging)
}
export function renderUI(c,game,t,buttons,hover){
  const {p,mode,muted,record}=game
  const {width,height}=c.canvas
  pauseLayer.canvas.hidden=mode!=='pause'
  if(mode==='celebrate'||mode==='intro')return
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
  if(mode==='title'){
    c.drawImage(title,60,37)
    const y=25
    for(const dir of [-1,1]){
      c.save()
      c.translate(240,y)
      c.scale(dir,1)
      for(let i=0;i<3;i++){
        const width=34-i*9
        b('#34203b',14,i*4-3,width,4)
        b('#ffbc4c',14,i*4-3,width-2,3)
        b('#fff7ab',14,i*4-3,width-2)
        b('#34203b',14+width-2,i*4-3,3,2)
      }
      b('#ffdd83',50,-3,19)
      b('#fff5b4',54,-5,1,5)
      b('#fff5b4',53,-4,3,3)
      c.restore()
    }
    crown(c,240,y)
    button('play',194,99,92,25,'JUGAR')
    for(let side of [-1,1]){
      let x=240+side*(53+Math.round(1.5*Math.sin(t*3)))
      for(let k=-3;k<=3;k++){
        b('#502642',x-4+Math.abs(k),111+k,9-2*Math.abs(k),2)
        b('#ffdb73',x-3+Math.abs(k),111+k,7-2*Math.abs(k))
      }
    }
  }else if(mode==='play'){
    panel(c,8,8,74,22,'#1b1934e8')
    crown(c,23,18)
    label(c,meters(p.y)+' M',56,15)
    if(p.flying){
      panel(c,88,8,90,22,'#1b1934e8')
      label(c,'VUELO',133,15,'#99f6ff')
    }
    if(game.showTutorial&&!p.assisted&&p.on===platforms[0])firstJump(c,game,t)
  }else if(mode==='pause'){
    pauseMenu(c,game.selection)
  }else{
    b('#100f2b94',0,0,width,height)
    c.save()
    c.translate((width-480)/2,(height-270)/2)
    panel(c,133,44,214,188)
    crown(c,240,44)
    label(c,'VICTORIA',240,63,'#ffda7c',2)
    label(c,'CIMA  '+meters(p.y)+' M    RÉCORD  '+record+' M',240,89)
    label(c,p.jumps+(p.jumps===1?' SALTO    ':' SALTOS    ')+Math.floor(p.elapsed/60)+':'+String(Math.floor(p.elapsed%60)).padStart(2,'0'),240,103)
    label(c,'LA CORONA ES TUYA',240,128,'#ffdb7b')
    button('resume',172,153,136,25,'REPETIR')
    button('menu',172,187,136,18,'MENÚ PRINCIPAL')
    c.restore()
  }
  for(const {id,x,y} of buttons){
    if(!icons[id])continue
    panel(c,x,y,21,20,hover===id?'#4c436b':'#1c1936d9')
    sprite(c,x+5,y+5,icons[id==='sound'&&muted?'mute':id],{'#':'#fff0c1'})
  }
}
