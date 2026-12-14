// Hoja de sprites generada a partir del dibujo original.
// Cada celda mide 220 x 200 px; el personaje está apoyado en el centro inferior.
export const SPRITE = {
  src: '/assets/sprites.png',
  cellW: 220,
  cellH: 200,
  anchorX: 110, // centro de los pies
  anchorY: 196,
  scale: 0.6, // tamaño en el mundo (~110 px de alto)
  anims: {
    run: { row: 0, frames: 8 },
    idle: { row: 1, frames: 1 },
    jump: { row: 2, frames: 4 }, // 0 agachado, 1 despegue, 2 en el aire, 3 aterrizaje
    fall: { row: 3, frames: 3 },
    crash: { row: 4, frames: 4 },
    down: { row: 5, frames: 4 },
  },
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
