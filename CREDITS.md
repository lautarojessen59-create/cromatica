# Créditos — CROMÁTICA: El Último Color

## Motor y herramientas

- **Phaser 3.90.0** — motor de juego 2D. Licencia MIT. https://phaser.io
- **esbuild 0.28.2** — empaquetado del código. Licencia MIT. https://esbuild.github.io
- **Node.js** — scripts de build, servidor local y validación de niveles.
- **Python 3 + Pillow** — generación y edición de sprites y hojas de tiles.

## Arte: packs de Kenney (CC0 1.0)

Todo el arte base viene de packs de **Kenney** (www.kenney.nl), publicados bajo
**CC0 1.0 Universal (dominio público)**. Se usaron los siguientes packs:

| Pack | Uso en el juego |
| --- | --- |
| **1-Bit Platformer Pack** | Tiles del Mundo 4 (El Mundo sin Color), actores de 1 bit y plataformas fantasma |
| **Pixel Platformer** | Tiles de terreno de los mundos 1, 2, 3 y 5; props; fondo decorativo |
| **Pixel UI Pack** | Marcos, botones y paneles de la interfaz |
| **Input Prompts Pixel** | Iconos de teclado, gamepad y botones táctiles |
| **Kenney Fonts** | Tipografías *Kenney Pixel* y *Kenney Mini Square* |
| **Interface Sounds** | Sonidos de interfaz (clics, confirmar, volver) |
| **Digital Audio** | Efectos de sonido del juego (saltos, golpes, monedas, puertas) |
| **Music Jingles** | Jingles de victoria, derrota, fragmento, guardián y desbloqueo |

Los textos de licencia originales están en `packs/*/License.txt` y se conservan
en el repositorio. Los packs no se modificaron en origen: se recortaron, se
re-escalaron a la grilla de 18 px y se combinaron en hojas de sprites propias.

### Trabajo derivado de los packs

- `assets/generated/1bit18.png` — 1-Bit Platformer Pack re-escalado a una grilla de 18 px.
- `assets/generated/mono18.png` — tiles monocromos derivados del mismo pack para el Mundo 4.
- `assets/generated/1bit_actors.png` — actores de 1 bit re-encuadrados.

## Arte original de este proyecto

Generado con scripts propios de Python + Pillow (`tools/gen-sprites.py`,
`tools/nima.py`, `tools/pixelart.py`, `tools/gen_assets.py`), usando la paleta
de Kenney para mantener coherencia:

- **Nima** (protagonista): idle, correr, salto, caída, ataque, daño, muerte.
- **NPCs**: Tilo, Iris, el Farolero, la Avispa Reina, y retratos de diálogo.
- **Enemigos**: 11 tipos con animaciones propias.
- **Jefes**: Guardián Raíz, Avispa Reina, Ceniza, Vacío y Silencio, con fases y animaciones.
- **Props**: faroles, puertas, cofres, fragmentos, pergaminos, plataformas móviles.
- **Logo** del título e **iconos PWA** (192, 512, maskable, apple-touch).

## Música y sonido

- **Música**: motor de chiptune procedural propio (`src/core/audio.js`), escrito en
  JavaScript con la Web Audio API. No usa pistas externas: cada mundo sintetiza su
  propio tema (bosque, cañón, ciénaga, mundo sin color y grieta del prisma).
- **Efectos y jingles**: Kenney (CC0), convertidos a `.ogg` y `.m4a`.

## Historia, diseño y código

Diseño de juego, guion, niveles, sistemas y código: **Lautaro Jossen**.
Doce pergaminos de lore, cinco jefes, cinco mundos y el sistema de luces del
Mundo 4 fueron escritos específicamente para este proyecto.

## Agradecimientos

A Kenney por liberar arte y audio al dominio público, y a la comunidad de Phaser
por la documentación y los ejemplos.
