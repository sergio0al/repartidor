// Seconds from the landing. The hands, the light and the score all
// follow this clock, including when sound is enabled halfway through.
export const ceremony={
  take:1.28, lift:2.16, crown:3.62,
  unlock:6.28, gate:6.53, freedom:7.24, results:10.4
}
export const cues=['take','unlock','gate'].map(id=>[ceremony[id],id])
