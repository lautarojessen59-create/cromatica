# CROMÁTICA: El Último Color

Plataformas 2D en pixel art, hecha con **HTML5 + JavaScript + Phaser 3**.
Nima, la última farolera, recorre cinco mundos para recuperar los fragmentos
del Prisma y devolverle el color a un mundo que se está apagando.

- Motor: Phaser 3.90.0 (WebGL/Canvas), resolución virtual 640 × 360, pixel art.
- Jugable en **PC, web y móvil** (PWA instalable, controles táctiles, offline).
- Cinco mundos con mecánica nueva cada uno, jefes con fases, 11 tipos de enemigo.
- Guardado automático en `localStorage`, selección de mundo, opciones y logros.

## Jugar online

**https://lautarojessen59-create.github.io/cromatica/**

Se puede instalar como app (PWA) y jugar sin conexión después de la primera
carga. El resumen de desarrollo está en `CROMATICA-Resumen.pdf`.

## Cómo jugar

### En el navegador (desarrollo)

```bash
npm install
npm run dev
```

Abre `http://localhost:4173`. El servidor de desarrollo reconstruye el bundle y
sirve `dist/`.

### Build de producción

```bash
npm run build
```

Genera `dist/` con todo lo necesario (incluido `precache.json` para el service
worker). Es una carpeta estática: se puede subir a GitHub Pages, Netlify,
Cloudflare Pages o cualquier hosting estático.

```bash
npx serve dist        # o cualquier servidor estático
```

El juego también funciona abriendo `dist/index.html` con un servidor local; el
service worker y la instalación PWA requieren HTTPS o `localhost`.

### Controles

| Acción | Teclado | Gamepad | Táctil |
| --- | --- | --- | --- |
| Mover | ← → / A D | stick o cruceta | pad izquierdo |
| Saltar (doble salto) | Espacio / Z / ↑ / W | A | botón A |
| Atacar con el farol | X / J | X | botón B |
| Interactuar / hablar | E / Enter | Y | botón C |
| Pausa | Esc / P | Start | botón de pausa |
| Opciones | — | — | menú de pausa |

Los botones táctiles aparecen solo en dispositivos con puntero grueso y su
tamaño y opacidad se ajustan en **Opciones**.

## Contenido del juego

| Mundo | Tema | Mecánica nueva | Jefe |
| --- | --- | --- | --- |
| 1. Bosque de Raíz | bosque | base: doble salto, farol | Guardián Raíz |
| 2. Cañón de Ocre | cañón | plataformas móviles y viento | Avispa Reina |
| 3. Ciénaga de Musgo | pantano | agua, corrientes y plataformas sumergidas | Ceniza |
| 4. El Mundo sin Color | 1-bit / gris | oscuridad + plataformas fantasma que solo existen iluminadas | Vacío |
| 5. La Grieta del Prisma | cristal | gravedad y cristales que refractan | Silencio |

Sistemas incluidos: vidas y salud, checkpoints (faroles), chispas (moneda),
fragmentos, puntaje y récords por mundo, 8 logros, diálogos con retratos,
12 pergaminos de lore, selección de mundo, opciones de volumen/controles,
pausa, autoguardado, final con epílogo y créditos.

### Game feel

Coyote time (90 ms), buffer de salto (120 ms), salto variable, doble salto,
hit-stop, sacudida de cámara por trauma, partículas, sonido en cada acción y
música propia por mundo.

## Estructura del proyecto

```
index.html            entrada, bootstrap y loader
manifest.webmanifest  PWA
sw.js                 service worker (offline)
src/
  main.js             configuración de Phaser y arranque
  core/               constantes, save, audio, input, texturas, fx, parallax
  levels/levels.js    datos de los 5 niveles + lore
  entities/           player, enemigos, jefes, props
  scenes/             Boot, Title, Intro, Map, Game, HUD, Pause, Options,
                      Memories, Credits, LevelEnd, Ending
  ui/                 widgets y cajas de diálogo
  data/story.js       guion, diálogos de jefes y créditos
assets/               arte, audio y fuentes (Kenney + generado)
tools/                build, serve, generación de assets, validación
docs/GDD.md           documento de diseño
dist/                 build de producción (generado)
```

## Herramientas

```bash
npm run validate      # valida que todos los niveles sean superables
node tools/build.mjs --dev
node tools/serve.mjs  # http://localhost:4173
```

`tools/validate-levels.mjs` simula el alcance real del salto (medido en el
navegador: ápice 3,72 tiles, aire 623 ms) y comprueba que cada plataforma,
item y salida sea alcanzable.

## Supuestos de diseño

- **Resolución y cámara**: 640 × 360 con escala entera y cámara bloqueada en
  vertical. Los niveles miden 20 filas y el salto máximo es de ~3,7 tiles, por
  lo que todos los huecos son de 4 tiles o menos.
- **Fuente**: *Kenney Pixel* para dígitos y textos de HUD; los tamaños mínimos
  se limitan a 12 px para que sigan legibles al escalar.
- **Audio**: la música es procedural (Web Audio) y los efectos son Kenney CC0.
  El navegador requiere una interacción antes de reproducir audio; el primer
  clic o tecla lo habilita.
- **Guardado**: `cromatica.save.v1` en `localStorage`. Borrar ese ítem reinicia
  la partida (también hay "Nueva partida" en el título).
- **Móvil**: los controles táctiles se dibujan sobre el HUD inferior y usan
  multitáctil; el juego pide pantalla completa al tocar "Jugar" cuando el
  navegador lo permite.
- **Accesibilidad**: no hay dependencia de color para leer el HUD (formas y
  números); el volumen y el tamaño del pad se ajustan en Opciones.

## Créditos y licencias

Ver [`CREDITS.md`](./CREDITS.md). Arte base de **Kenney** (CC0 1.0), música
procedural original y sprites generados para este proyecto.
