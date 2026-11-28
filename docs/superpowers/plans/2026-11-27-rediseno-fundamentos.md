# Rediseño del portafolio — Plan 1: motor y fundamentos

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar el portafolio corriendo sobre Vite + React 19 con el sistema de diseño nuevo instalado como tokens verificados, sin haber cambiado todavía ninguna sección.

**Architecture:** Dos movimientos secuenciales. Primero el motor: Vite sustituye a CRA y React 19 a React 17, con el sitio viéndose idéntico al terminar — esa igualdad es el control de que la migración no rompió nada. Después los fundamentos: color, tipografía, espaciado y retícula entran como variables CSS con tests que fallan si el contraste o la escala se degradan. Las secciones se construyen en el Plan 2, encima de tokens que ya existen en código.

**Tech Stack:** Vite 8, `@vitejs/plugin-react` 6, React 19.3.1, Vitest + jsdom, `@testing-library/react` 16, i18next 27, react-i18next 18, react-toastify 11, react-icons 5, `@emailjs/browser` 5.

**Spec:** `docs/superpowers/specs/2026-11-27-rediseno-portafolio-design.md`

## Este plan es el 1 de 3

El spec §17 define 9 fases. Este plan cubre las fases 1-4. Las 5-9 van en planes
posteriores, y la razón no es longitud: el código real de las secciones debe
planearse **contra tokens que existan**, no contra tokens propuestos. Planear el
hero ahora significa inventar su JSX a ciegas; planearlo cuando `--text-4xl` y
`--accent` son código es planearlo sobre terreno firme.

| Plan | Fases del spec | Entrega |
|---|---|---|
| **1 (este)** | 1-4 | motor migrado, sistema de diseño en código, datos tipados |
| 2 | 5-6 | las 7 secciones de §8 y el detalle de proyecto |
| 3 | 7-9 | capa de animación, preloader rediseñado, verificación final |

Si prefieres los tres planes escritos de una vez antes de ejecutar nada, dilo y
los escribo.

## Global Constraints

Valores copiados literalmente del spec. Aplican a toda tarea.

- React y react-dom: **19.3.1**. No 18.
- Build: **Vite 8** con `@vitejs/plugin-react` 6 (el plugin exige Vite 8).
- `react-i18next` **18** exige `i18next` **>= 27**: es una subida acoplada, nunca por separado.
- Contraste mínimo: **4.5:1** texto normal, **3:1** componentes de interfaz y anillo de foco. WCAG AA en ambos temas.
- El acento mantiene el mismo tono (~28°) en los dos temas. `--accent-fill` es **idéntico** en ambos: `#C2650F`, con texto `#0B0D10` encima.
- Tres pesos tipográficos: **400, 500, 600**. El 700 no existe.
- Ocho pasos de escala tipográfica. Ni uno más.
- Escala de espaciado base 4: `4 8 12 16 24 32 48 64 96 128`. Sin excepciones.
- Breakpoints `min-width`: **640 / 768 / 1024 / 1280**.
- Presupuesto de tamaño: **200 kB gzip de JS**, **25 kB gzip de CSS**.
- Ninguna animación por encima de **400ms**.
- Cero retraso simulado sobre datos que ya están en el bundle.
- `base` de Vite: `/blog/`. Las rutas de `index.html` se escriben con `%BASE_URL%`, nunca absolutas a mano.
- Sourcemaps desactivados en producción.
- Todo arreglo de bug se prueba rompiéndolo primero, para confirmar que el test lo detecta.

## Review Focus

Cinco clases de entrada que el spec implica y que ninguna tarea probaría por
defecto, ordenadas por probabilidad de morder a una persona real. Cada línea
tiene su test asignado a la tarea que posee el código.

1. **Idioma del navegador con región** (`es-PE`, `en-US`, `es-419`). El detector devuelve el código con región; toda comparación `=== 'es'` falla y el selector queda inservible mostrando "ES-PE". → Task 2.
2. **`localStorage` inaccesible** (ventana privada, cookies bloqueadas, cuota llena). `ThemeContext` lo lee en el inicializador de `useState` sin `try/catch`: una excepción ahí no degrada el tema, impide que la aplicación arranque. → Task 5.
3. **`window.load` que nunca dispara** (una imagen o fuente colgada). El preloader debe cerrarse por su techo de 1500ms y liberar el scroll igual. → Task 1.
4. **`prefers-reduced-motion: reduce` activo.** El sitio debe quedar completamente navegable y el preloader debe completar su ciclo, no quedarse esperando una transición que no ocurre. → Task 1.
5. **Viewport de 320px.** Sin scroll horizontal y sin desbordes del titular fluido, que es donde `clamp()` mal acotado rompe primero. → Task 7.

---

## File Structure

### Se crean

| Archivo | Responsabilidad |
|---|---|
| `index.html` (raíz) | documento de entrada de Vite; sustituye a `public/index.html` |
| `vite.config.js` | build, `base`, sourcemaps y configuración de Vitest |
| `src/main.jsx` | punto de entrada con `createRoot`; sustituye a `src/index.js` |
| `src/test/setup.js` | registro de matchers de jest-dom en Vitest |
| `src/styles/tokens.css` | variables de color de ambos temas, y solo eso |
| `src/styles/typography.css` | familias, escala, pesos, interlineado y tracking |
| `src/styles/layout.css` | contenedores, gutters, escala de espaciado, retícula |
| `src/styles/tokens.test.js` | verifica el contraste de las dos paletas y la identidad del acento |
| `src/content/projects.js` | los 17 proyectos como datos tipados con `slug` |
| `src/content/hero.js` | contenido del hero y bandera de disponibilidad |
| `src/content/content.test.js` | integridad de los datos y presencia de placeholders |
| `src/i18n/i18n.test.js` | paridad de claves es/en y resolución de traducciones |

### Se modifican

| Archivo | Cambio |
|---|---|
| `package.json` | dependencias, scripts, fuera `react-scripts` |
| `src/App.jsx` | `process.env.NODE_ENV` → `import.meta.env.PROD` (Task 1); capa anti-devtools fuera (Task 4) |
| `src/index.css` | importa los tres archivos de `styles/`; fuera el `@import` de fuentes |
| `src/i18n/i18n.js` | `supportedLngs` y normalización de región |
| `src/context/ThemeContext.jsx` | acceso a `localStorage` y `matchMedia` endurecido |
| `src/components/common/LazyImage.jsx` | `loading="lazy"` nativo (Task 3) |
| `.gitignore` | `dist`, `build`, `node_modules` |

### Se eliminan

`public/index.html`, `src/index.js`, `obfuscate.js` (Task 4), y la dependencia
`react-lazy-load-image-component` con su CSS (Task 3).

---

## Task 1: Migrar el motor a Vite 8 y React 19

El criterio de aceptación es que **el sitio se vea exactamente igual**. Esta
tarea no cambia diseño; si algo se ve distinto, es un fallo de migración.

**Files:**
- Create: `index.html`, `vite.config.js`, `src/main.jsx`, `src/test/setup.js`
- Modify: `package.json`, `src/App.jsx`, `.gitignore`
- Delete: `public/index.html`, `src/index.js`
- Test: `src/components/preloader/Preloader.test.jsx` (portado)

**Interfaces:**
- Consumes: nada.
- Produces: `import.meta.env.PROD` como forma de detectar producción; `npm run dev`, `npm run build`, `npm run test`; salida de build en `dist/`.

- [ ] **Step 1: Instalar el stack nuevo y retirar CRA**

```bash
npm uninstall react-scripts @testing-library/user-event
npm install react@19.3.1 react-dom@19.3.1
npm install -D vite@8 @vitejs/plugin-react@6 vitest jsdom \
  @testing-library/react@16 @testing-library/dom @testing-library/jest-dom
```

- [ ] **Step 2: Escribir `vite.config.js`**

```js
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/blog/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
  },
})
```

- [ ] **Step 3: Escribir `src/test/setup.js`**

```js
import '@testing-library/jest-dom/vitest'
```

`matchMedia` no existe en jsdom y `ThemeContext` lo llama. Se endurece en la
Task 5; aquí los tests inyectan su propio contexto, así que no hace falta
mockearlo todavía.

- [ ] **Step 4: Mover `index.html` a la raíz con las rutas corregidas**

Crear `index.html` en la raíz del proyecto y borrar `public/index.html`. Las
rutas van con `%BASE_URL%`: Vite las reescribe a `/blog/...` en el build, que es
lo que arregla el favicon y el manifest roto en GitHub Pages.

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Jhafet Cánepa — Desarrollador Full Stack</title>

  <link rel="icon" href="%BASE_URL%logo192.png" />
  <link rel="apple-touch-icon" href="%BASE_URL%logo192.png" />
  <link rel="manifest" href="%BASE_URL%manifest.json" />
  <meta name="theme-color" content="#0B0D10" />

  <meta name="description" content="Portafolio de Jhafet Cánepa — Desarrollador Full Stack" />
  <meta name="author" content="Jhafet Cánepa" />
  <meta property="og:title" content="Jhafet Cánepa — Desarrollador Full Stack" />
  <meta property="og:description" content="Portafolio de Jhafet Cánepa — Desarrollador Full Stack" />
  <meta property="og:url" content="https://jafcn09.github.io/blog/" />
  <meta property="og:type" content="website" />

  <script type="module" src="/src/main.jsx"></script>
</head>
<body>
  <div id="root"></div>
</body>
</html>
```

`og:url` apuntaba a `jhafetcanepa.github.io`, que no es el dominio del sitio. El
dominio real sale del campo `homepage` de `package.json`: `jafcn09.github.io`.

El `<script>` que bloqueaba F12 y el clic derecho **no se copia**. Se retira en
la Task 4, pero tampoco se migra aquí: migrarlo para borrarlo después es trabajo
tirado.

- [ ] **Step 5: Crear `src/main.jsx` y borrar `src/index.js`**

React 19 no tiene `ReactDOM.render`.

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './i18n/i18n'
import { ThemeProvider } from './context/ThemeContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
)
```

`StrictMode` monta, desmonta y vuelve a montar cada efecto en desarrollo. El
preloader tiene un bloqueo de scroll con limpieza, así que es exactamente el
componente que esto puede romper. El test del Step 8 lo cubre.

- [ ] **Step 6: Reemplazar `process.env.NODE_ENV` en `src/App.jsx`**

Vite no define `process.env`: dejarlo así lanza `ReferenceError` y la aplicación
no arranca. Es el fallo de migración más probable de toda la tarea.

```jsx
if (import.meta.env.PROD) {
```

- [ ] **Step 7: Actualizar `package.json`**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "optimize:images": "node optimize-final.js",
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

`gh-pages` pasa a publicar `dist`, no `build`. Desaparecen `obfuscate`,
`build:prod` y `eject`. Añadir a `.gitignore`:

```
node_modules
dist
build
```

Y sacar `build/` del control de versiones, que hoy mete 34 archivos y 15 MB de
churn en cada compilación:

```bash
git rm -r --cached build
```

- [ ] **Step 8: Portar el test del preloader y añadir los dos casos del Review Focus**

Sustituir el contenido de `src/components/preloader/Preloader.test.jsx`. Los dos
tests nuevos cubren los puntos 3 y 4 del Review Focus: `window.load` que nunca
dispara, y `prefers-reduced-motion` activo.

```jsx
import { describe, test, expect, afterEach, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { ThemeContext } from '../../context/ThemeContext'
import '../../i18n/i18n'
import Preloader from './Preloader'

const renderPreloader = ({ strict = false } = {}) => {
  const tree = (
    <ThemeContext.Provider value={{ isDark: true, toggleTheme: () => {} }}>
      <Preloader />
    </ThemeContext.Provider>
  )
  return render(strict ? <StrictMode>{tree}</StrictMode> : tree)
}

afterEach(() => {
  document.body.style.overflow = ''
  vi.unstubAllGlobals()
})

describe('Preloader', () => {
  test('bloquea el scroll mientras tapa el contenido y lo libera al salir', async () => {
    expect(document.body.style.overflow).toBe('')
    renderPreloader()
    expect(document.body.style.overflow).toBe('hidden')
    await waitFor(() => expect(document.body.style.overflow).toBe(''), { timeout: 5000 })
  }, 15000)

  test('se retira del DOM al terminar la carga', async () => {
    renderPreloader()
    expect(document.querySelector('.preloader')).not.toBeNull()
    await waitFor(() => expect(document.querySelector('.preloader')).toBeNull(), { timeout: 5000 })
  }, 15000)

  test('libera el scroll tambien bajo StrictMode', async () => {
    renderPreloader({ strict: true })
    await waitFor(() => expect(document.body.style.overflow).toBe(''), { timeout: 5000 })
  }, 15000)

  test('se cierra por su techo aunque window.load nunca dispare', async () => {
    Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true })
    renderPreloader()
    await waitFor(() => expect(document.querySelector('.preloader')).toBeNull(), { timeout: 5000 })
    Object.defineProperty(document, 'readyState', { value: 'complete', configurable: true })
  }, 15000)

  test('completa su ciclo con prefers-reduced-motion activo', async () => {
    vi.stubGlobal('matchMedia', (q) => ({
      matches: q.includes('prefers-reduced-motion'),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }))
    renderPreloader()
    await waitFor(() => expect(document.body.style.overflow).toBe(''), { timeout: 5000 })
  }, 15000)
})
```

- [ ] **Step 9: Ejecutar los tests y confirmar que pasan**

Run: `npm test`
Expected: PASS, 5 tests.

Si el test de `window.load` falla, el techo de 1500ms no está funcionando y es un
bug real, no un problema del test.

- [ ] **Step 10: Comprobar que el build funciona y medir la referencia**

Run: `npm run build`
Expected: build correcto, sin warnings.

```bash
gzip -c dist/assets/*.js  | wc -c
gzip -c dist/assets/*.css | wc -c
```

Anotar las dos cifras en el mensaje del commit. Son la línea base contra la que
se mide el presupuesto de 200 kB / 25 kB.

- [ ] **Step 11: Verificar a ojo que el sitio se ve igual**

Run: `npm run dev`
Comprobar: las 8 secciones presentes, tema claro y oscuro, es e en, el preloader
cierra, el carrusel avanza, el formulario valida. **Cualquier diferencia visual
es un fallo de esta tarea**, no una mejora.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "build: migrar de CRA a Vite 8 y React 19

El sitio se ve identico; esta igualdad es el control de la migracion.
Las rutas de index.html pasan a %BASE_URL%, lo que arregla el favicon
y el manifest que daban 404 en GitHub Pages.

JS: <cifra> kB gzip | CSS: <cifra> kB gzip"
```

---

## Task 2: Subir i18next y el resto de dependencias acopladas

**Files:**
- Modify: `package.json`, `src/i18n/i18n.js`, `src/components/common/ThemeLangControls.jsx`
- Create: `src/i18n/i18n.test.js`
- Test: `src/i18n/i18n.test.js`

**Interfaces:**
- Consumes: el stack de la Task 1.
- Produces: `i18n.resolvedLanguage` siempre devuelve `'es'` o `'en'`, nunca un código con región.

- [ ] **Step 1: Escribir el test de paridad e idioma regional, que debe fallar**

Cubre el punto 1 del Review Focus.

```js
import { describe, test, expect } from 'vitest'
import i18n from './i18n'
import es from './locales/es.json'
import en from './locales/en.json'

const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]
  )

describe('i18n', () => {
  test('es y en tienen exactamente las mismas claves', () => {
    const a = flatten(es)
    const b = flatten(en)
    expect(a.filter((k) => !b.includes(k))).toEqual([])
    expect(b.filter((k) => !a.includes(k))).toEqual([])
  })

  test('ninguna traduccion esta vacia', () => {
    for (const [lang, tree] of [['es', es], ['en', en]])
      for (const key of flatten(tree)) {
        const value = key.split('.').reduce((o, k) => o[k], tree)
        expect(typeof value === 'string' ? value.trim() : value, `${lang}:${key}`).not.toBe('')
      }
  })

  test.each(['es-PE', 'es-419', 'en-US', 'en-GB'])(
    'un idioma con region (%s) se normaliza a su base',
    async (lng) => {
      await i18n.changeLanguage(lng)
      expect(['es', 'en']).toContain(i18n.resolvedLanguage)
    }
  )

  test('resuelve traducciones en los dos idiomas', async () => {
    await i18n.changeLanguage('es')
    expect(i18n.t('preloader.welcome')).toBe('Bienvenido')
    await i18n.changeLanguage('en')
    expect(i18n.t('preloader.welcome')).toBe('Welcome')
  })

  test('interpola el año en el copyright', async () => {
    await i18n.changeLanguage('es')
    expect(i18n.t('footer.copyright', { year: 2026 })).toContain('2026')
  })
})
```

- [ ] **Step 2: Ejecutar el test y confirmar que falla**

Run: `npm test src/i18n/i18n.test.js`
Expected: FAIL en el caso regional. `resolvedLanguage` devuelve `es-PE`, porque
la configuración actual no declara `supportedLngs`.

- [ ] **Step 3: Subir las dependencias**

```bash
npm install i18next@27 react-i18next@18 react-toastify@11 react-icons@5 @emailjs/browser@5
npm uninstall emailjs-com
```

- [ ] **Step 4: Declarar `supportedLngs` en `src/i18n/i18n.js`**

```js
i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'es',
    supportedLngs: ['es', 'en'],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    resources: {
      es: { translation: es },
      en: { translation: en },
    },
  })
```

`load: 'languageOnly'` descarta la región, y `supportedLngs` impide que
`resolvedLanguage` devuelva algo fuera de la lista.

- [ ] **Step 5: Cambiar el import de emailjs en `src/components/contact/Contact.jsx`**

```jsx
import emailjs from '@emailjs/browser'
```

La firma de `sendForm(serviceId, templateId, form, publicKey)` no cambia.

- [ ] **Step 6: Ejecutar toda la batería**

Run: `npm test`
Expected: PASS. Si `react-i18next` 18 hubiera cambiado la API de `init`, el test
de resolución del Step 1 lo señala aquí y no en producción.

- [ ] **Step 7: Comprobar el formulario en el navegador**

Run: `npm run dev`
Enviar el formulario de contacto y confirmar que llega el correo. `@emailjs/browser`
es un paquete distinto, no solo una versión nueva.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "deps: subir i18next a 27 y react-i18next a 18, emailjs-com a @emailjs/browser

Declara supportedLngs y load: languageOnly, de modo que un navegador en
es-PE o en-US resuelve a es o en en lugar de dejar el selector de idioma
inservible. Test de paridad de claves anadido."
```

---

## Task 3: Eliminar `react-lazy-load-image-component`

**Files:**
- Modify: `src/components/common/LazyImage.jsx`, `src/components/common/lazyImage.css`, `package.json`
- Create: `src/components/common/LazyImage.test.jsx`
- Test: `src/components/common/LazyImage.test.jsx`

**Interfaces:**
- Consumes: el stack de la Task 1.
- Produces: `<LazyImage src alt className wrapperClassName onLoad onError />`. Desaparecen las props `effect`, `threshold`, `placeholderSrc`, `height` y `width`, que solo existían para la librería. Los consumidores (`Portfolio.jsx`, `PortfolioModal.jsx`) se actualizan en esta tarea.

- [ ] **Step 1: Escribir el test, que debe fallar**

```jsx
import { describe, test, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import LazyImage from './LazyImage'

describe('LazyImage', () => {
  test('usa carga diferida y decodificacion asincrona nativas', () => {
    render(<LazyImage src="/x.jpg" alt="retrato" />)
    const img = screen.getByAltText('retrato')
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
  })

  test('marca la imagen como cargada al dispararse onLoad', () => {
    render(<LazyImage src="/x.jpg" alt="retrato" />)
    const img = screen.getByAltText('retrato')
    expect(img.className).not.toContain('loaded')
    fireEvent.load(img)
    expect(img.className).toContain('loaded')
  })

  test('muestra un estado de error si la imagen falla', () => {
    render(<LazyImage src="/roto.jpg" alt="retrato" />)
    expect(document.querySelector('.lazy-image-error')).toBeNull()
    fireEvent.error(screen.getByAltText('retrato'))
    expect(document.querySelector('.lazy-image-error')).not.toBeNull()
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/components/common/LazyImage.test.jsx`
Expected: FAIL. `LazyLoadImage` no emite `loading` ni `decoding`.

- [ ] **Step 3: Reescribir `LazyImage.jsx` sin la librería**

```jsx
import React, { useState } from 'react'
import './lazyImage.css'

const LazyImage = ({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  onLoad = () => {},
  onError = () => {},
}) => {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  return (
    <div className={`lazy-image-wrapper ${wrapperClassName}`}>
      {!loaded && !failed && <div className="lazy-image-skeleton" />}

      {failed && (
        <div className="lazy-image-error">
          <span>{alt}</span>
        </div>
      )}

      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`lazy-image ${className} ${loaded ? 'loaded' : ''}`}
        onLoad={() => { setLoaded(true); onLoad() }}
        onError={() => { setFailed(true); onError() }}
      />
    </div>
  )
}

export default LazyImage
```

El icono `📷` del estado de error se va: un emoticono no es contenido accesible.
Queda el texto alternativo, que sí lo es.

- [ ] **Step 4: Quitar las props muertas en los dos consumidores**

En `src/components/portfolio/Portfolio.jsx` y `src/components/portfolio/PortfolioModal.jsx`,
borrar `effect="blur"` y `threshold={...}` de cada `<LazyImage>`. Son props que
ya no existen, y dejarlas es código huérfano.

- [ ] **Step 5: Desinstalar la dependencia y limpiar su CSS**

```bash
npm uninstall react-lazy-load-image-component
```

En `src/components/common/lazyImage.css`, borrar toda regla que apunte a clases
de la librería (`.lazy-load-image-background`, `.lazy-load-image-loaded`).

- [ ] **Step 6: Ejecutar los tests**

Run: `npm test`
Expected: PASS. Si queda algún import de la librería, Vite falla al resolverlo,
que es exactamente el aviso que se quiere.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "refactor: sustituir react-lazy-load-image-component por carga diferida nativa

loading=lazy y decoding=async cubren el caso sin dependencia. Quita una
libreria, su CSS y cuatro props que solo existian para alimentarla."
```

---

## Task 4: Retirar la ofuscación y la capa anti-devtools

> **BLOQUEADA.** El spec §11 la marca como cambio de criterio y exige
> confirmación explícita de Jhafet. No ejecutar sin ella. Si no se confirma, se
> salta y el plan continúa en la Task 5 sin más consecuencias.

**Files:**
- Modify: `src/App.jsx`, `package.json`
- Delete: `obfuscate.js`, `public/.htaccess`
- Test: `src/App.test.jsx`

**Interfaces:**
- Consumes: el stack de la Task 1.
- Produces: `App` sin efectos secundarios en `console` ni en el ciclo de depuración.

- [ ] **Step 1: Escribir el test, que debe fallar**

```jsx
import { describe, test, expect } from 'vitest'
import { render } from '@testing-library/react'
import fs from 'node:fs'
import { ThemeContext } from './context/ThemeContext'
import './i18n/i18n'
import App from './App'

const renderApp = () =>
  render(
    <ThemeContext.Provider value={{ isDark: true, toggleTheme: () => {} }}>
      <App />
    </ThemeContext.Provider>
  )

describe('App', () => {
  test('no silencia la consola', () => {
    const original = console.error
    renderApp()
    expect(console.error).toBe(original)
  })

  test('el codigo fuente no contiene sentencias debugger', () => {
    const source = fs.readFileSync('src/App.jsx', 'utf8')
    expect(source).not.toMatch(/\bdebugger\b/)
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/App.test.jsx`
Expected: FAIL en los dos casos.

- [ ] **Step 3: Vaciar el `useEffect` de `App.jsx`**

Borrar el bloque completo: las cuatro reasignaciones de `console`, el
`setInterval` con `debugger` y su `clearInterval`. `App` se queda sin ningún
`useEffect` y sin el import de `useEffect`.

- [ ] **Step 4: Borrar los archivos de la capa**

```bash
rm obfuscate.js public/.htaccess
npm uninstall javascript-obfuscator
```

`.htaccess` es inerte en GitHub Pages, que no corre Apache: sus cabeceras CSP y
su bloqueo de `.map` nunca se aplicaron. Los sourcemaps ya están desactivados
por `vite.config.js`, que es donde corresponde decidirlo.

- [ ] **Step 5: Ejecutar los tests y medir el bundle**

Run: `npm test && npm run build`
Expected: PASS. Anotar el tamaño: la referencia del bundle ofuscado era 2.08 MB
sin comprimir contra 118.57 kB gzip sin ofuscar.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: retirar la ofuscacion y la capa anti-devtools

No impedian ver el fuente, la pestana de red ni desactivar JS, y si
degradaban al visitante: sin clic derecho no se puede copiar un correo.
El debugger en intervalo de 1s congelaba la pestana. El .htaccess era
inerte en GitHub Pages."
```

---

## Task 5: Tokens de color con test de contraste

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/tokens.test.js`
- Modify: `src/index.css`, `src/context/ThemeContext.jsx`
- Test: `src/styles/tokens.test.js`, `src/context/ThemeContext.test.jsx`

**Interfaces:**
- Consumes: el stack de la Task 1.
- Produces: las variables CSS de §5 del spec bajo `:root[data-theme="dark"]` y `:root[data-theme="light"]`; `PALETTES` exportado desde `tokens.test.js` no — los valores viven en el CSS y el test los lee del CSS, para que no puedan divergir.

- [ ] **Step 1: Escribir el test de contraste, que debe fallar**

El test lee los valores **del propio CSS**, no de una copia en JavaScript. Una
tabla duplicada se desincroniza; esto no puede.

```js
import { describe, test, expect } from 'vitest'
import fs from 'node:fs'

const css = fs.readFileSync('src/styles/tokens.css', 'utf8')

const parseTheme = (theme) => {
  const block = css.match(
    new RegExp(`:root\\[data-theme="${theme}"\\][^{]*\\{([^}]*)\\}`)
  )
  expect(block, `falta el bloque del tema ${theme}`).not.toBeNull()
  return Object.fromEntries(
    [...block[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]])
  )
}

const channel = (c) => {
  c /= 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const hue = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  if (delta === 0) return 0
  const h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4
  return ((h * 60) + 360) % 360
}

// [token de primer plano, token de fondo, minimo]
const CHECKS = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['text-secondary', 'bg', 4.5],
  ['text-secondary', 'surface', 4.5],
  ['text-muted', 'bg', 4.5],
  ['accent', 'bg', 4.5],
  ['accent', 'surface', 4.5],
  ['info', 'bg', 4.5],
  ['success', 'bg', 4.5],
  ['error', 'bg', 4.5],
  ['border-interactive', 'bg', 3],
  ['border-interactive', 'surface', 3],
  ['border-interactive', 'surface-raised', 3],
]

describe.each(['dark', 'light'])('paleta %s', (theme) => {
  const palette = parseTheme(theme)

  test.each(CHECKS)('%s sobre %s cumple %i:1', (fg, bg, min) => {
    expect(palette[fg], `falta --${fg}`).toBeDefined()
    expect(palette[bg], `falta --${bg}`).toBeDefined()
    expect(contrast(palette[fg], palette[bg])).toBeGreaterThanOrEqual(min)
  })

  test('el relleno del acento es legible con texto casi negro', () => {
    expect(contrast('#0B0D10', palette['accent-fill'])).toBeGreaterThanOrEqual(4.5)
  })

  test('el relleno del acento NO es legible en blanco, luego el texto debe ser oscuro', () => {
    expect(contrast('#FFFFFF', palette['accent-fill'])).toBeLessThan(4.5)
  })
})

describe('identidad del acento entre temas', () => {
  const dark = parseTheme('dark')
  const light = parseTheme('light')

  test('el relleno del acento es identico en ambos temas', () => {
    expect(dark['accent-fill']).toBe(light['accent-fill'])
  })

  test('el acento mantiene el mismo tono, con 5 grados de margen', () => {
    expect(Math.abs(hue(dark.accent) - hue(light.accent))).toBeLessThan(5)
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/styles/tokens.test.js`
Expected: FAIL — `src/styles/tokens.css` no existe.

- [ ] **Step 3: Escribir `src/styles/tokens.css`**

Valores exactos de §5 del spec. El tema oscuro se declara también en `:root` sin
atributo, para que el primer pintado no parpadee antes de que
`ThemeContext` ponga `data-theme`.

```css
:root,
:root[data-theme="dark"] {
    --bg: #0B0D10;
    --surface: #13161B;
    --surface-raised: #1B1F26;
    --border: #262B33;
    --border-interactive: #646F80;
    --text: #F2F4F7;
    --text-secondary: #A3ABB8;
    --text-muted: #7D8694;
    --accent: #F3A45C;
    --accent-fill: #C2650F;
    --accent-on-fill: #0B0D10;
    --info: #7FB0F2;
    --success: #5FD08A;
    --error: #F58787;
}

:root[data-theme="light"] {
    --bg: #FFFFFF;
    --surface: #F6F7F9;
    --surface-raised: #FFFFFF;
    --border: #E1E5EA;
    --border-interactive: #798391;
    --text: #101828;
    --text-secondary: #4A5568;
    --text-muted: #667085;
    --accent: #A8520A;
    --accent-fill: #C2650F;
    --accent-on-fill: #0B0D10;
    --info: #1D4ED8;
    --success: #06704A;
    --error: #B42318;
}
```

- [ ] **Step 4: Ejecutar y confirmar que pasa**

Run: `npm test src/styles/tokens.test.js`
Expected: PASS.

- [ ] **Step 5: Romperlo a propósito para comprobar que el test sirve**

Cambiar `--accent` del tema claro a `#F3A45C` (el valor del tema oscuro, que
sobre blanco da 2.1:1).

Run: `npm test src/styles/tokens.test.js`
Expected: FAIL en `accent sobre bg`. **Deshacer el cambio.** Un test de contraste
que no falla cuando bajas el contraste no está midiendo nada.

- [ ] **Step 6: Escribir el test de `ThemeContext`, que debe fallar**

Cubre el punto 2 del Review Focus.

```jsx
import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider, useTheme } from './ThemeContext'

const Probe = () => {
  const { isDark } = useTheme()
  return <span data-testid="tema">{isDark ? 'dark' : 'light'}</span>
}

const stubMatchMedia = (matches) =>
  vi.stubGlobal('matchMedia', (media) => ({
    matches, media,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }))

beforeEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('ThemeProvider', () => {
  test('arranca aunque localStorage lance al leer', () => {
    stubMatchMedia(true)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('bloqueado')
    })
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('tema')).toBeInTheDocument()
  })

  test('arranca aunque localStorage lance al escribir', () => {
    stubMatchMedia(false)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cuota excedida')
    })
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('tema')).toHaveTextContent('light')
  })

  test('arranca aunque matchMedia no exista', () => {
    vi.stubGlobal('matchMedia', undefined)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('tema')).toBeInTheDocument()
  })

  test('escribe data-theme en el documento', () => {
    stubMatchMedia(true)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
```

- [ ] **Step 7: Ejecutar y confirmar que falla**

Run: `npm test src/context/ThemeContext.test.jsx`
Expected: FAIL. Hoy `localStorage.getItem` va sin `try/catch` dentro del
inicializador de `useState`, así que la excepción sube y la aplicación no monta.

- [ ] **Step 8: Endurecer `ThemeContext.jsx`**

```jsx
const readStoredTheme = () => {
  try {
    return localStorage.getItem('theme')
  } catch {
    return null
  }
}

const prefersDark = () => {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  } catch {
    return true
  }
}

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = readStoredTheme()
    return saved ? saved === 'dark' : prefersDark()
  })

  useEffect(() => {
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light')
    } catch {
      // Preferencia no persistida; el tema sigue funcionando en esta sesion.
    }
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => setIsDark((prev) => !prev)

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
```

`prefersDark` devuelve `true` por defecto porque el tema oscuro es el de `:root`:
si no se puede consultar la preferencia, lo coherente es no repintar.

- [ ] **Step 9: Importar los tokens y ejecutar todo**

En `src/index.css`, como primera línea del archivo:

```css
@import './styles/tokens.css';
```

Run: `npm test`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: sistema de color en tokens, con contraste verificado por test

Las dos paletas cumplen WCAG AA y el test lo recalcula leyendo el CSS, no
una copia en JS que pueda divergir. El acento mantiene el mismo tono (28
grados) en ambos temas y --accent-fill es identico, lo que corrige que hoy
el sitio cambie de identidad al alternar el tema.

ThemeContext ya no revienta si localStorage o matchMedia no estan
disponibles."
```

---

## Task 6: Tipografía

**Files:**
- Create: `src/styles/typography.css`, `src/styles/typography.test.js`
- Modify: `index.html`, `src/index.css`
- Test: `src/styles/typography.test.js`

**Interfaces:**
- Consumes: Task 1 (`index.html`), Task 5 (`src/index.css` ya importa `styles/`).
- Produces: `--font-sans`, `--font-mono`, `--text-xs` … `--text-4xl`, `--weight-body`, `--weight-ui`, `--weight-display`.

- [ ] **Step 1: Escribir el test, que debe fallar**

```js
import { describe, test, expect } from 'vitest'
import fs from 'node:fs'

const css = fs.readFileSync('src/styles/typography.css', 'utf8')
const html = fs.readFileSync('index.html', 'utf8')

const STEPS = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl']

describe('tipografia', () => {
  test.each(STEPS)('define el paso --text-%s', (step) => {
    expect(css).toMatch(new RegExp(`--text-${step}\\s*:`))
  })

  test('define exactamente ocho pasos de escala', () => {
    expect([...css.matchAll(/--text-[\w]+\s*:/g)]).toHaveLength(STEPS.length)
  })

  test('los tres pasos mayores son fluidos', () => {
    for (const step of ['2xl', '3xl', '4xl'])
      expect(css).toMatch(new RegExp(`--text-${step}\\s*:\\s*clamp\\(`))
  })

  test('no declara el peso 700 en ninguna parte', () => {
    expect(css).not.toMatch(/font-weight:\s*(700|bold)/)
    expect(css).not.toMatch(/--weight-[\w]+\s*:\s*700/)
  })

  test('el display lleva tracking negativo', () => {
    expect(css).toMatch(/letter-spacing:\s*-0\.0(2|35)em/)
  })

  test('no quedan rastros de Poppins ni Merriweather', () => {
    expect(css + html).not.toMatch(/Poppins|Merriweather/)
  })

  test('las fuentes se piden desde index.html con preconnect, no por @import de CSS', () => {
    expect(html).toMatch(/rel="preconnect"[^>]*fonts\.gstatic\.com/)
    expect(html).toMatch(/Instrument\+Sans/)
    expect(html).toMatch(/JetBrains\+Mono/)
    expect(css).not.toMatch(/@import\s+url\(/)
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/styles/typography.test.js`
Expected: FAIL — el archivo no existe.

- [ ] **Step 3: Pedir las fuentes desde `index.html`**

Dentro de `<head>`, antes del `<script type="module">`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..600&family=JetBrains+Mono:wght@400..500&display=swap"
  rel="stylesheet"
/>
```

Disponibilidad de ambas familias verificada contra la API de Google Fonts. Solo
se piden los rangos de peso que el sistema usa: 400-600 para la sans y 400-500
para la mono.

- [ ] **Step 4: Escribir `src/styles/typography.css`**

```css
:root {
    --font-sans: 'Instrument Sans', system-ui, -apple-system, sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', monospace;

    --text-xs: 0.75rem;
    --text-sm: 0.875rem;
    --text-base: 1rem;
    --text-lg: 1.125rem;
    --text-xl: 1.5rem;
    --text-2xl: clamp(1.75rem, 3vw, 2.25rem);
    --text-3xl: clamp(2.25rem, 5vw, 3.5rem);
    --text-4xl: clamp(2.75rem, 8vw, 5.5rem);

    --weight-body: 400;
    --weight-ui: 500;
    --weight-display: 600;

    --leading-hero: 1;
    --leading-display: 1.15;
    --leading-body: 1.6;

    --tracking-hero: -0.035em;
    --tracking-display: -0.02em;
    --tracking-mono: 0.08em;
}

body {
    font-family: var(--font-sans);
    font-size: var(--text-base);
    font-weight: var(--weight-body);
    line-height: var(--leading-body);
    color: var(--text);
    background: var(--bg);
    -webkit-font-smoothing: antialiased;
}

h1, h2, h3 {
    font-weight: var(--weight-display);
    line-height: var(--leading-display);
    letter-spacing: var(--tracking-display);
}

h1 {
    font-size: var(--text-4xl);
    line-height: var(--leading-hero);
    letter-spacing: var(--tracking-hero);
}

h2 { font-size: var(--text-3xl); }
h3 { font-size: var(--text-xl); }

.mono-label {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: var(--weight-ui);
    letter-spacing: var(--tracking-mono);
    text-transform: uppercase;
    color: var(--text-muted);
}
```

- [ ] **Step 5: Quitar el `@import` de fuentes de `src/index.css` e importar el nuevo archivo**

La primera línea de `src/index.css` era el `@import` de Poppins y Merriweather.
Se borra. Las dos primeras líneas quedan:

```css
@import './styles/tokens.css';
@import './styles/typography.css';
```

- [ ] **Step 6: Ejecutar y confirmar que pasa**

Run: `npm test src/styles/typography.test.js`
Expected: PASS.

- [ ] **Step 7: Romperlo a propósito**

Añadir `--text-5xl: 7rem;` al archivo.

Run: `npm test src/styles/typography.test.js`
Expected: FAIL en "define exactamente ocho pasos". **Deshacer.** Es el test que
impide volver a los 27 tamaños.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: escala tipografica de ocho pasos con Instrument Sans y JetBrains Mono

Sustituye 27 tamanos ad-hoc por ocho pasos, tres de ellos fluidos con
clamp. Elimina el peso 700 y el tracking por defecto en display, que es
lo que hacia que los titulares se vieran a plantilla. Las fuentes pasan a
pedirse con preconnect desde index.html en lugar de por @import de CSS,
que serializa la peticion. Merriweather se descargaba sin usarse."
```

---

## Task 7: Retícula, espaciado y respuesta a 320px

**Files:**
- Create: `src/styles/layout.css`, `src/styles/layout.test.js`
- Modify: `src/index.css`
- Test: `src/styles/layout.test.js`

**Interfaces:**
- Consumes: Tasks 5 y 6.
- Produces: `--content-max`, `--prose-max`, `--gutter`, `--section-y`, `--space-1` … `--space-10`, las clases `.container`, `.prose`, `.grid-12`, y la regla global `:focus-visible` que cubre el requisito de anillo de foco del spec §13.

- [ ] **Step 1: Escribir el test, que debe fallar**

Cubre el punto 5 del Review Focus.

```js
import { describe, test, expect } from 'vitest'
import fs from 'node:fs'

const css = fs.readFileSync('src/styles/layout.css', 'utf8')
const SPACES = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]

describe('layout', () => {
  test('el contenedor se limita por max-width, no por porcentaje del viewport', () => {
    expect(css).toMatch(/--content-max:\s*72rem/)
    expect(css).not.toMatch(/--container-width/)
    expect(css).not.toMatch(/width:\s*\d+%/)
  })

  test('el margen lateral y el vertical son fluidos', () => {
    expect(css).toMatch(/--gutter:\s*clamp\(/)
    expect(css).toMatch(/--section-y:\s*clamp\(/)
  })

  test.each(SPACES)('la escala de espaciado incluye %ipx', (px) => {
    expect(css).toMatch(new RegExp(`--space-\\d+:\\s*${px / 16}rem`))
  })

  test('la escala de espaciado tiene exactamente diez pasos', () => {
    expect([...css.matchAll(/--space-\d+\s*:/g)]).toHaveLength(SPACES.length)
  })

  test('los breakpoints son min-width, no max-width', () => {
    const queries = [...css.matchAll(/@media[^{]*/g)].map((m) => m[0])
    expect(queries.length).toBeGreaterThan(0)
    for (const q of queries) expect(q).not.toMatch(/max-width/)
  })

  test('impide el scroll horizontal a cualquier anchura', () => {
    expect(css).toMatch(/overflow-x:\s*hidden/)
    expect(css).toMatch(/max-width:\s*100%/)
  })

  test('el gutter minimo cabe en un viewport de 320px', () => {
    const [, min] = css.match(/--gutter:\s*clamp\(([^,]+),/)
    expect(parseFloat(min)).toBeLessThanOrEqual(1)
  })

  test('define un anillo de foco visible y no anula outline sin sustituto', () => {
    expect(css).toMatch(/:focus-visible/)
    expect(css).toMatch(/outline:\s*2px solid var\(--accent\)/)
    expect(css).toMatch(/outline-offset/)
    // outline: none solo se admite acompanado de :focus-visible en el mismo archivo
    const suppressions = [...css.matchAll(/outline:\s*(none|0)/g)]
    expect(suppressions.length, 'outline suprimido sin sustituto').toBe(0)
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/styles/layout.test.js`
Expected: FAIL — el archivo no existe.

- [ ] **Step 3: Escribir `src/styles/layout.css`**

```css
:root {
    --content-max: 72rem;
    --prose-max: 40rem;
    --gutter: clamp(1rem, 5vw, 2rem);
    --section-y: clamp(4rem, 10vw, 8rem);

    --space-1: 0.25rem;
    --space-2: 0.5rem;
    --space-3: 0.75rem;
    --space-4: 1rem;
    --space-5: 1.5rem;
    --space-6: 2rem;
    --space-7: 3rem;
    --space-8: 4rem;
    --space-9: 6rem;
    --space-10: 8rem;
}

html,
body {
    overflow-x: hidden;
}

/* El spec §13 exige anillo de foco visible en todo elemento interactivo.
   --accent cumple 3:1 en ambos temas, verificado por el test de la Task 5. */
:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    border-radius: 2px;
}

img,
video,
svg {
    max-width: 100%;
    height: auto;
}

.container {
    width: 100%;
    max-width: var(--content-max);
    margin-inline: auto;
    padding-inline: var(--gutter);
}

.prose {
    max-width: var(--prose-max);
}

section {
    padding-block: var(--section-y);
}

.grid-12 {
    display: grid;
    gap: var(--space-5);
    grid-template-columns: repeat(4, 1fr);
}

@media (min-width: 768px) {
    .grid-12 { grid-template-columns: repeat(8, 1fr); }
}

@media (min-width: 1024px) {
    .grid-12 { grid-template-columns: repeat(12, 1fr); }
}
```

- [ ] **Step 4: Ejecutar y confirmar que pasa**

Run: `npm test src/styles/layout.test.js`
Expected: PASS.

- [ ] **Step 5: Importar en `src/index.css` y borrar el contenedor viejo**

Las tres primeras líneas de `src/index.css`:

```css
@import './styles/tokens.css';
@import './styles/typography.css';
@import './styles/layout.css';
```

Y borrar de `src/index.css` las variables `--container-width-lg`, `--md`, `--sm`,
la regla `.container { width: var(--container-width-lg) }` y los bloques
`@media screen and (max-width: ...)` que las reasignan. Son el contenedor en
porcentaje que esta tarea sustituye; dejarlos los convierte en reglas en
conflicto.

- [ ] **Step 6: Comprobar a 320px en el navegador**

Run: `npm run dev`
Abrir con el viewport a 320px de ancho. Comprobar: **cero scroll horizontal**,
ningún titular desbordado, los márgenes laterales visibles. Repetir a 1440px y a
2560px, donde el problema contrario (líneas de 1920px) debe haber desaparecido.

Después, recorrer la página entera **solo con el tabulador**, en los dos temas.
Todo elemento enfocado debe mostrar el anillo y ninguno debe quedar invisible.
Es la comprobación que el test de CSS no puede hacer.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: reticula por max-width y escala de espaciado de base 4

Sustituye el contenedor en porcentaje (75/86/90% del viewport), que en un
monitor de 2560px producia 1920px de ancho de linea. Los breakpoints se
invierten a min-width. Test que falla si vuelve un max-width o si el
gutter minimo no cabe en 320px."
```

---

## Task 8: Proyectos y hero como datos tipados

**Files:**
- Create: `src/content/projects.js`, `src/content/hero.js`, `src/content/content.test.js`
- Test: `src/content/content.test.js`

**Interfaces:**
- Consumes: Task 2 (i18n normalizado).
- Produces:
  - `FEATURED` y `ARCHIVE`: arrays de `{ slug, titleKey, client, year, stack, link, image, featured }`.
  - `getProject(slug)` → el proyecto o `undefined`.
  - `HERO`: `{ available, statusKey, claimKey, contextKey, stats: [{ valueKey, labelKey }] }`.
  - `PLACEHOLDER` : el prefijo literal `'[[RELLENAR'`, para que los tests y la interfaz detecten contenido sin rellenar.

- [ ] **Step 1: Escribir el test, que debe fallar**

```js
import { describe, test, expect } from 'vitest'
import { FEATURED, ARCHIVE, getProject, PLACEHOLDER } from './projects'
import { HERO } from './hero'
import es from '../i18n/locales/es.json'

const ALL = [...FEATURED, ...ARCHIVE]

describe('datos de proyectos', () => {
  test('hay exactamente 4 destacados', () => {
    expect(FEATURED).toHaveLength(4)
  })

  test('los 17 proyectos siguen presentes', () => {
    expect(ALL).toHaveLength(17)
  })

  test('todos los slugs son unicos y aptos para una URL', () => {
    const slugs = ALL.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/)
  })

  test('getProject encuentra por slug y devuelve undefined si no existe', () => {
    expect(getProject(FEATURED[0].slug)).toBe(FEATURED[0])
    expect(getProject('no-existe')).toBeUndefined()
  })

  test('todo proyecto tiene imagen, enlace y stack no vacio', () => {
    for (const p of ALL) {
      expect(p.image, p.slug).toBeTruthy()
      expect(p.link, p.slug).toMatch(/^https?:\/\//)
      expect(p.stack.length, p.slug).toBeGreaterThan(0)
    }
  })

  test('solo los destacados exigen los campos de caso de estudio', () => {
    for (const p of FEATURED)
      for (const field of ['problemKey', 'solutionKey', 'resultKey', 'roleKey']) {
        expect(p[field], `${p.slug}.${field}`).toBeTruthy()
        const value = p[field].split('.').reduce((o, k) => o?.[k], es)
        expect(value, `${p[field]} no existe en es.json`).toBeDefined()
      }
  })

  test('los de archivo no llevan campos de caso de estudio', () => {
    for (const p of ARCHIVE)
      for (const field of ['problemKey', 'solutionKey', 'resultKey'])
        expect(p[field], `${p.slug} no deberia tener ${field}`).toBeUndefined()
  })
})

describe('contenido del hero', () => {
  test('declara la disponibilidad como booleano', () => {
    expect(typeof HERO.available).toBe('boolean')
  })

  test('tiene exactamente tres cifras', () => {
    expect(HERO.stats).toHaveLength(3)
  })
})

describe('placeholders', () => {
  test('el prefijo es inequivoco', () => {
    expect(PLACEHOLDER).toBe('[[RELLENAR')
  })

  test('informa de cuanto contenido queda sin rellenar', () => {
    // Los textos viven en los locales, asi que el marcador se busca alli.
    const pending = FEATURED.filter((p) =>
      ['problemKey', 'solutionKey', 'resultKey'].some((f) =>
        String(p[f].split('.').reduce((o, k) => o?.[k], es)).includes(PLACEHOLDER)
      )
    )
    // Este test no falla: documenta el estado. Su cuenta debe llegar a 0
    // antes de dar el rediseno por terminado.
    console.log(`Casos destacados pendientes de contenido: ${pending.length} de ${FEATURED.length}`)
    expect(pending.length).toBeLessThanOrEqual(FEATURED.length)
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/content/content.test.js`
Expected: FAIL — los módulos no existen.

- [ ] **Step 3: Escribir `src/content/projects.js`**

Los campos de texto son **claves de i18n**, no literales: el contenido es
bilingüe y tiene que vivir en los locales. El marcador `[[RELLENAR]]` va en el
valor de `es.json` y `en.json`, nunca aquí.

Los 4 destacados son los que tienen enlace en producción y más peso. Los stacks
están copiados de `portfolio.projects[N].technologies` de `es.json`.

```js
export const PLACEHOLDER = '[[RELLENAR'

import VIDEOTRANSCRIBE from '../assets/videotranscribe.jpg'
import PRISMPR from '../assets/prismpr.jpg'
import APPOINTMENTS from '../assets/appointments.jpg'
import CODERESOLUTIONS from '../assets/coderesolutions.png'
import ROVER from '../assets/portafolio2.jpeg'
import SMILEDU from '../assets/portafolio3.jpg'
import ROSAR from '../assets/portafolio4.jpg'
import CLINICA from '../assets/portafolio5.jpg'
import MUNI from '../assets/portafolio6.png'
import SERVIZI from '../assets/portafolio7.jpg'
import SERVIZI2 from '../assets/portafolio9.jpeg'
import REPOSITORIO from '../assets/portafolio10.jpg'
import UNTUMBES from '../assets/portafolio11.jpg'
import TRAMITE from '../assets/portafolio16.jpg'
import CYBERTESIS from '../assets/portafolio12.jpg'
import APPUSIL from '../assets/portafolio13.jpg'
import SERIOUSGAME from '../assets/seriousgame.jpg'

export const FEATURED = [
  {
    slug: 'videotranscribe',
    featured: true,
    titleKey: 'projects.videotranscribe.title',
    roleKey: 'projects.videotranscribe.role',
    problemKey: 'projects.videotranscribe.problem',
    solutionKey: 'projects.videotranscribe.solution',
    resultKey: 'projects.videotranscribe.result',
    client: 'Universidad Nacional de Tumbes',
    year: '2025',
    stack: ['Angular', 'Python', 'OpenAI API', 'FastAPI', 'PostgreSQL', 'WebRTC', 'FFmpeg'],
    link: 'https://videotranscribe.untumbes.edu.pe/',
    image: VIDEOTRANSCRIBE,
  },
  {
    slug: 'prism-pr',
    featured: true,
    titleKey: 'projects.prism-pr.title',
    roleKey: 'projects.prism-pr.role',
    problemKey: 'projects.prism-pr.problem',
    solutionKey: 'projects.prism-pr.solution',
    resultKey: 'projects.prism-pr.result',
    client: 'Producto propio',
    year: '2025',
    stack: ['TypeScript', 'Node.js', 'Express', 'GitHub API', 'PostgreSQL', 'Docker', 'AWS'],
    link: 'https://prisms-app.onrender.com/',
    image: PRISMPR,
  },
  {
    slug: 'sistema-de-citas',
    featured: true,
    titleKey: 'projects.sistema-de-citas.title',
    roleKey: 'projects.sistema-de-citas.role',
    problemKey: 'projects.sistema-de-citas.problem',
    solutionKey: 'projects.sistema-de-citas.solution',
    resultKey: 'projects.sistema-de-citas.result',
    client: 'Producto propio',
    year: '2024',
    stack: ['React', 'Node.js', 'Golang', 'NestJS', 'PostgreSQL', 'Redis', 'WebSockets'],
    link: 'https://sistema-citas.com/',
    image: APPOINTMENTS,
  },
  {
    slug: 'code-resolutions',
    featured: true,
    titleKey: 'projects.code-resolutions.title',
    roleKey: 'projects.code-resolutions.role',
    problemKey: 'projects.code-resolutions.problem',
    solutionKey: 'projects.code-resolutions.solution',
    resultKey: 'projects.code-resolutions.result',
    client: 'CodeResolutions (cofundador)',
    year: '2023—',
    stack: ['React', 'Angular', 'Node.js', 'Golang', 'NestJS', 'Spring Boot', 'AWS', 'Docker', 'Kubernetes', 'Cloudflare'],
    link: 'https://coderesolutions.com/',
    image: CODERESOLUTIONS,
  },
]

export const ARCHIVE = [
  {
    slug: 'albergue-canina', titleKey: 'projects.albergue-canina.title',
    client: 'Albergue Canina', year: '2023', featured: false,
    stack: ['React', 'Node.js', 'MongoDB', 'Express', 'Material-UI'],
    link: 'https://www.rover.com/', image: ROVER,
  },
  {
    slug: 'startup-educacion', titleKey: 'projects.startup-educacion.title',
    client: 'Startup Educación', year: '2023', featured: false,
    stack: ['React', 'Golang', 'PostgreSQL', 'Redux', 'Stripe API'],
    link: 'https://smiledu.com/', image: SMILEDU,
  },
  {
    slug: 'gimnasio', titleKey: 'projects.gimnasio.title',
    client: 'Gimnasio', year: '2023', featured: false,
    stack: ['Angular', 'NestJs', 'MySQL', 'Tailwind CSS', 'Chart.js'],
    link: 'https://rosar.netlify.app/', image: ROSAR,
  },
  {
    slug: 'centro-de-salud', titleKey: 'projects.centro-de-salud.title',
    client: 'Clínica Luz de Esperanza', year: '2023', featured: false,
    stack: ['React', 'Node.js', 'PostgreSQL', 'JWT Auth', 'Email API'],
    link: 'https://www.clinicaluzdeesperanza.pe/', image: CLINICA,
  },
  {
    slug: 'muni-tumbes', titleKey: 'projects.muni-tumbes.title',
    client: 'Municipalidad Provincial de Tumbes', year: '2022', featured: false,
    stack: ['Php', 'Java Spring', 'PostgreSQL', 'Bootstrap', 'PDF generation'],
    link: 'https://www.munitumbes.gob.pe/web-mpt/', image: MUNI,
  },
  {
    slug: 'empresa-eolica', titleKey: 'projects.empresa-eolica.title',
    client: 'Servizi Solari', year: '2022', featured: false,
    stack: ['React', 'WebSocket', 'NestJs', 'Golang', 'PostgreSQL'],
    link: 'https://servizisolarisrls.com/', image: SERVIZI,
  },
  {
    slug: 'empresa-tecnologica', titleKey: 'projects.empresa-tecnologica.title',
    client: 'Servizi Solari', year: '2022', featured: false,
    stack: ['React', 'GraphQL', 'Node.js', 'PostgreSQL'],
    link: 'https://servizisolarisrls.com/', image: SERVIZI2,
  },
  {
    slug: 'repositorio-untumbes', titleKey: 'projects.repositorio-untumbes.title',
    client: 'Universidad Nacional de Tumbes', year: '2024', featured: false,
    stack: ['Angular', 'GraphQL', 'Node.js', 'PostgreSQL'],
    link: 'https://repositorio.untumbes.edu.pe/', image: REPOSITORIO,
  },
  {
    slug: 'portal-untumbes', titleKey: 'projects.portal-untumbes.title',
    client: 'Universidad Nacional de Tumbes', year: '2024', featured: false,
    stack: ['Angular', 'SpringBoot', 'MySQL', 'Golang', 'NestJs', 'Redis'],
    link: 'https://untumbes.edu.pe/', image: UNTUMBES,
  },
  {
    slug: 'tramite-documentario', titleKey: 'projects.tramite-documentario.title',
    client: 'Entidad pública', year: '2024', featured: false,
    stack: ['Angular', 'MongoDB', 'Express', 'Spring Boot', 'PostgreSQL'],
    link: 'https://tramite-documentario.pages.dev/', image: TRAMITE,
  },
  {
    slug: 'cybertesis-unmsm', titleKey: 'projects.cybertesis-unmsm.title',
    client: 'Universidad Nacional Mayor de San Marcos', year: '2023', featured: false,
    stack: ['Angular', 'PostgreSQL', 'Spring Boot', 'React'],
    link: 'https://cybertesis.unmsm.edu.pe/', image: CYBERTESIS,
  },
  {
    slug: 'app-usil', titleKey: 'projects.app-usil.title',
    client: 'Universidad San Ignacio de Loyola', year: '2023', featured: false,
    stack: ['Flutter', 'Firebase', 'Node.js', 'MongoDB', 'PostgreSQL'],
    link: 'https://play.google.com/store/search?q=app%20usil&c=apps&hl=es_PE', image: APPUSIL,
  },
  {
    slug: 'serious-game-usil', titleKey: 'projects.serious-game-usil.title',
    client: 'Universidad San Ignacio de Loyola', year: '2023', featured: false,
    stack: ['PHP', 'Golang', 'Python', 'Kotlin', 'MySQL', 'WebSocket', 'Redis', 'TensorFlow'],
    link: 'https://serious-game.42web.io/main/views/index.php', image: SERIOUSGAME,
  },
]

export const getProject = (slug) =>
  [...FEATURED, ...ARCHIVE].find((p) => p.slug === slug)
```

Los años de `ARCHIVE` están tomados de las conferencias y del orden actual del
carrusel; si alguno es incorrecto, corregirlo es editar una línea. El dato no lo
verifica ningún test porque solo Jhafet lo conoce.

- [ ] **Step 4: Escribir `src/content/hero.js`**

```js
export const HERO = {
  available: true,
  statusKey: 'hero.status.available',
  claimKey: 'hero.claim',
  contextKey: 'hero.context',
  stats: [
    { valueKey: 'hero.stats.years.value', labelKey: 'hero.stats.years.label' },
    { valueKey: 'hero.stats.projects.value', labelKey: 'hero.stats.projects.label' },
    { valueKey: 'hero.stats.talks.value', labelKey: 'hero.stats.talks.label' },
  ],
}
```

`available` es una constante editable a mano, no un dato derivado. Cambiarla es
una edición de una línea y de ella depende qué estado muestra el hero.

- [ ] **Step 5: Añadir las claves nuevas a los dos locales**

Las mismas claves en `es.json` y en `en.json`. El test de paridad de la Task 2
falla si un locale se queda corto, que es justo la red que se quiere.

```json
{
  "hero": {
    "status": { "available": "Disponible", "unavailable": "Sin disponibilidad" },
    "claim": "[[RELLENAR: afirmacion de 6-10 palabras: que construyes y para quien]]",
    "context": "[[RELLENAR: una frase, el problema que resuelves]]",
    "stats": {
      "years":    { "value": "[[RELLENAR: cifra]]", "label": "años" },
      "projects": { "value": "[[RELLENAR: cifra]]", "label": "en producción" },
      "talks":    { "value": "[[RELLENAR: cifra]]", "label": "charlas" }
    }
  },
  "projects": {
    "videotranscribe": {
      "title": "VideoTranscribe — UNTUMBES",
      "role": "[[RELLENAR: que hiciste tu concretamente, no el equipo]]",
      "problem": "[[RELLENAR: 2-3 frases, que estaba roto antes]]",
      "solution": "[[RELLENAR: 3-5 frases, que construiste y la decision tecnica dificil]]",
      "result": "[[RELLENAR: 1-2 frases con al menos un numero]]"
    }
  }
}
```

Los cuatro campos `role`, `problem`, `solution` y `result` solo van en los 4
destacados: `videotranscribe`, `prism-pr`, `sistema-de-citas` y
`code-resolutions`. Los 13 de archivo llevan únicamente `title`, y el test
"los de archivo no llevan campos de caso de estudio" lo verifica.

Los títulos se copian de `portfolio.projects[N].title` de cada locale, que ya
están traducidos. La rama `portfolio.projects` antigua **no se borra todavía**:
las secciones siguen leyéndola hasta el Plan 2. Borrarla aquí rompe el sitio.

Total de valores a rellenar: **21 por idioma** — 16 de casos (4 destacados × 4
campos) y 5 del hero.

- [ ] **Step 6: Ejecutar toda la batería**

Run: `npm test`
Expected: PASS. La salida del test de placeholders imprime cuántos casos quedan
pendientes de contenido; debe llegar a 0 antes de cerrar el Plan 3.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: proyectos y hero como datos tipados con slug

Los 17 proyectos salen de Portfolio.jsx y pasan a src/content, separados
en 4 destacados con campos de caso de estudio y 13 de archivo. El slug
prepara el detalle con estado en la URL y la migracion futura a rutas
reales. Los campos sin contenido llevan el marcador [[RELLENAR]], y un
test informa de cuantos quedan."
```

---

## Task 9: Presupuesto de tamaño y `lang` sincronizado

**Files:**
- Create: `scripts/check-size.js`
- Modify: `package.json`, `src/App.jsx`
- Test: `src/App.test.jsx`

**Interfaces:**
- Consumes: todas las anteriores.
- Produces: `npm run size`, que falla si el bundle excede el presupuesto; `<html lang>` sincronizado con el idioma activo.

- [ ] **Step 1: Escribir el test de `lang`, que debe fallar**

```jsx
test('sincroniza <html lang> con el idioma activo', async () => {
  await i18n.changeLanguage('en')
  render(<App />)
  await waitFor(() => expect(document.documentElement.lang).toBe('en'))
  await i18n.changeLanguage('es')
  await waitFor(() => expect(document.documentElement.lang).toBe('es'))
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/App.test.jsx`
Expected: FAIL. `lang` está fijo en `es` en `index.html` y nunca cambia, pese a
que el sitio sirve dos idiomas. Un lector de pantalla pronuncia el inglés con
fonética española.

- [ ] **Step 3: Sincronizarlo en `src/App.jsx`**

```jsx
const { i18n } = useTranslation()

useEffect(() => {
  document.documentElement.lang = i18n.resolvedLanguage
}, [i18n.resolvedLanguage])
```

- [ ] **Step 4: Escribir `scripts/check-size.js`**

```js
import { gzipSync } from 'node:zlib'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const BUDGET = { js: 200 * 1024, css: 25 * 1024 }
const dir = 'dist/assets'

const total = (ext) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .reduce((sum, f) => sum + gzipSync(readFileSync(join(dir, f))).length, 0)

let failed = false
for (const [ext, budget] of Object.entries(BUDGET)) {
  const size = total(`.${ext}`)
  const kb = (n) => (n / 1024).toFixed(2) + ' kB'
  const over = size > budget
  failed = failed || over
  console.log(`${over ? 'EXCEDE' : 'OK    '} ${ext}: ${kb(size)} / ${kb(budget)}`)
}

if (failed) {
  console.error('\nPresupuesto de tamano excedido. Ver el spec, seccion 16.')
  process.exit(1)
}
```

- [ ] **Step 5: Añadir el script a `package.json`**

```json
"size": "node scripts/check-size.js",
"verify": "npm test && npm run build && npm run size"
```

- [ ] **Step 6: Ejecutar la verificación completa**

Run: `npm run verify`
Expected: todos los tests pasan, el build funciona, el presupuesto se cumple.

- [ ] **Step 7: Romper el presupuesto a propósito**

Bajar `BUDGET.js` a `10 * 1024`.

Run: `npm run size`
Expected: salida `EXCEDE js` y código de salida 1. **Deshacer.** Un presupuesto
que no falla no es un presupuesto.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: presupuesto de tamano verificable y lang sincronizado con el idioma

npm run size falla si el JS pasa de 200 kB gzip o el CSS de 25 kB. El
atributo lang de <html> estaba fijo en es con el sitio sirviendo dos
idiomas, lo que hace que un lector de pantalla pronuncie el ingles con
fonetica espanola."
```

---

## Estado al terminar este plan

- El sitio corre sobre Vite 8 y React 19, y se ve igual que antes salvo
  tipografía y color, que ya son los del sistema nuevo.
- Favicon y manifest dejan de dar 404 en GitHub Pages.
- El sistema de diseño existe como tokens, con tests que fallan si el contraste
  baja, si la escala crece o si vuelve un contenedor en porcentaje.
- Los 17 proyectos son datos tipados con `slug`, listos para el detalle con
  estado en la URL.
- Hay 21 valores `[[RELLENAR]]` por idioma esperando contenido (16 de casos y 5
  del hero), y un test que informa de cuántos casos siguen pendientes.
- `npm run verify` cubre tests, build y presupuesto en un comando.

Lo que **no** cambia todavía: la estructura de la página sigue siendo la actual.
El hero sigue titulando con el nombre, el contacto sigue pidiendo cuatro campos y
el detalle de proyecto sigue siendo un modal. Eso es el Plan 2.
