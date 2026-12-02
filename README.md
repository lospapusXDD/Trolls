# Hola :) · Los Papus Trolls

Caja de bromas de **Los Papus**: https://lospapusxdd.github.io/Trolls/

Sitio estático, sin build: `index.html` + `style.css` + `app.js`.

Cuatro modos (el contenido original se mantiene):

- **Hackeo Falso** — sistema comprometido, logs y lluvia matrix
- **Pantalla Azul de la Muerte** — BSOD clásica de Windows
- **Te Estoy Grabando** — cuenta regresiva y vista local de la cámara (si se concede; no se envía a ningún servidor)
- **COMBO MORTAL** — los tres, uno detrás del otro, y al final “era una broma”

## Uso
Ábrela en pantalla completa (el botón del menú o F11) y elige un susto. `ESC` o **Salir** vuelven al menú.

## Rendimiento
Sin canvas: el fondo matrix es una imagen animada con `transform`, los temblores y el glitch van con CSS y se pausan fuera de pantalla, con la pestaña oculta o si el sistema pide menos movimiento (`prefers-reduced-motion`). Fuentes locales.
