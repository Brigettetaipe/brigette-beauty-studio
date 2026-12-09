# Cómo publicar esta página: Netlify, GitHub Pages o Vercel

Esta guía sirve para hacerlo a mano o para pasársela a un agente (Antigravity, Claude, Cursor…). Si eres un agente: léela completa antes de empezar, sigue solo la sección de la plataforma elegida y no te saltes la sección 1.

**Regla principal: la dirección final tiene que llevar el nombre de Brigette Taipe.** Por eso las tres plataformas usan el mismo nombre corto: **`brigette-beauty-studio`**.

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://brigettetaipe.github.io/brigette-beauty-studio/` |
| Netlify | `https://brigette-beauty-studio.netlify.app` |
| Vercel | `https://brigette-beauty-studio.vercel.app` |

Con una plataforma basta. **La más rápida es Netlify con el zip** (sección 2): el repo ya trae `subir-a-netlify.zip` listo para arrastrar.

## Qué tipo de proyecto es

Una página estática hecha con Three.js y compilada con Vite. `npm run build` genera la carpeta `dist/`, y eso es lo único que se publica. No tiene backend, base de datos ni variables secretas. La navegación no depende del servidor, así que no necesita reglas de redirección.

Archivos que ya están listos (no hay que cambiarlos):

- `subir-a-netlify.zip`: la carpeta `dist/` ya compilada y comprimida, con `index.html` en la raíz del zip.
- `vite.config.js` con `base: './'`: las rutas son relativas y funciona con cualquier nombre de repo o dominio. No lo cambies a `'/'`.
- `.github/workflows/deploy.yml`: publica en GitHub Pages.
- `netlify.toml`: le dice a Netlify que corra `npm run build` y publique `dist` con Node 22.
- `vercel.json`: lo mismo para Vercel.

## 1. Antes de empezar (en cualquier plataforma)

1. **Confirma el nombre corto: `brigette-beauty-studio`.** Si prefieres usar tu apellido, por ejemplo `brigette-tu-apellido`, cámbialo aquí y usa ese mismo en todos los pasos. Siempre en minúsculas, sin tildes ni ñ, con guiones en vez de espacios. Lo único obligatorio es que lleve `brigette`.
   Si en Netlify o Vercel ese nombre ya está ocupado, agrégale `-2026` al final (`brigette-beauty-studio-2026`).
2. **Haz público el repositorio** (para GitHub Pages y Vercel; Netlify con el zip no lo necesita). En GitHub: el repo → **Settings → General** → al final, **Danger Zone → Change repository visibility → Public**.
   Por qué: GitHub Pages gratis solo publica repos públicos (en privados pide GitHub Pro, que viene gratis con el GitHub Student Developer Pack). Y Vercel, en su plan gratis, bloquea repos privados cuando el último commit lo hizo otra cuenta: los últimos cambios los subió la cuenta del profesor.
   Con la terminal: `gh repo edit Brigettetaipe/brigette-beauty-studio --visibility public --accept-visibility-change-consequences`
3. **Trae la versión más reciente** a tu computadora: `git pull`.
4. **Comprueba que compila:** `npm ci` y después `npm run build`. Debe terminar sin errores y crear `dist/`. Para verla: `npm run preview`. (Abrir `dist/index.html` con doble clic no funciona porque el navegador exige servir los módulos por `http://`; online no pasa.)

## 2. Opción A: Netlify

Dirección: `https://brigette-beauty-studio.netlify.app`

En Netlify no hace falta renombrar el repo: la dirección sale del nombre del proyecto.

### A1. La más rápida: arrastrar `subir-a-netlify.zip`

1. **Descarga el zip.** En GitHub, abre el repo → clic en `subir-a-netlify.zip` → botón de descarga (**Download raw file**, la flecha hacia abajo). Si ya tienes el repo en tu computadora, haz `git pull` y el zip está en la carpeta.
2. **Descomprímelo** con doble clic. Queda una carpeta `subir-a-netlify` con `index.html` adentro.
3. Entra a https://app.netlify.com e **inicia sesión** (o crea la cuenta con GitHub, gratis). Hazlo antes de arrastrar, para que la página quede guardada en tu cuenta.
4. Abre https://app.netlify.com/drop y **arrastra la carpeta `subir-a-netlify`**. Arrastra la carpeta descomprimida, no el zip: así lo pide Netlify.
5. Netlify le pone un nombre al azar (tipo `jolly-cupcake-123`). Cámbialo: **Project configuration → General → Project details → Change project name** → `brigette-beauty-studio` → **Save**.
6. Listo: `https://brigette-beauty-studio.netlify.app`.

El zip es una foto de la página al 2026-12-09. Si después cambias algo, vuelve a generarlo (sección 6) y, en tu proyecto de Netlify, entra a **Deploys** y arrastra la carpeta nueva en el recuadro de "drag and drop". O usa A2, que se actualiza sola.

### A2. Conectado a GitHub (se actualiza sola con cada push)

1. En https://app.netlify.com: **Add new project → Import an existing project → GitHub.** Autoriza a Netlify y elige el repo `brigette-beauty-studio`. Si no aparece, entra a "Configure the Netlify app on GitHub" y dale acceso a ese repo.
2. Netlify lee `netlify.toml`: comando `npm run build`, carpeta `dist`. Rama: `main`. No cambies nada.
3. En **Project name** escribe `brigette-beauty-studio` y pulsa **Deploy**. Si no te pidió el nombre, cámbialo como en el paso 5 de A1.
4. Listo: `https://brigette-beauty-studio.netlify.app`. Cada push a `main` la vuelve a publicar sola.

## 3. Opción B: GitHub Pages

Dirección: `https://brigettetaipe.github.io/brigette-beauty-studio/`

En GitHub Pages la dirección sale del nombre del repo, así que el repo tiene que llamarse `brigette-beauty-studio`. Necesita el repo público (sección 1, paso 2).

1. El repo ya se llama `brigette-beauty-studio`: no hay que renombrarlo.
2. **Activa Pages:** **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   Con la terminal: `gh api -X POST repos/Brigettetaipe/brigette-beauty-studio/pages -f build_type=workflow`
3. **Lanza la publicación:** pestaña **Actions** → **Deploy a GitHub Pages** → **Run workflow** → rama `main` → **Run workflow**.
   Con la terminal: `gh workflow run deploy.yml --repo Brigettetaipe/brigette-beauty-studio` y revisa el estado con `gh run list --repo Brigettetaipe/brigette-beauty-studio --workflow deploy.yml --limit 1` hasta que diga `completed` y `success`.
4. Cuando quede en verde (1 o 2 minutos), la página está en `https://brigettetaipe.github.io/brigette-beauty-studio/`. Desde ahí, cada push a `main` la vuelve a publicar sola.

Si el flujo aparece como **skipped**: Pages no estaba activado cuando se subió el commit. Actívalo y lánzalo a mano.

## 4. Opción C: Vercel

Dirección: `https://brigette-beauty-studio.vercel.app`

En Vercel tampoco hace falta renombrar el repo. Sí necesita el repo público (sección 1, paso 2).

1. Entra a https://vercel.com/signup, elige el plan **Hobby** (gratis) y **Continue with GitHub**.
2. Ve a https://vercel.com/new → **Import Git Repository** → elige `brigette-beauty-studio` → **Import**. Si no aparece, pulsa "Adjust GitHub App Permissions" y dale acceso a ese repo.
3. En **Project Name** escribe `brigette-beauty-studio`.
4. **Framework Preset: Vite** (lo detecta solo; `vercel.json` ya fija `npm run build` y la carpeta `dist`). Pulsa **Deploy**.
5. Revisa la dirección. Si `brigette-beauty-studio.vercel.app` estaba libre, ya es esa. Si Vercel le agregó algo (por ejemplo `brigette-beauty-studio-abc123.vercel.app`): **Settings → Domains → Add Domain** → `brigette-beauty-studio.vercel.app` (o `brigette-beauty-studio-2026.vercel.app` si está ocupado) → **Add**.
6. Cada push a `main` la vuelve a publicar sola.

Si sale **"Deployment blocked"** o **"Git author … must have access"**: el repo sigue privado. Hazlo público y vuelve a desplegar: **Deployments → ⋯ → Redeploy**.

## 5. Comprobar que funciona

1. Abre la dirección. Debe salir la portada y, al entrar, la escena 3D. Pruébala también en el celular.
2. Abre la consola del navegador (clic derecho → Inspeccionar → Console): no debe haber errores, salvo quizá un 404 de `favicon.ico`, que no importa.
3. Desde la terminal (cambia la dirección por la tuya; termina en `/`):

```bash
URL=https://brigette-beauty-studio.netlify.app/
curl -sI "$URL" | head -1                         # debe decir 200
JS=$(curl -s "$URL" | grep -o 'assets/[^"]*\.js' | head -1)
curl -sI "$URL$JS" | head -1                      # también 200
```

## 6. Después de publicar, o si cambias la página

1. En `README.md`, cambia la línea `**Página publicada:** pendiente` por la dirección real.
2. En GitHub, en la portada del repo, pulsa el engranaje junto a **About** → **Website** → pega la dirección → **Save**.
3. Si cambiaste la página, **vuelve a generar `subir-a-netlify.zip`** para que no quede viejo:

```bash
npm run build
rm -f subir-a-netlify.zip && cd dist && zip -r ../subir-a-netlify.zip . && cd ..
```

   En Windows: `npm run build`, abre la carpeta `dist`, selecciona todo lo que hay adentro → clic derecho → **Comprimir en archivo ZIP** → nómbralo `subir-a-netlify.zip` y muévelo a la raíz del repo. Comprime lo de adentro de `dist`, no la carpeta `dist`: `index.html` tiene que quedar en la raíz del zip.

4. Sube los cambios:

```bash
git add README.md subir-a-netlify.zip
git commit -m "Actualiza la página publicada"
git push
```

## Problemas frecuentes

| Qué pasa | Qué hacer |
|---|---|
| Netlify Drop muestra "Page not found" | Arrastraste una carpeta que no tiene `index.html` directo adentro. Arrastra la carpeta `subir-a-netlify` que sale al descomprimir. |
| GitHub Pages da 404 | Espera 2 minutos. Revisa que **Settings → Pages** diga "Your site is live" y que el flujo de **Actions** esté en verde. |
| El flujo de Actions sale "skipped" | Pages no estaba activado. Actívalo (Source: GitHub Actions) y lánzalo a mano. |
| La página sale en blanco | Si la abriste con doble clic desde `dist/`, usa `npm run preview`. Si es online, revisa que `vite.config.js` siga con `base: './'`. |
| Falla `npm ci` | `package.json` y `package-lock.json` no coinciden. Corre `npm install`, prueba `npm run build` y sube los dos archivos. |
| Una imagen o archivo da 404 solo online | El servidor distingue mayúsculas: `Foto.png` y `foto.png` son distintos. El nombre en el código debe ser idéntico al del archivo. |
| "Name already taken" en Netlify o Vercel | Usa `brigette-beauty-studio-2026` o agrega tu apellido. Que siga llevando tu nombre. |
| Vercel: "Git author … must have access" | El repo es privado. Hazlo público y vuelve a desplegar. |
