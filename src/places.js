import {wings} from './architecture.js'
import {platforms} from './climb.js'
import {interiors} from './interiors.js'

const amber='#ffbb61',mint='#71ffcc',ice='#89e4ff',rose='#ff8d8d',lilac='#d9acff'
const place=(kind,name,color)=>({kind,name,color})
const dungeon=place('dungeon','CELDAS DE NIEBRAHONDA',lilac)
const gate=place('gate','UMBRAL DE ALBOR',amber)
const spire=place('spire','ESCALERA DEL OCASO',rose)
const peak=place('peak','CIMA DE ALBOR',amber)

// Each pair names the room and the stretch of open sky above its roof.
const halls={
  kitchen:[place('kitchen','FOGÓN DE LAS TRES LLAMAS',amber),place('tiles','TEJADOS DE COBRE',rose)],
  library:[place('library','BIBLIOTECA DEL SUSURRO',amber),place('arches','ARCOS DEL TORRENTE',ice)],
  foundry:[place('foundry','FRAGUA DE HIERROVIVO',rose),place('soot','PASO DEL HOLLÍN',amber)],
  bells:[place('bells','CAMPANARIO DEL DUELO',lilac),place('balcony','BALCÓN DE LOS VENCEJOS',ice)],
  loggia:[place('loggia','GALERÍA DE LOS VIENTOS',mint),place('gale','ALMENAS DEL VENDAVAL',ice)],
  clock:[place('clock','TORRE DE LA HORA ROTA',amber),place('locks','PATIO DE LAS LLAVES',amber)],
  chapel:[place('chapel','CAPILLA DE LA ESCARCHA',ice),place('frost','AGUJAS DE INVIERNO',ice)],
  garden:[place('garden','JARDÍN DE LUNAVIVA',mint),place('dome','CÚPULA DE ROCÍO',mint)],
  cistern:[place('cistern','CISTERNA DE MAREA AZUL',ice),place('mist','CORNISA DE BRUMA',mint)],
  archive:[place('archive','ARCHIVO DE LOS AUSENTES',amber),place('snow','SENDA DE LA NIEVE',ice)],
  orrery:[place('orrery','OBSERVATORIO DE NÁCAR',lilac),place('veil','ATRIO DEL VELO',lilac)],
  stars:[place('stars','BÓVEDA DE LAS PLÉYADES',lilac),place('embers','VUELO DE LAS ASCUAS',rose)],
  shrine:[place('shrine','SANTUARIO DEL ALBA',amber),place('copper','CRESTA DEL SOL',amber)]
}
const landings=platforms.map(()=>spire)
landings[0]=gate
for(const {first,last,kind,terraces} of wings){
  const [hall,roof]=halls[kind]
  landings.fill(hall,first,last+1)
  for(const s of terraces)landings[s.id]=roof
}
// The well emerges in the library. The other passages divide a terrace in two.
const exits={door:place('ivory','PASARELA DE MARFIL',ice),mirror:place('prism','PUENTE DEL PRISMA',lilac)}
for(const {kind,entry,exit} of interiors){
  if(!exits[kind])continue
  for(let i=exit;landings[i]===landings[entry];i++)landings[i]=exits[kind]
}

export function placeAt(p){
  if(p.won)return peak
  if(p.inside)return interiors[p.inside-1]
  if(p.flying)return landings.findLast((_,i)=>platforms[i].y>=p.y)??gate
  if(!p.on)return
  // The auxiliary buttresses and wind vault are indexed from their base.
  return landings[p.on.id<0?-p.on.id-1:p.on.id]
}

export function updatePlace(game,time){
  if((game.mode!=='play'&&game.mode!=='celebrate')||game.reading)return
  const {p,story}=game
  if(p.transition||p.respawning)return
  if(story&&story.phase!=='climb')return
  // Keep the current phrase through a jump, even across a room boundary.
  const next=story?dungeon:placeAt(p)
  if(!next||next===game.place)return
  game.place=next
  // A missed jump back onto the previous roof shouldn't keep flashing its name.
  game.announced??=new Map()
  const recent=time-(game.announced.get(next)??-Infinity)<12
  game.placeSince=recent?null:time
  if(!recent)game.announced.set(next,time)
}
