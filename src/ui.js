import {box,sprite} from './stone.js'
import {meters} from './climb.js'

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
 '.':'00000000000404','+':'0004041f040400'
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
 C:['00111111','01100111','11000001','11000000','11000000','11000000','11000000','11000001','01100011','00111110'],
 I:['1111','0110','0110','0110','0110','0110','0110','0110','0110','1111'],
 M:['111000111','011101110','011101110','011111110','011010110','011010110','011000110','011000110','011000110','111000111'],
 A:['00011000','00111000','00111100','00101100','01101100','01000110','01111110','11000110','11000110','11100111'],
 E:['1111111','0110011','0110001','0110100','0111100','0110100','0110001','0110001','0110011','1111111'],
 T:['11111111','11011011','10011001','00011000','00011000','00011000','00011000','00011000','00011000','00111100'],
 R:['11111100','01100110','01100011','01100011','01100110','01111100','01101100','01100110','01100110','11100011'],
 N:['11100111','01100010','01110010','01111010','01011010','01011110','01001110','01000110','01000110','11100010']
}
function logo(){
  const c=document.createElement('canvas').getContext('2d')
  c.canvas.width=360
  c.canvas.height=52
  const word='CIMA ETERNA'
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
const title=logo()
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
export function renderUI(c,game,t,buttons,hover){
  const {p,mode,muted,record,touch}=game
  const {width,height}=c.canvas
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
      label(c,'VUELO  F2',133,15,'#99f6ff')
    }
    if(p.down&&!p.wake&&p.impact<=.05){
      const txt=touch?'TOCA UNA FLECHA PARA LEVANTARTE':'A / D / W / S   LEVANTARSE'
      panel(c,210,316,220,23,'#1c1732ee','#e3b579')
      label(c,txt,320,324,'#ffecad')
    }else if(!touch&&!p.assisted&&p.jumps===0&&p.on&&!p.charging&&!p.walk){
      panel(c,145,329,350,19,'#1c1732e8','#e3b579')
      label(c,'A/D  MOVER     ESPACIO  CARGAR Y SOLTAR',320,335)
    }
  }else{
    b('#100f2b94',0,0,width,height)
    c.save()
    c.translate((width-480)/2,(height-270)/2)
    panel(c,133,44,214,188)
    crown(c,240,44)
    const win=mode==='win', lost=mode==='lost'
    label(c,lost?'HAS PERDIDO':win?'VICTORIA':'PAUSA',240,63,lost?'#ff8466':'#ffda7c',2)
    label(c,(lost?'MÁXIMA  ':win?'CIMA  ':'ALTURA  ')+(lost?p.peak:meters(p.y))+' M    RÉCORD  '+record+' M',240,89)
    label(c,p.jumps+(p.jumps===1?' SALTO    ':' SALTOS    ')+Math.floor(p.elapsed/60)+':'+String(Math.floor(p.elapsed%60)).padStart(2,'0'),240,103)
    if(lost)label(c,touch?'VUELVE A INTENTARLO':'ESPACIO PARA REINTENTAR',240,128,'#ffdb7b')
    else if(win)label(c,'LA CORONA ES TUYA',240,128,'#ffdb7b')
    else{
      label(c,touch?'FLECHAS PARA MOVERTE':'A / D O FLECHAS PARA MOVERTE',240,122,'#d7ccef')
      label(c,touch?'MANTÉN SALTAR PARA CARGAR':'MANTÉN ESPACIO PARA CARGAR',240,135,'#d7ccef')
    }
    button('resume',172,153,136,25,lost?'REINTENTA':win?'REPETIR':'SEGUIR')
    if(!win&&!lost)button('reset',172,183,136,18,'REINICIAR')
    button('menu',172,win||lost?187:206,136,18,'MENÚ PRINCIPAL')
    c.restore()
  }
  for(const {id,x,y} of buttons){
    if(!icons[id])continue
    panel(c,x,y,21,20,hover===id?'#4c436b':'#1c1936d9')
    sprite(c,x+5,y+5,icons[id==='sound'&&muted?'mute':id],{'#':'#fff0c1'})
  }
}
