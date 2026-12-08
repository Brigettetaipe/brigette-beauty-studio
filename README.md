# Brigette Taipe · Estudio de Belleza Integral 3D

Estudio de Belleza Integral en 3D de Brigette Taipe: un salón que se recorre por 5 zonas (Recepción, trofeos y estudios; Espera, TV y comida; Estilismo y habilidades; Lavado e insumos; Manicura y cabina), con sus perritos Docky y Boby.

**Página publicada:** pendiente

## Publicarla en 2 minutos (Netlify)

1. Descarga [`subir-a-netlify.zip`](subir-a-netlify.zip) (botón **Download raw file**) y descomprímelo.
2. Inicia sesión en https://app.netlify.com.
3. Abre https://app.netlify.com/drop y arrastra la carpeta `subir-a-netlify`.
4. Cambia el nombre del proyecto a `brigette-beauty-studio`: **Project configuration → Change project name**.

Queda en `https://brigette-beauty-studio.netlify.app`. El zip es la página al 2026-12-08; si la cambias, vuelve a generarlo (ver DESPLIEGUE.md).

## Verla en tu computadora

```bash
npm install
npm run dev
```

Abre la dirección que aparece (normalmente http://localhost:5173).

Para ver la versión final, igual a la publicada: `npm run build` y después `npm run preview`.

## Cambiar los textos

Todo el texto está en `src/data/studioData.js`. Cambia ahí lo que quieras sin tocar la escena.

## Estructura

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
