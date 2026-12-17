// Six eighth notes to a bar. The camera, gilding and downbeat all count
// from the first view of the bridge, independently of the audio device.
export const pulse=.27
export const coronationBeat=12*pulse
export const titleDelay=coronationBeat+3*pulse

// Two bars per harmony. The parts are written from the low string up
// through the harp to the answering melody [eighth, MIDI key, duration].
const harmony={
  G: [43,50,55,59,62,69],  Df:[42,50,54,57,62,64],
  Em:[40,47,52,55,59,66],  C: [36,43,52,55,59,64],
  Am:[45,52,57,60,64,71],  D: [38,45,50,54,57,64],
  Bm:[35,42,50,54,57,62],  B: [35,42,51,54,57,63],
  Gd:[38,43,50,55,59,62],  Ce:[40,48,52,55,60,67],
  F: [41,48,53,57,60,67],  Ds:[38,45,50,55,57,64]
}
const phrases=[
  // The promise. The held high D answers three descending notes.
  ['G', [[0,74,4],[5,71,2],[7,69,2],[9,67,3]]],
  ['Df',[[0,66,5],[6,62,2],[8,64,1],[9,66,2]]],
  ['Em',[[0,67,4],[4,71,2],[6,76,3],[9,74,2]]],
  ['C', [[0,71,3],[3,69,2],[5,67,5]]],
  ['Am',[[2,64,1],[3,67,2],[5,69,4],[10,71,1]]],
  ['Bm',[[0,74,4],[4,73,2],[6,71,3],[9,66,2]]],
  ['C', [[0,64,2],[2,67,1],[3,72,5],[8,71,2],[10,67,1]]],
  ['Ds',[[0,69,6],[7,66,2],[9,62,2]]],
  // A lower, more intimate reply in E minor.
  ['Em',[[0,59,3],[4,62,2],[6,64,5]]],
  ['Bm',[[0,66,4],[4,64,1],[5,62,4]]],
  ['C', [[1,60,2],[3,64,2],[5,67,4],[9,71,2]]],
  ['G', [[0,69,2],[2,67,6],[9,62,2]]],
  ['Am',[[0,60,4],[4,59,2],[6,57,4]]],
  ['C', [[3,55,2],[5,60,2],[7,62,2],[9,64,3]]],
  ['B', [[0,66,5],[6,63,3],[9,59,2]]],
  ['Em',[[0,64,7]]],
  // The open sky. The flute climbs over a moving inner string part.
  ['Ce',[[0,67,3],[3,72,3],[6,76,3],[10,74,1]]],
  ['G', [[0,71,5],[5,69,1],[6,67,3],[9,71,2]]],
  ['F', [[0,72,4],[4,69,2],[6,65,3],[9,67,2]]],
  ['C', [[0,64,5],[7,67,2],[9,72,2]]],
  ['Am',[[0,76,5],[5,74,1],[6,72,4],[10,71,1]]],
  ['Em',[[0,71,3],[4,67,2],[6,64,5]]],
  ['C', [[0,67,2],[2,69,1],[3,71,3],[6,72,4],[10,76,1]]],
  ['D', [[0,74,8],[9,69,2]]],
  // Return on the harp. Leave a breath before the theme starts again.
  ['G', [[0,74,4],[4,71,2],[6,69,2],[8,67,3]]],
  ['Df',[[0,66,5],[7,69,2],[9,74,2]]],
  ['Em',[[0,76,4],[4,74,1],[5,71,4],[10,67,1]]],
  ['Bm',[[0,66,3],[3,62,6]]],
  ['C', [[0,64,3],[3,67,2],[6,72,5]]],
  ['Am',[[0,71,2],[2,69,3],[6,64,4]]],
  ['Gd',[[0,62,3],[3,67,5],[9,71,2]]],
  ['D', [[0,69,5],[5,66,3]]]
]
const picking=['0.134.2.31..','0.2.13.4.3.1','01.234..2.1.','0..31.24..3.']
function arrange(){
  const events=[]
  const add=(voice,at,key,length,level)=>events.push({voice,at:at*pulse,key,length:length*pulse,level})
  for(const [i,[name,melody]] of phrases.entries()){
    const start=i*12,chord=harmony[name],section=Math.floor(i/8)
    const part=['flute','viola','flute','harp'][section]
    const swell=[1,.72,1.08,.78][section]
    add('strings',start,chord[0]-12,12,.048*swell)
    add('strings',start+.08,chord[2],11,.031*swell)
    if(section!==1)add('strings',start+.24,chord[3],11,.025*swell)
    if(section===2){
      add('viola',start,chord[1],5,.035)
      add('viola',start+6,chord[2],5,.031)
    }
    const pattern=picking[(i+section)%picking.length]
    for(let j=0;j<12;j++){
      if(pattern[j]==='.'||(section===1&&j%3===1))continue
      const accent=j%6===0?1:j%3===0 ? .81 : .59
      add('harp',start+j+(j%3===1 ? .036 : 0),chord[Number(pattern[j])],7,.057*accent*swell)
    }
    for(const [offset,key,length] of melody){
      add(part,start+offset,key,part==='harp'?9:length,part==='harp' ? .076 : .058*swell)
    }
    if(i%4===2||i===15)add('glass',start+9,chord[4]+12,9,.017)
  }
  return {events:events.sort((a,b)=>a.at-b.at),duration:phrases.length*12*pulse}
}
export const ascent=arrange()

// The farewell starts when the elder sits down. The bridge starts a new
// measure at the cut to daylight, regardless of how long the player read.
function cue(notes){
  return notes.map(([voice,beat,key,length,level])=>({voice,at:beat*pulse,key,length:length*pulse,level}))
    .sort((a,b)=>a.at-b.at)
}
export const farewell={events:cue([
  ['strings',0,36,13,.047],['strings',1,55,12,.037],
  ['harp',0,48,9,.068],['harp',2,55,8,.047],['harp',4,64,7,.051],
  ['viola',3,62,3,.047],['viola',6,67,6,.06],['glass',9,76,8,.019]
])}
const opening=cue([
  ['strings',0,38,12,.07],['strings',0,57,12,.048],
  ['strings',2,62,10,.038],['strings',5,66,7,.045],
  ['flute',0,69,4,.065],['flute',4,71,2,.064],['flute',6,69,2,.076],['flute',8,74,4,.08],
  ['viola',0,55,6,.047],['viola',6,54,6,.069],
  ...[38,45,50,57,62,64,66,69,74,76,78].map((key,i)=>['harp',i,key,8,.042+i*.003]),
  ['glass',8,81,6,.024],['glass',10,86,6,.025],
  // The G chord lands with the crown. The chime lingers above the first phrase.
  ['glass',12,79,16,.077],['glass',12,67,18,.06],['glass',12.22,86,11,.028],
  ['strings',11.4,43,11,.074],['strings',11.6,67,10,.051],['strings',11.7,71,9,.041],
  ['viola',12,55,8,.076],['harp',12,55,11,.083],['harp',12.1,62,10,.071],
  ['harp',12.2,71,8,.054],['harp',12.3,79,8,.056]
])
export const dawn={events:opening}

// Short, sparse phrases under the first steps and the elder's voice.
export const crypt={
  duration:96*pulse,
  events:[40,36,43,38].flatMap((key,i)=>{
    const at=i*24*pulse
    const notes=[[59,64,67],[60,64,71],[62,67,71],[57,62,66]][i]
    return [
      {voice:'strings',at,key,length:6,level:.034},
      ...notes.map((n,j)=>({voice:'harp',at:at+[1,7,10][j]*pulse,key:n,length:3.4,level:.033-j*.005}))
    ]
  })
}
