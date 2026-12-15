import {terrain,START,BREAK_TIME,breakAge,leftAt,missing} from './climb.js'

export function seed(n){
  let a=1000+n
  return max=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return Math.floor(max*a/4294967296)}
}
export function box(c,color,x,y,w=1,h=1){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
}
export function sprite(c,x,y,rows,colors){
  rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(colors[ch])box(c,colors[ch],x+i,y+j)}))
}

const stone=['#17172e','#252640','#363654','#4d4965','#695f77','#937b86','#d4a08b','#ffcf90']
const grass=['#112438','#123f43','#24604e','#468445','#82ad3e','#bbd64d','#ffe68a']
const frost=['#202646','#293e72','#4370ab','#70b8ce','#b1eef0','#d3fffb','#fffde8']
const autumn=['#28203a','#542646','#923049','#c14941','#ea7939','#ffb33f','#ffe379']

function ruin(s){
  const c=document.createElement('canvas').getContext('2d')
  const {w,id,type}=s
  const rand=seed(id*937)
  const altitude=START-s.y
  const vine=altitude>=2458?frost:altitude>=974?autumn:grass
  const b=(...args)=>box(c,...args)
  c.canvas.width=w+40
  c.canvas.height=260
  c.translate(20,40)
  function block(x,y,width,height,k){
    if(width<2)return
    b(stone[0],x,y,width,height)
    b(stone[k],x+1,y+1,width-2,height-3)
    b(stone[k+1],x+1,y+1,width-2)
    b(stone[k+1],x+1,y+1,1,height-3)
    b(stone[Math.max(1,k-1)],x+2,y+height-3,width-2)
    for(let i=0;i<width*.28;i++){
      b(stone[Math.max(1,k+rand(3)-1)],x+1+rand(width-2),y+2+rand(height-4),1+rand(2),1+rand(2))
    }
    if(width>9&&rand(4)===1){
      let dx=x+3+rand(width-7)
      for(let j=0;j<height*.65;j++){
        dx+=rand(3)-1
        b(stone[1],dx,y+j)
        if(j>2)b(stone[k+1],dx+1,y+j)
      }
    }
  }
  function masonry(left,y,width,h,k){
    let x=0
    while(x<width){
      let size=12+rand(12)
      if(width-x<size+6)size=width-x
      block(left+x,y,size,h,k+rand(2))
      x+=size
    }
  }
  function leaf(x,y,t){
    const d=rand(2)?1:-1
    b(vine[Math.max(0,t-1)],x-1,y,3,3)
    b(vine[t],x-1,y,3,2)
    b(vine[t+1],x+d,y)
    b(vine[t],x+d*2,y-1)
  }
  function bush(x,y,r){
    for(let i=0;i<r*3;i++){
      const dx=rand(2*r)-r
      const dy=Math.floor(Math.sqrt(r*r-dx*dx)*.72)
      const z=rand(dy+1)
      b(vine[0],x+dx-1,y-z,4,z+3)
    }
    for(let i=0;i<r*4;i++){
      const dx=rand(2*r)-r
      const dy=Math.floor(Math.sqrt(r*r-dx*dx)*.72)
      const z=rand(dy+1)
      leaf(x+dx,y-z,Math.min(5,Math.floor(z/r*5)+rand(2)))
    }
  }
  const tower=['tower','gate'].includes(type)
  const pillar=type==='pillar', ferry=type==='ferry',crack=type==='crack'
  const mid=Math.floor(w/2)
  function jewel(u,v,color){
    for(let i=-5;i<=5;i++){
      const n=6-Math.abs(i)
      b('#271b35',u-n,v+i,2*n+1)
      b(i<1?'#e1a361':'#985d49',u-n+1,v+i,2*n-1)
      if(n>2)b('#382443',u-n+2,v+i,2*n-3)
      if(n>3)b(color,u,v+i)
    }
  }
  if(type==='buttress'){
    const edge=s.dir<0?w-4:0
    for(let y=0;y<s.depth;y+=9)masonry(0,y,w,9,2+rand(2))
    for(let y=0;y<s.depth;y+=12){
      block(edge,y,4,12,4)
      b('#efb86d',edge+1,y+1,2,10)
      b('#ffe7ac',edge+1,y+1,1,6)
    }
    for(const y of [0,20,115,137]){
      masonry(0,y,w,7,4)
      b('#e5b274',1,y+1,w-2)
    }
    const u=mid+s.dir
    b('#21172f',u-9,28,19,66)
    b('#701e37',u-8,28,17,65)
    b('#aa253b',u-5,28,10,62)
    for(const dx of [-7,7])b('#ffc663',u+dx,28,1,62)
    for(let i=0;i<10;i++){
      b('#721d36',u-9+i,93+i,19-2*i)
      b('#ffb956',u-8+i,90+i)
      b('#ffb956',u+8-i,90+i)
    }
    jewel(u,57,'#ffef9e')
    b('#ffce74',u,45,1,25)
    b('#ffe7ac',u-6,57,13)
    for(let j=0;j<w;j++)leaf(rand(w-4)+2,rand(14),1+rand(4))
    if(id>=0){
      b(vine[1],0,0,w,3)
      b(vine[5],0,0,w,1)
    }
    return c.canvas
  }
  for(const [i,row] of s.hull.entries()){
    const x=row.left,width=row.right-x,y=row.top,h=row.bottom-y
    if(i===0){
      masonry(x,y,width,h,4)
      b(stone[6],1,1,w-2)
      b(stone[1],0,9,w)
    }else if(tower&&i===2){
      for(let j=0;j<h;j+=11)masonry(x,y+j,width,Math.min(11,h-j),2)
      for(let u=x+8;u<x+width-12;u+=31){
        const top=25+rand(4)
        b(stone[0],u,top,10,32)
        b(stone[0],u+2,top-3,6,3)
        b(stone[0],u+4,top-5,2,2)
        b(stone[4],u-1,top,1,32)
        b(stone[1],u+2,top+2,2,29)
        b(stone[4],u-2,top+32,14,2)
        if(id>=10){
          b('#d56140',u+4,top+5,3,18)
          b('#ffce66',u+4,top+7,2,13)
          b(stone[1],u,top+14,9,2)
        }
      }
      const shade=c.createLinearGradient(0,20,0,y+h)
      shade.addColorStop(0,'#14193200')
      shade.addColorStop(1,'#111831d9')
      b(shade,x,y,width,h)
    }else if(pillar&&i===2){
      for(let j=0;j<h;j+=8){
        block(x,y+j,width,8,3)
        b(stone[5],x+3,y+j+1,2,6)
        b(stone[1],x+width-6,y+j+1,3,7)
      }
    }else{
      masonry(x,y,width,h,i===1?3:i<4?2:1)
      if(i===1)b(stone[1],x,y,width)
    }
  }
  if(pillar)jewel(mid,17,'#ffe2a1')
  if(type==='isle'||type==='crown')jewel(mid,16,vine===frost?'#86f9ff':'#ffe681')
  if(type==='bridge'){
    for(const u of [6,w-9]){
      b('#38243a',u-1,6,5,9)
      b('#b3734d',u,6,3,8)
      b('#ffcf89',u,7,3)
      b('#6c4046',u+1,10)
    }
    for(let j=8;j<w-8;j++){
      const y=16+Math.round(Math.sin(Math.PI*(j-8)/(w-16))*9)
      b('#25192e',j,y,1,3)
      b(j%3?'#ae754f':'#e0af78',j,y)
    }
  }
  if(ferry){
    jewel(mid,14,'#8efffd')
    for(let j=0;j<4;j++){
      b('#c79365',mid-8-j*2,12-j,2,2)
      b('#c79365',mid+7+j*2,12-j,2,2)
    }
  }
  if(type==='ice'){
    // A continuous polished lip distinguishes slippery shelves from snowy stone.
    b('#15284d',0,0,w,10)
    b('#326eb2',1,1,w-2,7)
    for(let x=1;x<w-1;x++){
      const facet=(x*3+id)%17
      b(facet<6?'#86eaff':'#45c7e9',x,1,1,3+rand(3))
      b('#aeffff',x,1,1,1+rand(2))
      if(facet<4)b('#e6ffff',x,3+facet)
    }
    b('#f1ffff',0,0,w)
    for(let x=3;x<w-2;x+=4+rand(6)){
      const len=4+rand(12)
      b('#17325a',x-2,7,5,4)
      b('#3e95d8',x-1,6,3,len)
      b('#79e4ff',x,5,1,len+4)
      b('#e5ffff',x-1,7,1,Math.floor(len*.6))
    }
    return c.canvas
  }
  if(w<=22&&!crack){
    b('#f9b350',1,1,w-2,2)
    b('#fff5b4',0,0,w)
    b('#ffdc71',1,3,2,3)
    b('#ffdc71',w-3,3,2,3)
    return c.canvas
  }
  for(let x=2;x<w;x+=3+rand(12)){
    let len=4+rand(9)
    if(crack||ferry||type==='bridge')len=4+rand(6)
    else if(rand(4)===0)len+=12+rand(21)
    for(let y=2;y<len;y++){
      const u=x+Math.round(Math.sin(y*.32))
      b(vine[1],u,y,1,2)
      if(rand(3)===0)leaf(u,y,1+rand(3))
    }
  }
  if(type==='gate'){bush(8,-1,22);bush(26,-2,14);bush(77,0,9)}
  for(let x=2;!crack&&x<w-2;x+=16+rand(32)){
    if(rand(2))bush(x,-1,3+rand(6))
  }
  for(let x=0;x<w;x++){
    b(vine[1],x,0,1,2+rand(4))
    b(vine[3+rand(2)],x,0,1,1+rand(3))
    b(vine[5+rand(2)],x,0)
    if((!crack||w>22)&&rand(3)===0){
      const len=1+rand(5)
      b(vine[3+rand(2)],x,-len,1,len)
      b(vine[5],x+1,-len-1)
      if(rand(6)===0){
        const color=['#ff857e','#fff4ba','#ffc34b'][rand(3)]
        b(color,x-1,-len-2,3)
        b(color,x,-len-3,1,3)
        b('#ffe354',x,-len-2)
      }
    }
  }
  if(crack){
    b('#843648',0,0,w,4)
    b('#f26b3c',0,0,w,2)
    b('#ffda82',0,0,w)
    for(const u of [Math.floor(w*.25),Math.floor(w*.65)]){
      for(let j=0;j<15;j++){
        const dx=u+Math.round(Math.sin(j*.76)*1.6)+Math.floor(j/6)
        b('#211833',dx-1,j,3)
        b('#f2884b',dx,j)
        if(j>5&&j<10)b('#462439',dx+j-5,j)
      }
    }
  }
  return c.canvas
}
const art=new Map(terrain.map(s=>[s,ruin(s)]))

export function drawPlatform(c,s,p){
  const x=Math.round(leftAt(s,p.elapsed)),y=s.y
  if(s.type==='ice'){
    const u=(p.elapsed*.68+s.id*.31)%1
    if(u<.5){
      const dx=x+Math.round(s.w*(u*1.6+.1))
      const r=Math.round(3*Math.sin(u*2*Math.PI))
      box(c,'#eeffff',dx-r,y-2,2*r+1)
      box(c,'#eeffff',dx,y-2-r,1,2*r+1)
    }
    if(p.on===s&&Math.abs(p.slide)>15){
      for(let j=0;j<5;j++){
        const f=(j*.2+p.elapsed*3)%1
        box(c,'#cbfaff',p.x-p.slide*f*.3,y-1-Math.sin(f*3)*4,2,1)
      }
    }
  }
  if(s.travel){
    // Drifting sparks mark the moving keystone.
    for(let i=0;i<5;i++){
      const phase=(p.elapsed*1.1+i*.2)%1
      const u=x+s.w/2+Math.sin(phase*5+i)*phase*12
      c.globalAlpha=1-phase
      box(c,'#adfffe',u,y+20+phase*12,2,2)
    }
    c.globalAlpha=1
  }
  if(s.type==='crack'){
    const age=breakAge(p,s)
    if(missing(p,s)){
      const fall=age-BREAK_TIME
      if(fall<.55){
        c.globalAlpha=1-fall/.55
        for(let i=0;i<s.w;i+=5){
          const dx=i-s.w/2
          box(c,i%2?stone[2]:stone[4],x+i+dx*fall,y+(190+i%7*29)*fall*fall,4,6)
        }
        c.globalAlpha=1
      }
      return
    }
    if(age>=0&&age<BREAK_TIME){
      const shake=Math.round(Math.sin(age*62)*age*2)
      c.drawImage(art.get(s),x-20+shake,y-40)
      for(let i=0;i<age*8;i++)box(c,'#ffb873',x+4+(i*11)%(s.w-8),y+13+(age*34+i*3)%14,2,2)
      return
    }
  }
  c.drawImage(art.get(s),x-20,y-40)
}

export function banner(c,x,y,t){
  const b=(...args)=>box(c,...args)
  b('#261b33',x-2,y-66,4,66)
  b('#a85b3e',x-1,y-66,2,65)
  b('#ffd279',x,y-66,1,65)
  for(let i=-5;i<=5;i++){
    const w=3-Math.floor(Math.abs(i)*.6)
    b('#603145',x-w-1,y-68+i,2*w+2)
    b(i>2?'#ee9235':'#ffd765',x-w,y-68+i,w*2)
  }
  b('#fff5b0',x-1,y-71,1,5)
  for(let i=0;i<43;i++){
    const h=y-62+Math.round((1-Math.exp(-i/9))*(2.5*Math.sin(i/6-t*3)+i/11))
    const u=x-i-2,edge=Math.max(0,i-29)
    let k=Math.floor(Math.sin(i/6-t*3+1)*1.6)+2
    for(let j=0;j<25;j++){
      if(j>=12-Math.floor(edge*.8)&&j<=12+Math.floor(edge*.8)&&edge>0)continue
      let col=['#7b1635','#ac1b38','#d52a3e','#f64138'][k]
      if(j===1||j===22||i===2)col='#ffa33e'
      if(j===24||j===0)col='#651731'
      const dx=Math.abs(i-16),dy=Math.abs(j-12)
      if(dx+dy===7 || dx+dy===8 || (dx<=1&&dy<5) || (dy===0&&dx<=10))col='#ffdc78'
      b(col,u,h+j)
    }
  }
  for(const z of [65,36,9,5])b('#ffc663',x-3,y-z,6,2)
}
