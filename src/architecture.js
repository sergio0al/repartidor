import {START,platforms} from './climb.js'

// Wings are cut into a shared curtain wall. The two pitched roofs and the
// glasshouse are exposed to the sky; elsewhere the next floor is the ceiling.
// first and last landing, inner wall faces, vault height above the gate, use.
const plan=[
  [1,4,172,547,242,'kitchen'],
  [11,15,0,424,765,'library'],
  [19,23,176,640,1152,'foundry'],
  [30,34,250,640,1773,'bells'],
  [37,41,0,640,2139,'loggia'],
  [48,54,24,497,2818,'clock'],
  [60,64,0,467,3386,'chapel'],
  [72,76,0,527,4125,'garden'],
  [82,87,0,482,4930,'cistern'],
  [90,94,58,530,5359,'archive'],
  [100,104,0,552,6070,'orrery'],
  [111,116,137,611,6883,'stars'],
  [120,124,39,525,7460,'shrine']
]
const roofs={
  kitchen:['clay',251,363],
  garden:['glass',258,4288],
  shrine:['copper',186,7684]
}
export const wings=plan.map(([first,last,l,r,eaves,kind],i)=>{
  const entrance=platforms[first],exit=platforms[last],floor=entrance.y,top=START-eaves
  const [roof,ridge,peak]=roofs[kind]??[null,(l+r)/2,eaves]
  const end=plan[i+1]?.[0]??129
  const fire=kind==='kitchen'?r-102:kind==='foundry'?l+111:null
  return {first,last,l,r,ridge,rise:peak-eaves,kind,roof,top,floor,h:floor-top,fire,
    entrance,exit,terraces:platforms.slice(last+1,end)}
})
export const roomAt=s=>wings.find(a=>s.id>=a.first&&s.id<=a.last)
export const roofAt=s=>wings.find(a=>a.terraces.includes(s))
export function roofY(a,x){
  const half=x<a.ridge?a.ridge-a.l:a.r-a.ridge
  const t=Math.max(0,1-Math.abs(x-a.ridge)/half)
  return a.top-Math.round(a.rise*(a.roof==='glass'?Math.sqrt(t*(2-t)):t))
}
