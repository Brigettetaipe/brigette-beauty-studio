# Brigette Taipe · Estudio de Belleza Integral 3D: guía para agentes

Lee esto antes de tocar el proyecto. Antigravity, Claude, Cursor y Codex leen este archivo.

## Qué es

Estudio de Belleza Integral en 3D de Brigette Taipe: un salón de paredes rosa y piso de nogal que se recorre por 5 zonas (Recepción, trofeos y estudios; Espera, TV y comida; Estilismo y habilidades; Lavado e insumos; Manicura y cabina). Brigette atiende en la recepción con su café, y sus perritos Docky y Boby descansan en sus camitas.

## Tipo de proyecto

Página estática: Three.js + Vite. Sin backend, sin base de datos, sin variables de entorno.

- `npm install`, luego `npm run dev` para desarrollar (http://localhost:5173).
- `npm run build` genera `dist/`; `npm run preview` la sirve para verla.
- No abras `dist/index.html` con doble clic: los módulos de JavaScript necesitan `http://`.

## Dónde está cada cosa

- `src/data/studioData.js`: todos los textos: perfil, las 5 zonas y cada objeto que se puede descubrir.
- `src/main.js`: arranque, luces, cámara, recorrido, puntos para descubrir, panel y navegación.
- `src/scene/architecture.js`: salón: piso en espiga, paredes, ventanas en arco, techo con tiras LED, lámparas y plantas.
- `src/scene/characters.js`: Brigette en la recepción y los perritos Docky y Boby con sus camitas.
- `src/scene/zones/receptionZone.js`: vitrina de trofeos, recepción, letrero, diplomas, consola de estudio y estante de productos.
- `src/scene/zones/waitingZone.js`: sala de espera: TV con lookbook, sillones rosa pálido, mesa de lectura, zona de comida y perritos.
- `src/scene/zones/stylingZone.js`: estaciones de estilismo (espejos LED, sillas negras, carritos) y las 6 habilidades en 3D.
- `src/scene/zones/washZone.js`: lavacabezas, tablero eléctrico, extractor de aire y estante de insumos.
- `src/scene/zones/servicesZone.js`: manicura, exhibidor de esmaltes, pedicura spa y cabina facial.
- `src/scene/materials.js`: materiales, texturas (parquet, mármol) y letreros dibujados en canvas.
- `src/scene/kit.js`: piezas reutilizables: geometrías, canvas y etiquetas.
- `src/style.css`: estilos de la interfaz (tema claro).
- `src/calidad/`: niveles de calidad automáticos (igual en todas las páginas del curso; no se edita aquí). Sus datos de tarjetas gráficas están en `public/gpu-benchmarks/`.

Para cambiar textos, edita solo `src/data/studioData.js`; no hace falta tocar la escena.

## Reglas

- Mantén `base: './'` en `vite.config.js` y las rutas relativas (nada que empiece con `/`). Así funciona en Netlify, GitHub Pages y Vercel con cualquier nombre.
- No subas `node_modules/` ni `dist/` (ya están en `.gitignore`).
- Si agregas o cambias librerías, usa `npm install` para que `package-lock.json` quede al día, y súbelo.
- Respeta mayúsculas y minúsculas en los nombres de archivo: el servidor las distingue aunque la Mac y Windows no.
- Si agregas piezas a la interfaz, usa los colores que ya están en la hoja de estilos.

## Rendimiento (obligatorio para cualquier cambio en la escena 3D)

Esta página tiene que ir fluida en celulares de gama media y baja, no solo en computadoras e iPhones nuevos. Antes de agregar o cambiar algo en la escena, respeta estas reglas:

- **Presupuesto:** toda la escena en **50.000 polígonos o menos**, y **150 objetos dibujados por cuadro o menos** en celular. Para medir, abre la página con `?fps` al final de la URL: arriba aparecen los fps, el nivel, los objetos y los polígonos.
- **No edites `calidad/calidad.js`.** Es igual en todas las páginas del curso. Elige el nivel (alto, medio o bajo) según el aparato y lo baja solo si la página va lenta. Para probar un nivel: `?calidad=alto`, `?calidad=medio`, `?calidad=bajo`; `?calidad=auto` vuelve a detectar.
- **Segmentos:**

  | Pieza | Máximo |
  |---|---|
  | Cajas redondeadas | 1 segmento (paredes y pisos: caja simple) |
  | Esferas | chicas 8×6, medianas 16×12, grandes 24×16 |
  | Cilindros | 12 a 16 lados |
  | Toros | 6×24 |
  | Tornos | 24 |
  | Extrusiones y texto 3D | `bevelSegments: 1`, `curveSegments: 4` |
  | Cápsulas | `(r, l, 2, 8)` |

- **Muchas piezas iguales** (pasto, público, gotas, asientos): un solo `InstancedMesh` registrado con `calidad.registrarDensidad(malla)`, para que en celulares débiles se muestren menos.
- **Luces:** como máximo 3 luces reales (cielo, sol y una más). Lo que brilla (pantallas, LEDs, lámparas, letreros) usa un material emisivo, no una luz.
- **Sombras:**
  - Están congeladas: se calculan una vez. Si mueves de lugar algo grande, llama a `calidad.actualizarSombras()`.
  - Solo los objetos grandes proyectan sombra; nada chico lleva `castShadow`.
- **Efectos caros:**
  - El brillo (bloom) solo si `calidad.ajustes.brillo`.
  - Espejos, agua con reflejo, vidrio con `transmission` y `MeshPhysicalMaterial` solo si `calidad.ajustes.efectosCaros`.
- **Piezas nuevas:**
  - Las fijas van dentro del grupo de su zona, que se junta en una sola malla al cargar.
  - Si una pieza se puede tocar (se resalta o abre una ficha), márcala con `userData.interactivo = true`; si se mueve, con `userData.anima = true`. Si no, se junta con el resto y deja de responder.
- **Texturas dibujadas en canvas:** el tamaño se pide con `calidad.tex(1024)` (en celulares débiles sale a la mitad).
- **No uses `Math.min(devicePixelRatio, …)`:** usa `calidad.pixelRatio()`.

### En este proyecto

- **Piezas:** `src/scene/kit.js` recorta los segmentos solo según el tamaño de cada pieza. `box()` con redondeo de 2,5 cm o más usa una caja biselada de 44 triángulos; con menos, una caja simple.
- **Calidad y luces:** `src/main.js` arranca la calidad (`calidad.iniciar()` y `calidad.conectar(...)`) y la aplica en `aplicarCalidad()`, que decide el brillo, las luces LED y el tamaño de la sombra. Hay 3 luces: cielo, sol y relleno. No agregues `PointLight`.
- **La sombra del sol:** cubre todo el salón y se calcula una sola vez.
- **`optimizarEscena()` en `src/main.js`:**
  - Comparte los materiales iguales.
  - Pasa el color de las piezas a los vértices, así las que solo cambian de color se juntan.
  - Junta todo lo fijo en 5 tramos, uno por zona.
- **Objetos que se pueden tocar:** basta con registrarlos con `register(...)` en su zona. Cada uno recibe sola una silueta invisible con su forma exacta: con ella se detecta el clic o el toque y, al pasar el mouse, se enciende como un velo rosa. No hace falta marcarlos como `interactivo`.
- **Marcas que usa la escena:**
  - `userData.movil`: se mueve entero (aspas del extractor, emblemas de habilidades, pétalos). Sus piezas se juntan solo entre ellas.
  - `userData.anima`: personajes con partes que se mueven (Brigette, Docky, Boby). `userData.juntarDentro` lista sus partes rígidas, que sí se juntan.
  - `userData.noJuntar`: queda suelto (el techo, que se oculta en la vista general, y las pantallas del TV, que cambian de imagen).
  - `userData.extra`: vapor, burbujas, bruma y "zzz"; se ocultan en calidad baja.
  - `material.userData.sinCompartir`: materiales que cambian solos (la luz UV de manicura).
- **Sombras falsas:** si agregas un mueble grande al piso, súmalo a `apoyos` (`ctx.apoyos.push(mueble)`). En calidad baja lleva su sombra falsa.

## Publicar

Si te piden publicar o desplegar, sigue **DESPLIEGUE.md** paso a paso (también está el flujo `/desplegar`). La dirección final tiene que llevar el nombre de Brigette Taipe: el nombre corto es `brigette-beauty-studio` en las tres plataformas. Nunca dejes el nombre al azar que proponen Netlify o Vercel.

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://brigettetaipe.github.io/brigette-beauty-studio/` |
| Netlify | `https://brigette-beauty-studio.netlify.app` |
| Vercel | `https://brigette-beauty-studio.vercel.app` |

`subir-a-netlify.zip` es la página lista para arrastrar a Netlify Drop (generada el 2026-12-09). **Si cambias la página, vuelve a generarlo** con `npm run build && rm -f subir-a-netlify.zip && cd dist && zip -r ../subir-a-netlify.zip . && cd ..` y súbelo junto con el cambio.

Estado al 2026-12-09: aún no está publicada. Repo: `Brigettetaipe/brigette-beauty-studio`, rama `main`.

## Historia

- 2026-12-08: versión original de Brigettetaipe.
- 2026-12-08: se corrigió `package-lock.json` (no coincidía con `package.json` y la instalación limpia fallaba) y se agregaron `vite.config.js` con `base: './'` y el flujo de GitHub Pages.
- 2026-12-08: rediseño visual completo: salón con piso de nogal en espiga, ventanas en arco, luz cálida y sombras suaves; Brigette animada en la recepción; Docky y Boby nuevos; sillas, espejos LED, lavacabezas, pedicura y cabina con más detalle; habilidades como medallones flotantes; puntos para descubrir, contador de rincones y vista general; interfaz clara y adaptada al celular. Se conservaron todos sus textos.
- 2026-12-08: guía de despliegue (`DESPLIEGUE.md`), flujo `/desplegar`, configuración de Netlify y Vercel, y `subir-a-netlify.zip` listo para arrastrar.
- 2026-12-09: optimización para celulares de gama media y baja: niveles de calidad automáticos, botón "Modo ligero" y contador `?fps`. Además, 49 mil polígonos en vez de 290 mil, 50 a 90 objetos dibujados por zona en vez de 500 a 900, 3 luces en vez de 7 y sombras congeladas. En calidad alta se ve igual.
