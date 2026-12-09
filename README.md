# Brigette Taipe · Estudio de Belleza Integral 3D

Estudio de Belleza Integral en 3D de Brigette Taipe: un salón de paredes rosa y piso de nogal que se recorre por 5 zonas (Recepción, trofeos y estudios; Espera, TV y comida; Estilismo y habilidades; Lavado e insumos; Manicura y cabina). Brigette atiende en la recepción con su café, y sus perritos Docky y Boby descansan en sus camitas.

**Página publicada:** pendiente

## Publicarla en 2 minutos (Netlify)

1. Descarga [`subir-a-netlify.zip`](subir-a-netlify.zip) (botón **Download raw file**) y descomprímelo.
2. Inicia sesión en https://app.netlify.com.
3. Abre https://app.netlify.com/drop y arrastra la carpeta `subir-a-netlify`.
4. Cambia el nombre del proyecto a `brigette-beauty-studio`: **Project configuration → Change project name**.

Queda en `https://brigette-beauty-studio.netlify.app`. El zip es la página al 2026-12-09; si la cambias, vuelve a generarlo (ver DESPLIEGUE.md).

## Verla en tu computadora

```bash
npm install
npm run dev
```

Abre la dirección que aparece (normalmente http://localhost:5173). Cada zona tiene su dirección: `#zona-1` … `#zona-5` al final de la dirección abre directo esa zona.

Para ver la versión final, igual a la publicada: `npm run build` y después `npm run preview`.

## Rendimiento

La página se adapta sola al aparato. Al cargar reconoce la tarjeta gráfica y elige uno de tres niveles:

- **Alto:** en computadoras y celulares potentes, con brillo y sombras suaves.
- **Medio:** sin brillo y con menos resolución.
- **Bajo:** materiales simples, sombras dibujadas y 30 cuadros por segundo.

Si la página va lenta, baja de nivel sola y lo recuerda por 7 días.

- **Modo ligero:** el botón de la barra de arriba fuerza el nivel bajo en cualquier celular.
- **Medir en tu celular:** agrega `?fps` al final de la dirección (por ejemplo `https://brigette-beauty-studio.netlify.app/?fps`). Arriba aparecen los cuadros por segundo, el nivel, los objetos, los polígonos y la tarjeta gráfica.
- **Probar un nivel:** `?calidad=alto`, `?calidad=medio` o `?calidad=bajo`; `?calidad=auto` vuelve a detectar.

| | Antes (2026-12-08) | Ahora |
|---|---|---|
| Polígonos de toda la escena | 290 mil | 49 mil |
| Objetos dibujados por cuadro en celular | 500 a 900 | 50 a 90 por zona |
| Polígonos dibujados por cuadro en celular | 150 a 270 mil | 8 a 12 mil |
| Luces | 7 | 3 |
| Sombras | se recalculaban en cada cuadro | se calculan una sola vez |
| Celular lento simulado (procesador 6 veces más lento) | 21 a 42 fps | 56 a 60 fps (baja sola a calidad media) |

Las reglas para que siga así (antes de agregar cosas a la escena) están en [AGENTS.md](AGENTS.md), en la sección Rendimiento.

## Cambiar los textos

Todo el texto está en `src/data/studioData.js`. Cambia ahí lo que quieras sin tocar la escena.

## Estructura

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
- `src/calidad/`: niveles de calidad automáticos (igual en todas las páginas del curso).

## Otras formas de publicarla

La guía completa para Netlify, GitHub Pages y Vercel está en [DESPLIEGUE.md](DESPLIEGUE.md). En cualquiera, la dirección lleva el nombre de Brigette Taipe:

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://brigettetaipe.github.io/brigette-beauty-studio/` |
| Netlify | `https://brigette-beauty-studio.netlify.app` |
| Vercel | `https://brigette-beauty-studio.vercel.app` |

Si usas un agente (Antigravity, Claude, Cursor…), pídele: *"Publica esta página siguiendo DESPLIEGUE.md"*. En Antigravity también puedes escribir `/desplegar`.

---

Hecho con [Three.js](https://threejs.org) y [Vite](https://vite.dev).
