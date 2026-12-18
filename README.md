# The Impossible Crown

Un caballero atraviesa las ruinas de una fortaleza para recuperar la corona que flota sobre las nubes. La torre tiene 142 plataformas y tres salas interiores con sus propios recorridos. La cima está a 1.676 metros. Si caes puedes aterrizar en salientes inferiores. Si caes al vacío, reapareces junto a la bandera sin perder el tiempo acumulado, los saltos ni la altura máxima. Puede que te rescate una golondrina azul, que salgas de la tierra, que trepes por el muro o que vuelvas a caballo por el puente. Las cuatro animaciones tienen la misma probabilidad en cada caída y pueden repetirse. Al aterrizar, suelta espacio antes de cargar el siguiente salto.

## Jugar

Desde la carpeta del proyecto ejecuta `npm ci` la primera vez. Para jugar en local, usa `npm run dev` o `npm run duv`. Vite abre el [menú del juego](http://127.0.0.1:5187/) en el navegador. Si el puerto 5187 está ocupado, utiliza la dirección que aparece en la terminal. Deja la terminal abierta mientras juegas y pulsa **Ctrl + C** para detener el servidor.

En el menú elige **Comenzar partida**. En la celda, pulsa una tecla, haz clic o toca la pantalla para despertar al caballero. Tras seis segundos de espera aparece una pista de movimiento.

La subida se divide en cinco zonas. La primera empieza al aterrizar en la primera plataforma. El nombre aparece durante cuatro segundos la primera vez que llegas a cada zona en una partida. Puedes consultarlo de nuevo con **Esc**. La música continúa al cruzar salas y pasadizos, y al retroceder un par de plataformas. Puedes ajustar su volumen en **Ajustes → Música** sin bajar los efectos ni el ambiente.

### Probar salas en local

Abre la [torre](http://127.0.0.1:5187/?torre), el [pozo](http://127.0.0.1:5187/?pozo), la [puerta del tesoro](http://127.0.0.1:5187/?puerta) o el [espejo](http://127.0.0.1:5187/?espejo). En estos accesos de desarrollo, **Re Pág** avanza al siguiente punto, **Av Pág** vuelve al anterior y **F5** reinicia la vista. Estas partidas son asistidas y no guardan récords.

Puedes probar los cinco inicios con estos enlaces. En estas vistas **Re Pág** y **Av Pág** recorren solo las cinco zonas. Al entrar por un enlace directo, haz clic en el juego o pulsa una tecla para activar el audio.

| Zona | Primera plataforma | Altura |
| --- | ---: | ---: |
| [Bastión de Cobre](http://127.0.0.1:5187/?zona1) | 1 | 7 m |
| [Torres del Viento](http://127.0.0.1:5187/?zona2) | 35 | 357 m |
| [Jardines de Lunaviva](http://127.0.0.1:5187/?zona3) | 65 | 681 m |
| [Archivo de los Ecos](http://127.0.0.1:5187/?zona4) | 90 | 1.013 m |
| [Cumbre de Albor](http://127.0.0.1:5187/?zona5) | 111 | 1.306 m |

### Controles

Puedes usar el ratón, la pantalla táctil o las flechas arriba y abajo y confirmar con Intro o espacio. **Crear sala** permite jugar con otra persona que tenga la misma versión del recorrido. **Modo fantasma** se desbloquea al guardar una partida completada sin ayudas en este recorrido. Las repeticiones del trazado anterior se conservan aparte. **Clasificaciones** sigue bloqueado. **Salir del juego** intenta cerrar la pestaña. Si se queda abierta, puedes cerrarla manualmente o volver al menú.

| Acción | Control |
| --- | --- |
| Caminar o apuntar | A y D o flechas izquierda y derecha |
| Cargar y saltar | Mantén espacio hasta que salte o suéltalo antes para un salto corto |
| Levantarte antes tras una caída fuerte | Pulsa A, D, W o S, o toca una flecha. El caballero también se incorpora solo |
| Abrir o cerrar la consola de administración | F2 |
| Pausar o seguir | Esc o P |
| Silenciar o activar el audio | M |
| Pantalla completa | F, si el navegador lo permite |

En pantallas táctiles puedes mantener pulsados a la vez el botón de salto y una flecha. Se recomienda jugar en horizontal.

El caballero se levanta y da unos pasos en la mazmorra. Carga los dos primeros saltos con **D + espacio**. En el tercero, mantén **A + espacio** para rebotar contra la reja izquierda y abrir la de la derecha. Cruza el canal con **D + espacio**. En móvil, mantén la flecha correspondiente junto con **Saltar**. Si fallas, vuelves al último escalón.

Al salir de la mazmorra, el caballero camina solo hasta el anciano bajo el roble. Avanza en el diálogo con Intro, espacio, E o tocando el recuadro. Cuando el anciano vuelva a sentarse, el caballero seguirá solo hasta el mirador. Cuando aparezca el título, pulsa **Jugar**, Intro o espacio para iniciar la subida. El cronómetro y el contador de saltos empiezan al recuperar el control junto a la bandera.

El caballero salta automáticamente al completar la carga en 0,625 segundos. Una vez en el aire no puedes corregir el salto con las teclas. Suelta espacio para poder cargar el siguiente salto.

Las plataformas con una gema turquesa se desplazan horizontalmente y te transportan mientras cargas. Las grietas anaranjadas de las losas frágiles se iluminan al pisarlas. Al cabo de 1,15 segundos la piedra se rompe. Los fragmentos vuelven a encajar tres segundos después. El destello del borde indica que puedes apoyarte de nuevo. [Prueba la rotura y la reconstrucción en local](http://127.0.0.1:5187/?rotura) sin pulsar ninguna tecla.

### Pasadizos del castillo

En tres pasillos, una flecha dorada marca la entrada a otra sala. Desde allí verás una puerta más arriba, fuera del alcance de un salto completo. Cruza el interior y alcanza su arco iluminado para salir por esa puerta. Si fallas dentro, puedes volver a subir desde el suelo. Si caes después de salir, la entrada te llevará directamente a la puerta superior durante el resto de esa partida.

| Entrada | Sala | Salida | Cómo avanzar |
| --- | --- | --- | --- |
| 93 m | Pozo | 120 m | Salta en vertical delante del pozo. En el aljibe, aprovecha el movimiento de la plataforma colgante. |
| 578 m | Puerta del tesoro | 615 m | Camina hacia la puerta de madera. Prepárate para saltar antes de que ceda la losa agrietada. |
| 1.216 m | Espejo | 1.253 m | Mantén pulsado el salto frente al espejo. En la cripta, salta hacia la izquierda desde la piedra alada y vuelve a la derecha por la plataforma móvil. |

### Consejos para subir

Las bases de piedra detienen el ascenso al chocar con el casco. Los laterales devuelven el impulso horizontal. Hay dos torres de rebote en los extremos y cinco interiores. Busca la cadena que une el saliente con la torre y salta hacia el canto metálico. La cadena es decorativa.

- Los apoyos pequeños de borde dorado requieren saltos cortos. Suelta espacio pronto.
- En la fragua, el reloj, el archivo y la sala de las estrellas hay galerías de dos plantas. Camina bajo los arcos hasta la flecha dorada. Salta al apoyo lateral y cambia de dirección para subir al techo.
- A los 130 metros, acércate al borde derecho y da un salto corto bajo los arcos. Después de cruzar, usa el rebote de la torre para subir al mismo techo. A los 450 metros cruza hacia la izquierda con el viento en contra.
- Los halcones de pico dorado pueden interrumpir la carga y desviarte en el aire. Espera a que pasen o salta por encima.
- A los 320, 529, 951 y 1.343 metros hay ruinas de doble rebote. Carga un salto completo hacia el rombo dorado, a la izquierda en la primera ruina y a la derecha en las demás. Los dos rombos azules del pilar opuesto se encenderán y el segundo rebote te llevará a la azotea.
- Entre los 377 y los 492 metros las hojas y los banderines señalan el viento. Te desplaza a la derecha incluso al cargar.
- Las plataformas con carámbanos conservan parte de tu impulso. Para frenar, camina en sentido contrario antes de cargar.
- A partir de los 761 metros, busca las ocho piedras con alas y partículas rosas. Salta desde el centro a plena carga hacia el siguiente apoyo. El impulso te permite superar desniveles de más de 24 metros.
- Tras la última bandera, encadena doce losas rompibles. La plataforma de la corona es estable. Al aterrizar se detienen el cronómetro y el contador de saltos. La coronación y el epílogo se reproducen antes de mostrar los resultados.

El récord de altura cuenta los aterrizajes y se guarda en el navegador junto a la preferencia de sonido. Se puede reiniciar la partida desde la pausa.

## Consola local

Pulsa **F2** y escribe la contraseña. La partida se detiene mientras escribes. Usa **Intro** para ejecutar y **Esc** o **F2** para volver al juego. La consola recuerda el acceso en este navegador mediante `cima-admin-local` en `localStorage`. Solo se guarda la preferencia de acceso. Cualquiera que use el mismo perfil podrá abrir la consola. Ejecuta `bloquear` para cerrar la sesión en todas las pestañas. Si el navegador impide guardar datos, la sesión solo dura hasta la recarga.

- `ayuda` muestra los comandos y `banderas` enumera las banderas de abajo arriba.
- Usa ↑ y ↓ para recuperar comandos y `cls` para limpiar la terminal.
- `volar` activa o desactiva el vuelo libre. Usa WASD o las flechas para moverte.
- `bandera 3` te lleva a la tercera bandera. Sustituye el número por el que quieras visitar.
- `inicio` te lleva a la salida y `final` activa la victoria en la cima.

El vuelo y los viajes excluyen la partida del récord hasta reiniciar. La contraseña solo controla la consola del juego local. No otorga permisos sobre el equipo ni el servidor.

## Desarrollo

El juego usa Canvas 2D a 640 × 360 durante la partida y audio sintetizado con Web Audio. El motor calcula la física a 120 pasos por segundo. Los contornos de las plataformas se definen en `src/shape.js`, tanto para el dibujo como para las colisiones. El recorrido y las reglas están en `src/climb.js`. Los sprites del caballero, las ruinas y la interfaz se dibujan en `src/knight.js`, `src/stone.js` y `src/ui.js`. Los tres paisajes se cargan desde `public`.

- `npm test` comprueba el ascenso completo, los saltos, los dobles rebotes, la reaparición, las plataformas móviles y rompibles, el viento, el hielo y los halcones.
- `npm run build` genera la versión estática en `dist`.
- `npm run preview` sirve la versión compilada.
