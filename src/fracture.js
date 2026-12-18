import {BREAK_TIME,RESTORE_TIME} from './climb.js'
import {box,glow,stamp,tile} from './pixels.js'

const fallTime=.78,buildTime=1.05,sealTime=.32
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>t*t*(3-2*t)
const gold='#ffc267',light='#fff9cd',ember='#ff7734'

// Use the very same zigzags for the painted cracks and the broken edges.
export function faultX(start,y,w){
  if(start===Math.floor(w*.25)||start===Math.floor(w*.65)){
    return start+Math.round(Math.sin(y*.76)*1.6)+Math.floor(y/6)
  }
  // Secondary cracks split the wider stones against the main grain.
  return start+Math.round(Math.sin(y*.9+start)*1.3)-Math.floor(y/8)
}

// Cut the finished ledge once, including its bevel, flowers and chipped
// corners. Wide blocks separate again along the horizontal mortar course.
function cutStone(image,w,rand){
  const pieces=[],cuts=[0]
  for(const end of [Math.floor(w*.25),Math.floor(w*.65),w]){
    const start=cuts.at(-1),count=Math.max(1,Math.round((end-start)/10))
    for(let i=1;i<=count;i++)cuts.push(start+Math.round((end-start)*i/count))
  }
  for(let i=1;i<cuts.length;i++){
    const left=cuts[i-1],right=cuts[i],x=Math.floor((left+right)/2)
    const joint=right-left>=7?7+rand(3):null
    for(const lower of joint?[false,true]:[false]){
      const top=lower?joint:-10,bottom=lower?18:joint??18
      const y=lower?11:joint?3:6
      const sprite=tile(20,c=>{
        for(let row=top;row<bottom;row++){
          const a=left===0?-8:faultX(left,row,w)
          const b=right===w?w+8:faultX(right,row,w)
          c.drawImage(image,20+a,40+row,b-a,1,a-x,row-y,b-a,1)
        }
      })
      const side=x<w/2?-1:1,offset=x-w/2
      pieces.push({x,y,sprite,lower,side,
        vx:offset*1.6+side*(12+rand(26)),vy:lower?rand(35):-(18+rand(40)),
        spin:side*(2+rand(50)/10),lift:44+rand(37),delay:rand(17)/100})
    }
  }
  return {pieces,seams:cuts.slice(1,-1)}
}

function glint(c,x,y,r){
  box(c,gold,x-r,y,2*r+1)
  box(c,gold,x,y-r,1,2*r+1)
  box(c,light,x,y)
}

function warning(c,image,w,seams,chips,t){
  const tremor=Math.round(Math.sin(t*56)*t*t*1.6)
  c.translate(tremor,0)
  c.drawImage(image,-20,-40)
  const pulse=.5+.5*Math.sin(13*t+15*t*t)
  for(const [i,x] of seams.entries()){
    const depth=Math.floor(15*clamp((t-.05*(i%3))*1.5))
    if(!depth)continue
    glow(c,x,6,12,ember,t*(.22+.36*pulse))
    for(let row=0;row<depth;row++){
      const u=faultX(x,row,w)
      box(c,'#301425',u-1,row,3)
      box(c,t>.68||row===depth-1?light:gold,u,row)
      if(t>.55&&row%3!==1)box(c,ember,u+1,row)
    }
    if(t>.8)glint(c,x,0,1+Math.round(pulse))
  }
  for(const chip of chips){
    const age=t-chip.delay
    if(age>0&&age<.28)box(c,chip.ink,chip.x+chip.vx*age*.25,12+180*age*age,2,2)
  }
}

function scatter(c,pieces,chips,t){
  const alpha=c.globalAlpha
  for(const p of pieces){
    const age=Math.max(0,t-p.delay*.22)
    c.globalAlpha=alpha*clamp((fallTime-t)/.32)
    stamp(c,p.sprite,p.x+p.vx*age,p.y+(p.vy+225*age)*age,p.spin*age)
  }
  for(const chip of chips){
    const x=chip.x+t*chip.vx,y=chip.y+(chip.vy+190*t)*t
    c.globalAlpha=alpha*clamp((.55+chip.delay*.21-t)*4)
    box(c,'#312237',x-1,y,chip.size+1,chip.size+1)
    box(c,chip.ink,x,y,chip.size,chip.size)
    if(t<.23)box(c,light,x,y)
  }
}

function rebuild(c,pieces,chips,t){
  const alpha=c.globalAlpha
  for(const p of pieces){
    // The lower course locks in first. Keep the walking edge visibly
    // separated until physics releases the slab, even if a player blocks it.
    const start=p.delay+(p.lower?0:.14)
    const rise=clamp((t-start)/(.8+(p.lower?0:.2)-start))
    if(!rise)continue
    const loose=1-smooth(rise)
    const x=p.x+p.vx*.48*loose+p.side*(p.lower?0:1)
    const y=p.y+p.lift*loose+(p.lower?0:2)
    c.globalAlpha=alpha*clamp(rise*3)
    glow(c,Math.round(x),Math.round(y),12,gold,.34)
    c.globalAlpha*=.8
    stamp(c,p.sprite,x,y,p.spin*loose*.41)
    if(rise>.22)glint(c,x,y-3,rise>.76?1:0)
  }
  c.globalAlpha=alpha
  for(const chip of chips){
    const f=clamp((t-chip.delay*.4)*1.65)
    if(f===0||f===1)continue
    const x=chip.x+chip.vx*(1-f)*.32
    const y=chip.y+(1-f)*(29+chip.size*10)
    glint(c,x,y,chip.size===2&&f>.55?1:0)
  }
}

// The same clock drives contact, collapse and assembly. No frame counters
// or wall timers, so pausing or leaving the camera cannot desynchronise them.
export function fracture(s,image,rand){
  const {w}=s
  const {pieces,seams}=cutStone(image,w,rand)
  const colors=['#9c7d80','#e5a56a',gold,ember,'#655574']
  const chips=Array.from({length:8+Math.floor(w/4)},()=>({
    x:rand(w),y:rand(14),vx:rand(181)-90,vy:rand(116)-93,
    size:1+rand(2),ink:colors[rand(colors.length)],delay:rand(96)/100
  }))
  return (c,x,y,age)=>{
    if(age<0||age>=RESTORE_TIME+sealTime)return false
    const fall=age-BREAK_TIME,remaining=RESTORE_TIME-age
    if(fall>=fallTime&&remaining>buildTime)return true
    c.save()
    c.translate(x,y)
    c.imageSmoothingEnabled=false
    if(fall<0)warning(c,image,w,seams,chips,age/BREAK_TIME)
    else if(fall<fallTime)scatter(c,pieces,chips,fall)
    else if(remaining>0)rebuild(c,pieces,chips,1-remaining/buildTime)
    else{
      c.drawImage(image,-20,-40)
      const t=-remaining/sealTime
      c.globalAlpha*=1-t
      box(c,light,0,0,w,2)
      for(const u of seams)glow(c,u,3,14,gold,.6)
      for(const side of [-1,1])glint(c,w/2+side*t*w/2,-1-t*6,2)
    }
    c.restore()
    return true
  }
}
