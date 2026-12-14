// Nivel 1: coordenadas en píxeles de la imagen de fondo (1672 x 941).
// Cada sólido es un rectángulo { x, y, w, h }. El jugador choca por todos los lados.
// Pulsa "C" en el juego para ver las cajas de colisión y ajustarlas.

export const level1 = {
  width: 1672,
  height: 941,
  background: '/assets/background.png',
  spawn: { x: 445, y: 880 },
  solids: [
    // Suelos
    { x: 0, y: 880, w: 648, h: 200, name: 'calle izquierda' },
    { x: 1068, y: 895, w: 337, h: 200, name: 'calle derecha' },

    // Edificio izquierdo
    { x: 0, y: 597, w: 385, h: 22, name: 'cornisa del aire acondicionado' },
    { x: 368, y: 303, w: 238, h: 28, name: 'balcón' },

    // Plataformas flotantes
    { x: 583, y: 605, w: 202, h: 36, name: 'flotante baja' },
    { x: 928, y: 477, w: 215, h: 38, name: 'flotante media' },
    { x: 946, y: 50, w: 132, h: 40, name: 'flotante alta' },

    // Edificio derecho
    { x: 1400, y: 668, w: 272, h: 32, name: 'tejado de la valla' },
    { x: 1237, y: 450, w: 435, h: 30, name: 'cornisa de la caja' },
    { x: 1145, y: 188, w: 220, h: 32, name: 'saliente alto' },
    { x: 1360, y: 130, w: 312, h: 30, name: 'azotea', goal: true },
  ],
  // Punto de entrega (solo decorativo: la meta es la plataforma con goal: true)
  goalMarker: { x: 1515, y: 130 },
}
