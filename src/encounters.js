import {platforms} from './climb.js'
import {script,beginDialogue} from './dialogue.js'

const warning=script([
  ['¿TAMBIÉN A TI TE HA HABLADO','EL VIEJO DEL ROBLE?'],
  ['A MÍ ME DIJO QUE EL PESO','DE MIS CAÍDAS NO DOBLARA','MI VOLUNTAD.'],
  ['Y A FE MÍA QUE NO LA DOBLÓ.','ME DOBLÓ LAS RODILLAS.'],
  ['SIETE INVIERNOS TREPÉ.','POR CADA PIEDRA QUE GANABA,','LA TORRE ALZABA OTRA.'],
  ['ES IMPOSIBLE, HERMANO.','DEJA QUE EL ÓXIDO','SE CIÑA LA CORONA.'],
  ['VUELVE A CASA MIENTRAS AÚN','RECONOZCAN TUS PASOS.'],
  ['LA ÚLTIMA VEZ QUE VOLVÍ...','MI HIJA ME DIO UNA LIMOSNA.'],
  ['Y ME PIDIÓ QUE REZARA','POR SU PADRE.']
])

// All four travellers rest on permanent, level stretches of the route.
export const encounters=[
  {on:platforms[10],x:282,name:'NUÑO',relic:'apple',entries:[
    ['DÍA I','INÉS ME HA DADO UNA MANZANA.','LE HE PROMETIDO COMÉRMELA','EN LA CIMA.'],
    ['DÍA V','OTRA CAÍDA. ESTA NOCHE HE ABIERTO','EL ZURRÓN.'],
    ['DÍA VI','PERDÓNAME, HIJA MÍA.','TENÍA TANTA HAMBRE.']
  ]},
  {on:platforms[37],x:332,name:'DON LOPE',speech:warning},
  {on:platforms[56],x:355,name:'ELVIRA',relic:'frost',entries:[
    ['DÍA XI','LE HE DADO MI CAPA AL MUCHACHO','QUE SUBE DESCALZO. TEMBLABA TANTO...'],
    ['DÍA XII','NO SIENTO LOS PIES.','CASI ME ARREPIENTO.'],
    ['DÍA XIII','HOY HE VISTO MI CAPA ROJA','AL OTRO LADO DEL ABISMO.','LE QUEDA GRANDE.']
  ]},
  {on:platforms[105],x:291,name:'GUTIERRE',relic:'ring',entries:[
    ['DÍA XXXI','DESDE AQUÍ, MI ALDEA CABE ENTERA','EN EL HUECO DE MI ANILLO.'],
    ['DÍA XXXII','HE PASADO EL DÍA MIRANDO EL HUMO','DE NUESTRA CHIMENEA.'],
    ['DÍA XXXIII','HOY NO HAN ENCENDIDO EL FUEGO.','MAÑANA BAJO.']
  ]}
]

export function nearby(p){
  if(!p.on||p.flying||p.down||p.charging||p.respawning||p.won)return
  return encounters.find(person=>p.on===person.on&&Math.abs(person.x-p.x)<=46)
}
export function openEncounter(p){
  const person=nearby(p)
  if(!person)return null
  return {person,...(person.speech?beginDialogue(person.speech):{})}
}
