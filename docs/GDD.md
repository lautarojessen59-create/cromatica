# GDD — CROMÁTICA: El Último Color

> Plataformas 2D · HTML5 + Phaser 3 · PC / Web / Móvil (PWA + controles táctiles)
> Documento de diseño funcional. Todo lo que está acá se implementa; lo que no entra se anota al final.

---

## 1. Pitch

El mundo de **Aurora** vivía de la luz del **Prisma**, una fuente que repartía color a cada rincón.
Una noche el Prisma estalló y el color empezó a drenarse del mundo, mundo por mundo.
**Nima**, aprendiz de farolera, es la última persona con una chispa de color viva dentro de su farol.

Atraviesa cinco mundos, recuperá los fragmentos del Prisma y descubrí por qué se rompió.

**Género:** plataformas de precisión con exploración lineal y combate simple.
**Duración:** 30–45 min para terminar. Rejugable para 100 % (fragmentos de lore, medallas).
**Tono:** melancólico y cálido. Humor seco en los NPC. Nada de violencia explícita.

---

## 2. Personajes

| Personaje | Rol | Detalle |
|---|---|---|
| **Nima** | Protagonista jugable | 12–14 años. Farolera. Lleva el farol de su hermana Iris. Se mueve con seguridad torpe: salta, se cae, insiste. |
| **Iris** | Hermana mayor, guardiana del Prisma | Desapareció la noche del estallido. Su voz guía a Nima en sueños. **Twist:** Iris *es* el Silencio. |
| **Tilo** | NPC aliado | Topo viejo, farolero retirado, chistoso. Explica mecánicas. Aparece en los 5 mundos. |
| **Maese Ocre** | NPC | Pintor ciego. Colecciona "colores que recuerda". Da el lore del Prisma. |
| **Custodia** | NPC | Autómata muda que cuida la puerta del Mundo sin Color. No habla: se comunica con placas. |
| **El Silencio** | Antagonista | Figura de estática con forma de Nima. No es un monstruo: es el duelo de Iris hecho cuerpo. |

### El giro (final del Mundo 4)
El Silencio no rompió el Prisma: **Iris** lo rompió, a propósito, para que el **Devorador de Matices**
—una cosa que se come los recuerdos— no pudiera beberse el color de una sola fuente.
Iris se partió en dos para esconder los pedazos: su luz (los fragmentos) y su sombra (el Silencio),
que custodia el Mundo sin Color para que nadie vuelva a juntar el Prisma y alimente al Devorador.

### Resolución (Mundo 5)
Nima no reconstruye el Prisma. **Reparte** la chispa de su farol: en vez de una fuente, millones de
luces pequeñas. El Devorador no puede comerse algo que está en todas partes. El Silencio se disuelve
en Iris, que aparece un instante, dice una sola frase —*"ahora sí se ve"*— y se va con el amanecer.
El mundo no vuelve a ser como era: queda **más colorido**, porque ahora el color es de todos.

---

## 3. Estructura: 5 mundos

Cada mundo = 1 nivel largo (con checkpoints), 1 mecánica nueva, 1 jefe/guardián al final.
La dificultad sube por **densidad de peligro**, no por daño.

| # | Mundo | Paleta | Mecánica nueva | Enemigos que debuta | Jefe |
|---|---|---|---|---|---|
| 1 | **Bosque de Raíz** | Verde + tierra | Plataformas móviles, cajas rompibles | Broto, Saltarín | **Guardián Raíz** (2 fases) |
| 2 | **Cañón de Ocre** | Naranja + arena | **Doble salto** + viento ascendente + interruptores | Volador, Escupidor | **Avispa Reina** (2 fases) |
| 3 | **Ciénaga de Musgo** | Azul verdoso + agua | **Dash** + agua (flotabilidad) + pinchos | Perseguidor, Bomba, Acorazado | **Custodio de Ceniza** (3 fases) |
| 4 | **El Mundo sin Color** | **GRIS (1-Bit)** | **Farol**: la oscuridad oculta plataformas y enemigos; la luz los revela | Araña de Grieta, Eco | **El Vacío** (3 fases) |
| 5 | **La Grieta del Prisma** | Violeta + cristal | Todo junto: viento, agua, gravedad baja, cristales | Todos + Espora | **El Silencio** (3 fases, final) |

### 3.1 Nivel gris obligatorio — "El Mundo sin Color"
- **Por qué existe en la historia:** es donde Iris escondió el fragmento que le quitó el color a
  todo un mundo para que el Devorador no lo encontrara. El color está *guardado*, no perdido.
- **Estética:** tiles del pack **1-Bit Platformer** (blanco sobre negro) + `postFX.ColorMatrix.grayscale()`
  aplicado a la cámara para garantizar escala de grises absoluta, incluso en partículas y HUD.
- **Mecánica propia:** Nima entra con el farol apagado; lo enciende al empezar. La pantalla está en
  negro salvo un círculo de luz alrededor de Nima. Las plataformas que están **fuera** de la luz son
  "recuerdos" (semi-transparentes y no colisionables hasta que las iluminás). Los enemigos del lugar
  son **ecos**: copian tus movimientos en espejo. Avanzar es elegir qué iluminar.
- **Diferencia de feel:** sin música melódica (solo drone + campanillas), sin rebote de partículas de
  color, movimiento más lento y saltos más cortos. El HUD pierde sus colores.

---

## 4. Jugabilidad

### 4.1 Movimiento (game feel)
| Sistema | Valor / decisión |
|---|---|
| Correr | 150 px/s (aceleración 1400, fricción 1800) |
| Salto | -430 px/s, gravedad 1500, gravedad de caída ×1.25 |
| Salto variable | al soltar el botón, `vy *= 0.45` si `vy < 0` |
| Coyote time | 110 ms |
| Jump buffer | 130 ms |
| Doble salto | desbloqueado en M2; -350 px/s, anillo de partículas |
| Dash | desbloqueado en M3; 220 px/s durante 140 ms, invulnerable, cooldown 550 ms |
| Ataque | golpe de farol, 90 ms de hitbox, cooldown 320 ms |
| Hit-stop | 60 ms al golpear, 90 ms al recibir daño |
| Screen shake | 0.004 al golpear, 0.012 al recibir daño |

### 4.2 Vida y muerte
- 3 corazones por defecto (mejora a 4 y 5 con fragmentos de corazón, opcional).
- Al perder toda la vida: reaparece en el último checkpoint, con 3 corazones; los enemigos del
  tramo se reinician; los coleccionables ya tomados **no** vuelven.
- Caer al vacío o al agua profunda = 1 corazón y volver al checkpoint.
- Sin vidas finitas (decisión: castigar con repetición, no con progreso perdido).

### 4.3 Coleccionables y progresión
- **Chispas** (monedas): 100 repartidas; 1 punto de score cada una; alimentan el ranking local.
- **Fragmentos de Prisma** (5, uno por mundo): obligatorios para terminar; desbloquean la puerta final.
- **Pergaminos de lore** (12): texto coleccionable, se leen en el menú "Memorias".
- **Medallas** (8 logros simples): sin daño en un mundo, todos los pergaminos, jefe sin recibir daño,
  dash a través de 3 pinchos, etc.
- **Checkpoints**: faroles apagados que Nima enciende.
- Guardado automático en `localStorage` al entrar a un mundo, al agarrar un fragmento y al cambiar opciones.

### 4.4 Controles
| Acción | Teclado | Gamepad | Táctil |
|---|---|---|---|
| Mover | ← → / A D | Stick izq / D-pad | Botones ◀ ▶ (abajo-izq) |
| Saltar | Espacio / Z / ↑ / W | A | Botón **A** (abajo-der) |
| Atacar | X / J | X | Botón **B** |
| Dash | Shift / K | B | Botón **B** (mantener en el aire) |
| Pausa | Esc / P | Start | Botón ⏸ (arriba-der) |
| Interactuar | E / Enter | Y | Botón **A** |

- Táctil: aparece solo si hay `pointer: coarse` o un toque real. **Multitouch** real (punteros
  independientes por botón). Tamaño ajustable en Opciones (Pequeño / Normal / Grande) y opacidad.
- Gamepad: soporte nativo de Phaser (`this.input.gamepad`), con zona muerta 0.25.

### 4.5 Menús y pantallas
Título → Intro (historieta con texto) → Mapa de mundos (selección, muestra progreso) → Juego →
Pausa → Opciones → Créditos → Final. Todo con navegación por teclado, mouse y táctil.

- **Título:** logo animado, "Continuar" si hay partida, "Nueva partida", "Mundos", "Opciones",
  "Memorias", "Créditos".
- **Pausa:** Reanudar / Opciones / Reiniciar mundo / Salir al mapa.
- **Opciones:** volumen general, música, efectos, tamaño de controles táctiles, pantalla completa,
  vibración, "borrar progreso".
- **Logros:** pantalla con 8 medallas, bloqueadas en gris.

---

## 5. Enemigos (11 tipos + 5 jefes)

| Nombre | Arte | Comportamiento | Cómo se vence |
|---|---|---|---|
| **Broto** | alien verde | Patrulla y da la vuelta en bordes | Pisarlo / ataque |
| **Saltarín** | criatura amarilla | Salta en arcos hacia Nima | Pisarlo en el aire / ataque |
| **Volador** | criatura alada marrón | Vuela en senoide, se lanza en picada si estás debajo | Ataque aéreo |
| **Escupidor** | caja con cara | Fijo, dispara proyectiles en 3 tiempos | Ataque (2 golpes) |
| **Perseguidor** | robot azul | Persigue en tierra, más rápido, salta obstáculos | Dash / ataque por detrás |
| **Bomba** | alien rosa | Flota, suelta bombas con temporizador | Ataque en el aire |
| **Acorazado** | robot gris | Camina lento, 3 de vida, embiste al acercarte | 3 golpes / dash |
| **Espora** | alien naranja | Enjambre de 3, errático y rápido | Ataque en área |
| **Araña de Grieta** | 1-bit | Cuelga del techo, cae si pasás debajo | Ataque |
| **Eco** | 1-bit (silueta) | Copia tu posición en espejo horizontal | Ataque al iluminarlo |
| **Cristal** | cristal violeta | Estático, dispara en cruz | Ataque |

**Jefes** (patrón por fases, telegrafiado, sin daño injusto):
1. **Guardián Raíz** — raíces que suben del piso + salto sísmico. 2 fases.
2. **Avispa Reina** — vuelo en ocho, aguijonazo en picada, invoca avispas. 2 fases.
3. **Custodio de Ceniza** — bolas de fuego en abanico, dash de brazo, lluvia de brasas. 3 fases.
4. **El Vacío** — se teletransporta, ondas de choque, apaga la luz (pantalla casi negra). 3 fases.
5. **El Silencio** — 3 fases: copia tus movimientos, invoca ecos, fase final a oscuras con el farol.

---

## 6. Arte

- **Base:** Kenney *Pixel Platformer* (tiles 18×18, personajes 24×24) para los mundos 1–3 y 5.
- **Mundo 4:** Kenney *1-Bit Platformer Pack* (tiles 16×16 escalados a 18 px de grilla).
- **UI:** Kenney *Pixel UI Pack* (9-slice) + *Input Prompts Pixel* para iconos de teclado/gamepad.
- **Fuente:** *Kenney Mini Square* (títulos) y *Kenney Pixel Square* (texto), empaquetadas como webfont.
- **Sprites propios generados por código** (Python + PIL, misma resolución y paleta):
  - Nima (idle 4, correr 6, salto 2, caída 2, dash 2, ataque 3, daño 1, muerte 4)
  - 5 jefes + 11 enemigos que el pack no cubre (silueta del Eco, Cristal, Vacío)
  - Cohete de checkpoint, portal de fragmento, plataformas móviles de cristal
  - Logo del juego
- **Regla de estilo:** sólo entra al proyecto lo que sea pixel art de 16–24 px con paleta limitada.
  Se descartan los packs vectoriales (Game Icons, Particle Pack) y todo lo que no combine.

---

## 7. Audio

- **Efectos:** Kenney *Digital Audio* + *Interface Sounds* (salto, moneda, golpe, daño, dash, checkpoint,
  puerta, UI, muerte).
- **Música:** motor de chiptune propio (WebAudio) con un tema por mundo (escala, tempo, timbres y
  bajo distintos), loop infinito, sin peso en el paquete.
- **Stingers:** Kenney *Music Jingles* para victoria de mundo, game over y aparición de jefe.
- **Mundo 4:** sin melodía; drone + campanillas, para que se sienta distinto.

---

## 8. PWA

- `manifest.webmanifest` con iconos 192/512, `display: fullscreen`, orientación landscape.
- Service worker con precache de todo el build (offline completo). Estrategia: cache-first con
  actualización en segundo plano.
- Botón de pantalla completa y bloqueo de orientación cuando el navegador lo permite.
- Pausa automática al perder foco (`visibilitychange`) para no morir fuera de la pestaña.

---

## 9. Supuestos y recortes

- **5 mundos de un nivel cada uno** (no sub-niveles). Cada nivel es largo y tiene 2–3 checkpoints.
- Los jefes son 5; los dos primeros tienen 2 fases, el resto 3.
- Sin sistema de mejoras comprables: las habilidades se desbloquean por historia (doble salto en M2,
  dash en M3). Se avisa en pantalla al desbloquear.
- Sin multijugador ni ranking online. El "ranking" es local (mejor score por mundo).
- Los textos están en español rioplatense.
- El guardado es local; no hay cuentas.
