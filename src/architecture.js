import {START,platforms} from './climb.js'

// A wing is one continuous run of landings. An exterior turn leads onto
// its roof; the high end of that roof supports the next wing's approach.
// The ceilings and back slopes are scenery. Only terraces in climb.js
// carry the player, with a bright lip on every solid landing.
const plan=[
  // first, last, walls, eaves (altitude), ridge x & altitude, room, roof
  [1,4,179,547,242,251,363,'kitchen','clay'],
  [11,15,12,419,765,350,816,'library','slate'],
  [19,23,180,632,1152,367,1391,'foundry','clay'],
  [30,34,258,622,1773,413,1834,'bells','slate'],
  [37,41,12,558,2139,153,2380,'loggia','clay'],
  [48,54,38,494,2818,91,3066,'clock','slate'],
  [60,64,12,461,3386,92,3708,'chapel','snow'],
  [72,76,15,519,4125,114,4423,'garden','glass'],
  [82,87,10,476,4930,180,5000,'cistern','slate'],
  [90,94,66,526,5359,103,5641,'archive','snow'],
  [100,104,11,549,6070,66,6363,'orrery','copper'],
  [111,116,146,606,6883,225,6953,'stars','slate'],
  [120,124,44,521,7460,170,7684,'shrine','copper']
]
export const wings=plan.map(([first,last,l,r,eaves,ridge,peak,kind,roof],i)=>{
  const floor=platforms[first].y,top=START-eaves
  const exit=platforms[last],landing=platforms[first]
  const end=plan[i+1]?.[0]??129
  const fire=kind==='kitchen'?r-102:kind==='foundry'?l+111:null
  return {first,last,l,r,ridge,rise:peak-eaves,kind,roof,top,floor,h:floor-top,fire,
    entrance:landing,exit,terraces:platforms.slice(last+1,end)}
})
export const roomAt=s=>wings.find(a=>s.id>=a.first&&s.id<=a.last)
export const roofAt=s=>wings.find(a=>a.terraces.includes(s))
export function roofY(a,x){
  const half=x<a.ridge?a.ridge-a.l:a.r-a.ridge
  return a.top-Math.round(a.rise*Math.max(0,1-Math.abs(x-a.ridge)/half))
}
