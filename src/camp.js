import {sprite} from './stone.js'

// The swallow rests on the ridge, just behind the knight's plume.
const granite={
  '#':'#1b1933',d:'#252740',s:'#393955',b:'#545172',m:'#777092',
  l:'#93839b',h:'#cca099',a:'#ffcf90',
  v:'#153444',g:'#26624d',t:'#4c8b43',f:'#92bc43',y:'#ffdf77'
}
const rock=[
  '......................##############..................',
  '..................####llhhhhhaaaaaaa##................',
  '...............###llmmmmlllllllhlhhhaa#...............',
  '.............##mbbbmmmmmmbbmmllllllllha#..............',
  '............#bbbbbbsbbbbbbbmmbmmmllllhhaa#............',
  '...........#bbmbbbbssbbbbbmbsbbbbmmlllhhha#...........',
  '.........##bsbbbsssbbsbbbbssbbbbbmmmbmllha#...........',
  '........#dbbbssssssbbbsbbssbmmmmbbbbbbmmlha#..........',
  '.......#dsbbsssssssssbbsssbmmllmbbbbbbbmlha#..........',
  '.......#dsbssbsssssssbssdbllllmmbbbbbbbbmlla#.........',
  '......#dsssbbssssssssssddmllmmbbbbbsbbbbbmha#.........',
  '......#dssbsssssssssdddsbmmmmmbbbbbsbbbbbmlha#........',
  '.....#dssbssssssssddsssbmmmbbbbbbbbsbbbbbbmlh#........',
  '.....#ddsssssdddddsssssbmbbbbbbbbssdssbbbbmllh#.......',
  '....#ddsddddddbssssssssbbbbsbbbssddbbsdbbbmmhl#.......',
  '....#ddddddsssbbsssbbbsbbbbbbssdssbbmbbsbblmmla#......',
  '...#dddddsssssssssssbbbbbbbssddsssbmmmbbsmbbbml#......',
  '...#dddddsssssssssssssbbsssssdbbbbbbmbbbsbbbbmlh#.....',
  '...#dssddssssssssssbsbsssssddssbbbbbbbbbbbbbbbmh#.....',
  '..#ddssddssssssssssssssdssddssssssbbbbbbbbbbbbml#.....',
  '..#ddsssddssssssddddddddddssssssssssssssbbssbbmlh#....',
  '..#ddsssddssddddddddddssddssssssssssssbbbbbbbblmh#....',
  '.#dddssssdssssssssssbsssdssddddsssssbbsssssbbbbmm#....',
  '.#dddssssdsssssssssbbssdsssssssddddbbsssssssssbmmh#...',
  '.#dddsddsssssssssssssssdssssssssssddddsssssssssbml#...',
  '#ddddddssssssssssssdddsssssssbbbbbssssssssssssssbm#...',
  '#ddddddddssssssssdddssssssssbbbbsssssssssssssssssbm#..',
  '#ddddddddddssssdddsssssssssssssssssssssddddsssssssm#..',
  '#dddddddddddddddddsssssssssssssssssddddddddddddsssbm#.',
  '#ddddddddddddddddddddddddssssssdddddddddddddddddddsb#.',
  '#ddddddddddddddddddddddddddddddddddddddddddddddddddd#.',
  '#####################################################.'
]
export const perchHeight=rock.length
export function boulder(c,x,y){
  sprite(c,x-27,y-rock.length,rock,granite)
  sprite(c,x-24,y-31,[
    '..............ffy...ttfy.',
    '.........tfffyttftftgtg..',
    '........fttgggtggggvg....',
    '......ftgggvgvvvgv.......',
    '.....ygttvvgv...v........',
    '....fgvvv..v.............',
    '..ftgg...ftg.............',
    '..ggv.....vv.............',
    '.fg......tg..............',
    'vg.v.....g...............',
    'v........................'
  ],granite)
  sprite(c,x-8,y-19,[
    '....f..y......',
    '...ftfg.......',
    'ffftgggftf...y',
    'gtggvvggttgtg.',
    'vgvv..vvggvv..',
    'gg.....tg.....',
    'v......g......',
    '.......v......'
  ],granite)
}
