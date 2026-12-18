import {hammerRate,organRate} from './acoustics.js'

// Eight bars per line. Scale degrees a, b and c are the tenth, eleventh
// and twelfth. A dash sustains the previous note and a dot is a rest.
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10]
const dorian=[0,2,3,5,7,9,10],lydian=[0,2,4,6,7,9,11],mixolydian=[0,2,4,5,7,9,10]
const plucks={lute:4,harp:8,glass:10,bell:13}
const solos={lute:.084,harp:.078,glass:.052,bell:.046,flute:.053,viola:.052,organ:.043,horn:.055}

function song({root,scale,pulse,lead,reply,picking,drums='',phrases}){
  const meter=picking.length,events=[]
  const pitch=degree=>root+scale[(degree-1)%7]+12*Math.floor((degree-1)/7)
  const add=(voice,at,key,length,level)=>{
    events.push({voice,at:at*pulse,key,length:length*pulse,level})
  }
  // The climb can take several minutes per zone. Develop one theme over
  // 48 bars, with a quiet middle and a fuller return to the opening melody.
  const [a,b,c]=phrases
  const form=[a,b,a,c,b,a]
  for(const [section,[bass,tune]] of form.entries()){
    const bars=tune.split(' ')
    const variation=section===2||section===4
    const solo=variation?reply:lead
    const quiet=section===3
    const backing=drums?'lute':'harp'
    for(const [bar,notes] of bars.entries()){
      const start=(section*8+bar)*meter,degree=Number(bass[bar])
      const chord=[0,4,7,9,11].map(offset=>pitch(degree+offset)-24)
      add('strings',start,chord[0],meter,.038)
      add('strings',start+.08,chord[3],meter-.4,quiet ? .015 : .023)
      if((variation||section===5)&&bar!==7)add('strings',start+.17,chord[4],meter-.8,.015)
      for(let j=0;j<meter;j++){
        const at=start+j,slot=picking[j]
        if(slot!=='.'&&(!quiet||j%2===0)){
          const index=variation&&slot==='2'?4:Number(slot)
          const gain=(j===0 ? .054 : .036)*(solo==='glass'||quiet ? .73 : 1)
          add(backing,at+(j%2)*.035,chord[index],plucks[backing],gain)
        }
        if(!quiet&&drums[j]==='X')add('drum',at,36,1.8,.076)
        if(!quiet&&drums[j]==='x')add('drum',at,45,1,.038)
        const note=parseInt(notes[j],16)
        if(!note)continue
        let held=1
        while(notes[j+held]==='-')held++
        const key=pitch(note)
        add(solo,at,key,plucks[solo]??(held-.12),solos[solo]*(j===0?1:.86)*(quiet ? .78 : 1))
        if(solo==='glass'&&held>=2&&j+2<meter)add('harp',at+2,key-12,7,.029)
      }
      if(variation&&bar%2===0)add('glass',start+meter-2,chord[4]+12,8,.018)
      if(section===5&&bar%2===0)add('bell',start,chord[2]+12,plucks.bell,.015)
    }
  }
  return {events:events.sort((a,b)=>a.at-b.at),duration:form.length*8*meter*pulse}
}

export const zoneScores={
  // Copper and stone. The hammer and drum share a pulse.
  bastion:song({
    root:62,scale:mixolydian,pulse:1/(8*hammerRate),lead:'lute',reply:'horn',
    picking:'0.132.41',drums:'X..xX.x.',
    phrases:[
      ['14157145','3.5356-5 8--65-4. 3.5321-. 2---.12. 4.6476-4 5-38--5. 645342-. 2---5...'],
      ['64117541','6-8.a-86 4---6-8. 5.3.1-35 8--5.3.. 7.42-4-7 9-5.2-5. 4-68.654 3-----..'],
      ['17415645','1---.3-5 4-2--7-. 6---4--. 3-----.. 2-5.7-5. 8---6--. 4--.6-4. 5---.2..']
    ]
  }),
  // High winds and a regular pendulum under the flute.
  wind:song({
    root:62,scale:dorian,pulse:.25,lead:'flute',reply:'viola',picking:'0.3.1.3.',
    phrases:[
      ['12451325','8--.789a 9--.6-4. 6---8-6. 5-----.. 3-5--4-3 5-37--5. 6---49-6 5----...'],
      ['71643541','7--4.2-4 5---8-.5 6-8--a9. 8--.6-4. 3---5-7. 9-7.5--2 4-6-4--. 3----...'],
      ['14517425','3---1--. 4--.6--. 5----.72 1-----.. 2--4--7. 8---6--. 4-6--9-. 5----...']
    ]
  }),
  // A rising third for the ice, the glasshouse and the water below it.
  gardens:song({
    root:62,scale:lydian,pulse:.26,lead:'glass',reply:'flute',picking:'023.41..',
    phrases:[
      ['12456125','1-3.5-89 a--.9-6. 8-6.4-2. 5----... 6-8.a-c- a--.8-5. 4-6.9-4. 5-----..'],
      ['61453251','8---6-3. 5-3--5-8 6--4.6-8 9----... 7-5.3-5. 4---9-6. 7--9.7-5 8----...'],
      ['35216425','3--.5--. 2---7--. 6---4--. 3-----.. 1---3--. 4--.6--. 9---6--. 5-----..']
    ]
  }),
  // The arch of the first phrase mirrors its notes in reverse order.
  echoes:song({
    root:59,scale:minor,pulse:.302,lead:'viola',reply:'harp',picking:'0..3.2.1',
    phrases:[
      ['16355361','8--.3-5. 6---1--- 3-7--5-. 2----... 2----... 5-7--3-. 1---6--- 5-3.8---'],
      ['13647251','1---35-3 7--5-3.. 6-8-6--4 4--1-4.. 2---47-4 6--4-2.. 5-2-3--2 1-----..'],
      ['64135741','6---.8-- 4--.6--- 5----.31 3-----.. 2--.5-7. 4---2--- 1---4-6. 5-----..']
    ]
  }),
  // The sanctuary organ now belongs to the whole final stretch.
  summit:song({
    root:62,scale:major,pulse:1/(2*organRate),lead:'horn',reply:'organ',picking:'0.231.4.',
    phrases:[
      ['15151451','1-3-5-6- 5--3-2-- 1-2-3-5- 7---5--- 8--5.3-5 6-8--a-. 9--.7-5. 8-----..'],
      ['64513625','6--8--a. b---8-6. 7-9--5-. 8----... a--.7-5. 6---8-6. 4-6--9-. 5----...'],
      ['16413541','3----.1. 6---3--- 4---6--. 5-----.. 3---5--. 2----.7. 6---4--. 1-----..']
    ]
  })
}
