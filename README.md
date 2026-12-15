# Repartidor

Juego de plataformas estilo *Jump King* hecho con React + Vite + Tailwind CSS.

## Arrancar

```bash
npm install
npm run dev
```

Abre la URL que muestra la consola (normalmente http://localhost:5173).

## Controles

| Tecla | Acción |
|---|---|
| ← → (o A / D) | Caminar / elegir dirección del salto |
| ESPACIO (mantener) | Cargar el salto: cuanto más tiempo, más alto |
| Soltar ESPACIO | Saltar |
| R | Reiniciar |
| ESC | Pausa (continuar, reiniciar, ajustes, menú principal) |
| M | Silenciar |
| C | Ver cajas de colisión (para ajustar el nivel) |

En el aire no se controla al personaje. Si choca contra una pared rebota, y si cae desde muy alto se queda en el suelo un momento.

## Estructura

```
public/assets/background.png   fondo del nivel 1 (1672 x 941)
public/assets/sprites.png      hoja de sprites (celdas de 220 x 200)
src/game/level1.js             plataformas del nivel (en píxeles del fondo)
src/game/engine.js             física y estados (constantes en PHYS)
src/game/sprites.js            filas y fotogramas de cada animación
src/game/Game.jsx              canvas, bucle, teclado, HUD y pantallas
src/game/Menu.jsx              menús (inicio, pausa, ajustes) con teclado y ratón
src/game/settings.js           ajustes guardados en localStorage (volúmenes, sonido, ayuda)
```

Para retocar la sensación del salto cambia `PHYS` en `engine.js` (`chargeTime`, `jumpMin`, `jumpMax`, `jumpVx`, `gravity`).
