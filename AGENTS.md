# Brigette Taipe · Estudio de Belleza Integral 3D: guía para agentes

Lee esto antes de tocar el proyecto. Antigravity, Claude, Cursor y Codex leen este archivo.

## Qué es

Estudio de Belleza Integral en 3D de Brigette Taipe: un salón que se recorre por 5 zonas (Recepción, trofeos y estudios; Espera, TV y comida; Estilismo y habilidades; Lavado e insumos; Manicura y cabina), con sus perritos Docky y Boby.

## Tipo de proyecto

Página estática: Three.js + Vite. Sin backend, sin base de datos, sin variables de entorno.

- `npm install`, luego `npm run dev` para desarrollar (http://localhost:5173).
- `npm run build` genera `dist/`; `npm run preview` la sirve para verla.
- No abras `dist/index.html` con doble clic: los módulos de JavaScript necesitan `http://`.

## Dónde está cada cosa

- `src/data/studioData.js`: todos los textos: zonas y objetos.
- `src/main.js`: arranque, cámara, interacción y navegación.
- `src/scene/architecture.js`: paredes, piso y estructura del salón.
- `src/scene/zones/receptionZone.js`: recepción.
- `src/scene/zones/achievementsZone.js`: trofeos y estudios.
- `src/scene/zones/stylingZone.js`: estilismo.
- `src/scene/zones/washZone.js`: lavado.
- `src/scene/zones/servicesZone.js`: manicura y cabina.
- `src/scene/materials.js`: materiales.
- `src/style.css`: estilos de la interfaz.

Para cambiar textos, edita solo `src/data/studioData.js`; no hace falta tocar la escena.

## Reglas

- Mantén `base: './'` en `vite.config.js` y las rutas relativas (nada que empiece con `/`). Así funciona en Netlify, GitHub Pages y Vercel con cualquier nombre.
- No subas `node_modules/` ni `dist/` (ya están en `.gitignore`).
- Si agregas o cambias librerías, usa `npm install` para que `package-lock.json` quede al día, y súbelo.
- Respeta mayúsculas y minúsculas en los nombres de archivo: el servidor las distingue aunque la Mac y Windows no.
- Si agregas piezas a la interfaz, usa los colores que ya están en la hoja de estilos.

## Publicar

Si te piden publicar o desplegar, sigue **DESPLIEGUE.md** paso a paso (también está el flujo `/desplegar`). La dirección final tiene que llevar el nombre de Brigette Taipe: el nombre corto es `brigette-beauty-studio` en las tres plataformas. Nunca dejes el nombre al azar que proponen Netlify o Vercel.

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://brigettetaipe.github.io/brigette-beauty-studio/` |
| Netlify | `https://brigette-beauty-studio.netlify.app` |
| Vercel | `https://brigette-beauty-studio.vercel.app` |

`subir-a-netlify.zip` es la página lista para arrastrar a Netlify Drop (generada el 2026-12-08). **Si cambias la página, vuelve a generarlo** con `npm run build && cd dist && zip -r ../subir-a-netlify.zip . && cd ..` y súbelo junto con el cambio.

Estado al 2026-12-08: aún no está publicada. Repo: `Brigettetaipe/brigette-beauty-studio`, rama `main`.

## Historia

- 2026-12-08: versión original de Brigettetaipe.
- 2026-12-08: se corrigió `package-lock.json` (no coincidía con `package.json` y la instalación limpia fallaba) y se agregaron `vite.config.js` con `base: './'` y el flujo de GitHub Pages.
- 2026-12-08: guía de despliegue (`DESPLIEGUE.md`), flujo `/desplegar`, configuración de Netlify y Vercel, y `subir-a-netlify.zip` listo para arrastrar.

