import {hammerRate,organRate} from './acoustics.js'

// Each line is eight bars. Read the tune in scale degrees (a = tenth,
// b = eleventh, c = twelfth), '-' to sustain and '.' to breathe.
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10]
const dorian=[0,2,3,5,7,9,10],lydian=[0,2,4,6,7,9,11],mixolydian=[0,2,4,5,7,9,10]
const plucks={lute:4,harp:8,glass:10,bell:13}
const solos={lute:.084,harp:.078,glass:.052,bell:.046,flute:.053,viola:.052,organ:.043,horn:.055}

function song(root,scale,pulse,lead,reply,bass,picking,tune,drums=''){
  const bars=tune.split(' '),meter=picking.length,events=[]
  const pitch=degree=>root+scale[(degree-1)%7]+12*Math.floor((degree-1)/7)
  const add=(voice,at,key,length,level)=>{
    events.push({voice,at:at*pulse,key,length:length*pulse,level})
  }
  // Repeat with a second soloist, different picking and a high answering
  // line. Leave the last bar open so the pickup works across the loop.
  for(let i=0;i<16;i++){
    const b=i%8,start=i*meter,degree=Number(bass[b]),variation=i>=8
    const chord=[0,4,7,9,11,14].map(offset=>pitch(degree+offset)-24)
    const solo=variation?reply:lead
    const quiet=lead==='organ'||lead==='glass'||lead==='bell'
    const backing=drums?'lute':'harp'
    add('strings',start,chord[0],meter,.038)
    add(lead==='organ'?'organ':'strings',start+.08,chord[3],meter-.4,quiet ? .019 : .024)
    if(variation&&b!==7)add('strings',start+.17,chord[4],meter-.8,.015)
    for(let j=0;j<meter;j++){
      const at=start+j,slot=picking[j]
      if(slot!=='.'){
        const index=variation&&j>0&&slot==='2'?4:Number(slot)
        const gain=(j===0 ? .054 : .036)*(quiet ? .73 : 1)
        add(backing,at+(j%2)*.035,chord[index],plucks[backing],gain)
      }
      if(drums[j]==='X')add('drum',at,36,1.8,.076)
      if(drums[j]==='x')add('drum',at,45,1,.038)
      const note=parseInt(bars[b][j],16)
      if(!note)continue
      let held=1
      while(bars[b][j+held]==='-')held++
      const key=pitch(note)
      const length=plucks[solo]??(held-.12)
      add(solo,at,key,length,solos[solo]*(j===0?1:.86))
      if((lead==='glass'||lead==='bell')&&held>=2&&j+2<meter){
        add('harp',at+2,key-12,7,.029)
      }
    }
    if(variation&&b%2===0)add('glass',start+meter-2,chord[4]+12,8,.018)
  }
  return {events:events.sort((a,b)=>a.at-b.at),duration:16*meter*pulse}
}

export const zoneScores={
  // Kitchen dance, clay roofs and the drops in the well.
  kitchen:song(62,mixolydian,.203,'lute','flute','14157145','0.3123',
    '3.5356 8-65-4 3.5321 2--.12 4.6476 5-38-5 645342 2--.5.', 'X..x..'),
  tiles:song(60,major,.241,'flute','harp','16453245','0.213.',
    '58-75. 6-3-1. 46-54. 5---.2 35-87. 4-6-4. 3-24-6 5--...'),
  well:song(57,dorian,.35,'glass','flute','14731451','0..2..1.',
    '8---.53. 6--.4--- 7--.2-4. 3----... .1-5--3. 4--.6--. 5-2--4-. 1-----..'),
  library:song(59,minor,.335,'viola','harp','16374521','0.31.4',
    '3--21. 6---.4 5--3-2 2---.. 1-4-6- 5--.32 4-32-- 1---..'),
  arches:song(62,dorian,.217,'harp','viola','14657345','012.432.',
    '1.254-3. 4.68.54. 6-5.3-1. 2--.52.. 7.9.4-2. 35-8a-9. 864.5-4. 2---.5..'),

  // One bar per hammer stroke. The bell tower answers in slow triple time.
  foundry:song(57,minor,1/(8*hammerRate),'horn','viola','11651475','0.10.31.',
    '1-1.5--3 1--.1.23 6-4.3-1. 5--.2--- 1-1.8--7 6.4-6.54 2--4.7-4 5----.2.', 'X..xX.x.'),
  soot:song(60,dorian,.188,'viola','lute','17143751','021.31',
    '5-32.1 24.7-4 3-51.2 4--6-4 3-57.8 7-42.4 52.3-2 1--...', 'X..x.x'),
  bells:song(60,minor,.4,'bell','horn','16543175','0..1..',
    '5----. 8--6-- 2----. 4---1. 3--5-- 8----. 7--4-- 5---..'),
  balcony:song(65,major,.213,'flute','lute','14651325','0.3412',
    '.358-9 a-86-4 3-68-6 5--..2 3.5987 5-3-2. 4-62-4 5---..'),
  loggia:song(62,lydian,.266,'flute','viola','12451325','0.23.14.',
    '8--.789a 9--.6-4. 6---8-6. 5-----.. 3-5--4-3 2-35--7. 6---49-6 5----...'),
  gale:song(59,dorian,.194,'horn','flute','17564175','0.13024',
    '5-8.5-3 4-7.4-2 2-5.79- 8--6--. 4-6.4-1 35-8-53 47-42-4 5---...', 'X.x.X..'),

  // Pendulum, guarded courtyard and the fanfare inside the vault.
  clock:song(62,minor,.25,'lute','glass','15146325','0.3.1.3.',
    '3.5.3.58 7.2.7.52 3.58a.8. 6--4.1.. 1.4.6.84 5.3.5.73 4.64.32. 2---5...'),
  locks:song(60,minor,.273,'viola','lute','15764125','01..23',
    '.15-3. 2--.5. 47-2-- 1--... .46-8. 5--.3. 24-6-4 2---..'),
  door:song(62,major,.214,'horn','harp','11561425','0.243.14',
    '5.58--a. 8--.3-5. 7.79--5. 6---.3.. 5.8.a-c- b--8.64. 9-6-4-2. 5----...', 'X...x..x'),
  ivory:song(65,lydian,.27,'harp','flute','13562145','0.2.43',
    '835-9. 7-5-3. 2-479. 8--... 6-4-2. 358-5. 6-98-6 5---..'),
  chapel:song(57,minor,.372,'organ','viola','14673145','0..3....',
    '3----21. 4---6--- 8--.6-4. 2-----.. 3--5--7. 8---5--- 6--4--3. 2-----..'),
  frost:song(59,minor,.303,'glass','harp','64153721','0..41.',
    'a-8-6. 4--.1. 3-5-8. 7--... 5-3.7. 9--.4. 6-4-2. 1---..'),

  // The garden and glasshouse share a rising third, then branch apart.
  garden:song(65,major,.214,'flute','lute','16453125','0.3143',
    '13-565 6--8-6 46-8a9 5---.3 57-9a7 8-53-1 24-654 5---..'),
  dome:song(62,lydian,.238,'glass','flute','12456125','023.41..',
    '1-3.5-89 a--.9-6. 8-6.4-2. 5----... 6-8.a-c- a--.8-5. 4-6.9-4. 5-----..'),
  cistern:song(58,dorian,.339,'harp','glass','17413541','0..214',
    '5..8-3 4-2..7 6..4-1 3---.. 7..a-5 9-7..2 4..6-4 1---..'),
  mist:song(63,major,.33,'flute','harp','41652451','0.2..13.',
    '6----.4. 5--3--1. 3-6--8-. 7-----.. 9--.6-4. 8--.6-4. 5--2--7. 8-----..'),
  archive:song(57,minor,.296,'viola','organ','13647251','0.231.4.',
    '1---35-3 7--5-3.. 6-8-6--4 4--1-4.. 2---47-4 6--4-2.. 5-2-3--2 1-----..'),
  snow:song(62,major,.258,'harp','glass','16354251','0..2143',
    '8.5.3-2 1.6.8-6 7.5.3-5 2---... 4.8.6-5 4.2.6-4 5.2.7-9 8---...'),

  // The planetarium turns in five. The mirror reflects the order of the
  // notes in the second half of its phrase, back to the first high note.
  orrery:song(60,lydian,.227,'glass','viola','15246125','0.321.43.2',
    '5--.8-79-. 9--.7-5--- 6--.4-29-. 8----.64-. a--.8-6a-. c--.a-8--- 9--.6-42-. 5-------..'),
  veil:song(59,minor,.303,'organ','glass','16253145','0.1.3.',
    '8--.35 6--4-- 2--.46 5----. 7--.53 1--3-- 4--.68 7----.'),
  mirror:song(59,minor,.319,'glass','harp','16355361','0..3.2.1',
    '8--.3-5. 6---1--- 3-7--5-. 2----... 2----... 5-7--3-. 1---6--- 5-3.8---'),
  prism:song(62,major,.247,'harp','glass','12453651','012.34',
    '3.5a-8 9.46-9 b.86-4 5--... 7.35-7 8.6a-8 9.75-2 3---..'),
  stars:song(63,lydian,.315,'flute','glass','15261451','0.2.413.',
    '5---a-98 9--.7-5. 4-6--9-. 8-----.. a-8--5-3 4-6--8-. 7--.9-7. 8-----..'),
  embers:song(57,dorian,.195,'lute','horn','14571345','01.234',
    '158.53 468.64 579.75 4---.2 35a.85 735.a7 864.64 5---..', 'X.xX..'),
  // D and A leave space for the sanctuary's existing moving organ pipes.
  shrine:song(62,major,1/(organRate*2),'organ','harp','15151551','0...1...',
    '1----.5. 2---5--- 8----.5. 5-----.. 3----.8. 7---5--- 2----.5. 1-----..'),
  copper:song(60,mixolydian,.211,'horn','lute','17415641','0.132.41',
    '3-58--5. 7-42--4. 6-48--6. 5----... 2-57--9. 8-6a--8. 6-45--4. 3-----..', 'X..x..x.'),
  spire:song(62,minor,.184,'viola','horn','16453175','02103214',
    '1-35.8-7 6-1-4-6. 4-68.b-a 9---.7-5 3-57.a-9 8-5-3-1. 2-47.9-7 5----.52', 'X.x.X..x')
}
