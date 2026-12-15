# Cima Eterna

Un caballero atraviesa las ruinas de una fortaleza para recuperar la corona que flota sobre las nubes. El recorrido tiene 84 plataformas y la cima está a 876 metros. Si caes puedes aterrizar en salientes inferiores. Si atraviesas el vacío bajo la salida pierdes la partida. Pulsa espacio o Intro para reintentar.

## Jugar

Ejecuta `npm ci` y después `npm run dev`. Abre la dirección de Vite en el navegador y pulsa **Jugar** o **Intro**.

| Acción | Control |
| --- | --- |
| Caminar o apuntar | A y D o flechas izquierda y derecha |
| Cargar y saltar | Mantén espacio hasta que salte o suéltalo antes para un salto corto |
| Levantarte tras caer a una plataforma inferior | Pulsa A, D, W o S, o toca una flecha |
| Activar o desactivar el vuelo libre | F2. Usa WASD o las flechas para volar. La partida deja de contar para el récord hasta reiniciar |
| Pausar o seguir | Esc o P |
| Silenciar o activar el audio | M |
| Pantalla completa | F, si el navegador lo permite |

En pantallas táctiles puedes mantener pulsados a la vez el botón de salto y una flecha. Se recomienda jugar en horizontal.

Para el primer salto, mantén D y espacio para llegar a la torre de la derecha. El caballero salta automáticamente al completar la carga en 0,625 segundos. Una vez en el aire no puedes corregir el salto con las teclas. Suelta espacio para poder cargar el siguiente salto.

Las plataformas con una gema turquesa se desplazan horizontalmente y te transportan mientras cargas. Las losas con grietas anaranjadas se rompen 1,15 segundos después de pisarlas y reaparecen tres segundos más tarde.

Las bases de piedra detienen el ascenso al chocar con el casco. Los laterales devuelven el impulso horizontal. Hay dos muros de rebote en los extremos y tres en el centro. Salta hacia el borde dorado del muro con el estandarte rojo. Si estás en el centro, desde el saliente de vuelta puedes subir al techo del muro.

- Los apoyos pequeños de borde dorado requieren saltos cortos. Suelta espacio pronto.
- Los halcones de pico dorado pueden interrumpir la carga y desviarte en el aire. Espera a que pasen o salta por encima.
- Entre los 377 y los 492 metros las hojas y los banderines señalan el viento. Te desplaza a la derecha incluso al cargar.
- Las seis plataformas con carámbanos conservan parte de tu impulso. Para frenar, camina en sentido contrario antes de cargar.
- Tras la última bandera, encadena doce losas rompibles. La plataforma de la corona es estable.

El récord de altura cuenta los aterrizajes y se guarda en el navegador junto a la preferencia de sonido. Se puede reiniciar la partida desde la pausa.

## Desarrollo

El juego usa Canvas 2D a 640 × 360 durante la partida y audio sintetizado con Web Audio. El motor calcula la física a 120 pasos por segundo. Los contornos de las plataformas se definen en `src/shape.js`, tanto para el dibujo como para las colisiones. El recorrido y las reglas están en `src/climb.js`. Los sprites del caballero, las ruinas y la interfaz se dibujan en `src/knight.js`, `src/stone.js` y `src/ui.js`. Los tres paisajes se cargan desde `public`.

- `npm test` comprueba el ascenso completo, los saltos, la derrota y las plataformas móviles y rompibles, el viento, el hielo y los halcones.
- `npm run build` genera la versión estática en `dist`.
- `npm run preview` sirve la versión compilada.
