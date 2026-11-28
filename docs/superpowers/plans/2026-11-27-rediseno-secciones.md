# Rediseño del portafolio — Plan 2: estructura, secciones y conversión

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reconstruir las 7 secciones de la página sobre los tokens del Plan 1, con el hero, el orden y la mecánica de contacto que el spec define, de modo que el sitio deje de verse como el anterior.

**Architecture:** Primero el sustrato: los 268 usos de los tokens viejos migran a los nuevos en un solo paso mecánico y verificable, lo que cambia el color de todo el sitio de golpe. Después cada sección se reconstruye en el orden de §8 del spec, empezando por el hero, que es donde está la mayor parte del efecto visible. El detalle de proyecto deja de ser modal y pasa a tener estado en la URL.

**Tech Stack:** el del Plan 1 — Vite 8, React 19, Vitest. Sin dependencias nuevas.

**Spec:** `docs/superpowers/specs/2026-11-27-rediseno-portafolio-design.md`

**Plan previo:** `docs/superpowers/plans/2026-11-27-rediseno-fundamentos.md` (fases 1-4 del spec §17; la Task 4 quedó omitida a la espera de confirmación).

## Global Constraints

Heredadas del Plan 1, más las propias de esta fase.

- React 19.3.1, Vite 8. Ninguna dependencia nueva.
- Contraste AA en ambos temas; el test de `tokens.test.js` debe seguir verde.
- Tres pesos: 400, 500, 600. El 700 no existe.
- Ocho pasos de escala. Espaciado base 4. Breakpoints `min-width`.
- Presupuesto: **200 kB gzip de JS**, **25 kB gzip de CSS**. `npm run verify` es el portón.
- Ninguna animación por encima de **400ms**; cero parallax continuo.
- Cero retraso simulado sobre datos que ya están en el bundle.
- Texto visible al usuario **siempre** por i18n, nunca literal en el JSX. El test de paridad es/en debe seguir verde.
- `[[RELLENAR]]` es el único marcador de contenido pendiente, y vive en los locales.
- Nada de código duplicado ni huérfano: un componente que deja de usarse se borra en la misma tarea.

## Review Focus

Cinco condiciones que el spec implica y que ninguna tarea probaría por defecto.

1. **Un `[[RELLENAR]]` llega a producción.** El hero y los casos muestran el marcador crudo a un visitante. Debe degradar de forma visible para Jhafet pero no ridícula para el visitante. → Task 2.
2. **Un slug inexistente en la URL** (`#/proyecto/no-existe`, enlace viejo compartido). No debe dejar la página en blanco ni abrir un panel vacío. → Task 3.
3. **Teclado y foco dentro del panel de detalle.** Al abrirlo el foco entra, `Escape` cierra, y al cerrar vuelve a la tarjeta de origen. Sin esto el panel es una trampa para quien navega con teclado. → Task 3.
4. **Un filtro de tecnología sin resultados.** `filteredProjects.length === 0` divide por cero en la barra de progreso y deja el carrusel vacío. → Task 7.
5. **El formulario con el correo mal escrito o EmailJS caído.** El visitante debe entender qué pasó y conservar lo que escribió. → Task 8.

---

## File Structure

### Se crean

| Archivo | Responsabilidad |
|---|---|
| `src/styles/tokens.css` (se amplía) | `--accent-subtle`, `--info-subtle` |
| `src/components/hero/Hero.jsx` | el hero completo de §8 |
| `src/components/hero/hero.css` | |
| `src/components/hero/Hero.test.jsx` | |
| `src/components/hero/AvailabilityBadge.jsx` | estado de disponibilidad con punto |
| `src/components/work/FeaturedWork.jsx` | los 4 casos destacados |
| `src/components/work/ProjectPanel.jsx` | detalle con estado en la URL |
| `src/components/work/useProjectRoute.js` | lee y escribe `#/proyecto/<slug>` |
| `src/components/work/ProjectArchive.jsx` | los 13 restantes, en lista |
| `src/components/impact/Impact.jsx` | cifras de §8 |
| `src/components/contact/CopyEmail.jsx` | contacto de coste cero |
| `src/components/common/Section.jsx` | encabezado y ritmo comunes a toda sección |

### Se modifican

`src/App.jsx` (orden de §8), `src/components/nav/Nav.jsx`, `src/components/experience/Experience.jsx`, `src/components/conferences/Conferences.jsx`, `src/components/contact/Contact.jsx`, `src/components/footer/Footer.jsx`, `src/index.css`, los locales.

### Se eliminan

`src/components/header/` entero (`Header.jsx`, `CTA.jsx`, `HeaderSocial.jsx`, `HeaderControls.jsx`, `header.css`, `headerControls.css`) — el hero los sustituye. `src/components/portfolio/` entero — `FeaturedWork` y `ProjectArchive` lo sustituyen. Los tokens `--color-*` de `src/index.css`.

---

## Task 1: Migrar los 268 usos de tokens viejos a los nuevos

Es el cambio de mayor efecto visible por unidad de esfuerzo: el sitio entero pasa a la paleta nueva de una vez. Es mecánico, así que se hace con un codemod y se verifica con un test, no a ojo.

**Files:**
- Modify: `src/styles/tokens.css`, `src/index.css`, todos los `src/components/**/*.css`
- Create: `src/styles/no-legacy-tokens.test.js`
- Test: `src/styles/no-legacy-tokens.test.js`, `src/styles/tokens.test.js`

**Interfaces:**
- Consumes: los tokens del Plan 1 (`--bg`, `--surface`, `--accent`, …).
- Produces: `--accent-subtle` y `--info-subtle`; la garantía de que ningún `--color-*` sobrevive.

- [ ] **Step 1: Escribir la guarda, que debe fallar**

```js
import { describe, test, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const cssFiles = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) return cssFiles(full)
    return full.endsWith('.css') ? [full] : []
  })

describe('tokens heredados', () => {
  test('ningun archivo CSS usa un token --color-*', () => {
    const offenders = cssFiles('src')
      .map((file) => [file, [...readFileSync(file, 'utf8').matchAll(/--color-[\w-]+/g)].map((m) => m[0])])
      .filter(([, hits]) => hits.length > 0)
      .map(([file, hits]) => `${file}: ${[...new Set(hits)].join(', ')}`)

    expect(offenders, 'migrar a los tokens del sistema nuevo').toEqual([])
  })

  test('cada token usado esta definido en tokens.css', () => {
    const tokens = readFileSync('src/styles/tokens.css', 'utf8')
    const defined = new Set([...tokens.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1]))

    const used = new Set(
      cssFiles('src')
        .filter((f) => !f.endsWith('tokens.css'))
        .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))
    )

    const typography = /^--(font|text|weight|leading|tracking)-/
    const layout = /^--(content-max|prose-max|gutter|section-y|space-)/
    const undef = [...used].filter((t) => !defined.has(t) && !typography.test(t) && !layout.test(t))

    expect(undef, 'tokens usados que nadie define').toEqual([])
  })
})
```

El segundo caso atrapa `--color-border` y `--color-text`, que hoy se usan y **no están definidos en ninguna parte**: esas declaraciones no hacen nada desde siempre.

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/styles/no-legacy-tokens.test.js`
Expected: FAIL en ambos casos. El primero lista ~15 archivos CSS; el segundo lista `--color-border` y `--color-text`.

- [ ] **Step 3: Añadir los dos tokens que faltan a `tokens.css`**

Son tintes de superficie, no texto: no les aplica mínimo de contraste.

```css
/* dentro de :root, :root[data-theme="dark"] */
    --accent-subtle: rgba(243, 164, 92, 0.12);
    --info-subtle: rgba(127, 176, 242, 0.12);
```

```css
/* dentro de :root[data-theme="light"] */
    --accent-subtle: rgba(168, 82, 10, 0.08);
    --info-subtle: rgba(29, 78, 216, 0.08);
```

- [ ] **Step 4: Ejecutar el codemod**

El mapeo no es opinable: sale de los roles de §5 del spec.

```bash
cat > /tmp/migrate-tokens.mjs <<'EOF'
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

// Orden importante: los nombres largos primero, para que --color-primary-dark
// no lo capture la regla de --color-primary.
const MAP = [
  ['--color-secondary-variant', '--info-subtle'],
  ['--color-primary-variant', '--accent-subtle'],
  ['--color-text-secondary', '--text-secondary'],
  ['--color-primary-light', '--accent'],
  ['--color-primary-dark', '--accent-fill'],
  ['--color-text-primary', '--text'],
  ['--color-bg-variant', '--surface'],
  ['--color-secondary', '--info'],
  ['--color-primary', '--accent'],
  ['--color-border', '--border'],
  ['--color-white', '--text'],
  ['--color-light', '--text-secondary'],
  ['--color-text', '--text'],
  ['--color-bg', '--bg'],
]

const files = (dir) =>
  readdirSync(dir).flatMap((e) => {
    const full = join(dir, e)
    return statSync(full).isDirectory() ? files(full) : full.endsWith('.css') ? [full] : []
  })

for (const file of files('src')) {
  if (file.endsWith('tokens.css')) continue
  let text = readFileSync(file, 'utf8')
  const before = text
  for (const [from, to] of MAP) text = text.split(from).join(to)
  if (text !== before) {
    writeFileSync(file, text)
    console.log('migrado', file)
  }
}
EOF
node /tmp/migrate-tokens.mjs && rm /tmp/migrate-tokens.mjs
```

- [ ] **Step 5: Borrar las definiciones viejas de `src/index.css`**

Quitar los bloques `:root[data-theme="dark"], :root` y `:root[data-theme="light"]` completos de `src/index.css` — los que declaran `--color-*`. `tokens.css` es ahora la única fuente. Conservar las variables que no sean de color si las hubiera (`--transition`, `--spacing-*`); si alguna se usa, moverla a `layout.css`.

- [ ] **Step 6: Ejecutar la batería**

Run: `npm test`
Expected: PASS. La guarda del Step 1 en verde y `tokens.test.js` intacto.

- [ ] **Step 7: Romperlo a propósito**

Añadir `color: var(--color-primary);` a `src/components/footer/footer.css`.

Run: `npm test src/styles/no-legacy-tokens.test.js`
Expected: FAIL nombrando `src/components/footer/footer.css: --color-primary`. **Deshacer.**

- [ ] **Step 8: Mirar el sitio**

Run: `npm run dev`
Comprobar en los dos temas: el acento ámbar aparece en botones y enlaces; ningún texto queda ilegible; ninguna superficie queda del color equivocado. **Especial atención al texto sobre relleno ámbar**: debe ser `var(--accent-on-fill)`, casi negro, no blanco. Si algún botón quedó con texto blanco sobre ámbar, corregirlo aquí.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "refactor: migrar los 268 usos de tokens --color-* al sistema nuevo

Un codemod con el mapeo de roles del spec, no sustituciones a mano.
Anade --accent-subtle y --info-subtle, y define --color-border y
--color-text, que se usaban en 268 declaraciones y no existian en
ninguna parte: no hacian nada.

Guarda que falla si vuelve a aparecer un token --color-* o si se usa
uno que nadie define."
```

---

## Task 2: El hero

**Files:**
- Create: `src/components/hero/Hero.jsx`, `hero.css`, `AvailabilityBadge.jsx`, `Hero.test.jsx`
- Modify: `src/App.jsx`, locales
- Delete: `src/components/header/` entero

**Interfaces:**
- Consumes: `HERO` de `src/content/hero.js`; los tokens de la Task 1.
- Produces: `<Hero />`; `<AvailabilityBadge available />`.

- [ ] **Step 1: Escribir el test, que debe fallar**

El caso del marcador cubre el punto 1 del Review Focus.

```jsx
import { describe, test, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from '../../context/ThemeContext'
import i18n from '../../i18n/i18n'
import Hero from './Hero'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (media) => ({
    matches: true, media,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }))
})

const renderHero = () => render(<ThemeProvider><Hero /></ThemeProvider>)

describe('Hero', () => {
  test('el titular es la afirmacion, no el nombre', () => {
    renderHero()
    const h1 = document.querySelector('h1')
    expect(h1).not.toBeNull()
    expect(h1.textContent).not.toMatch(/JHAFET\s+CÁNEPA/i)
  })

  test('muestra exactamente tres cifras', () => {
    renderHero()
    expect(document.querySelectorAll('.hero__stat')).toHaveLength(3)
  })

  test('ofrece exactamente dos llamadas a la accion', () => {
    renderHero()
    expect(document.querySelectorAll('.hero__cta a, .hero__cta button')).toHaveLength(2)
  })

  test('la primera CTA lleva al trabajo, no al contacto', () => {
    renderHero()
    const primary = document.querySelector('.hero__cta a')
    expect(primary.getAttribute('href')).toBe('#work')
  })

  test('el indicador de disponibilidad es texto, no solo color', () => {
    renderHero()
    const badge = document.querySelector('.hero__availability')
    expect(badge.textContent.trim().length).toBeGreaterThan(0)
  })

  test('un placeholder sin rellenar no se muestra crudo al visitante', async () => {
    await i18n.changeLanguage('es')
    renderHero()
    expect(document.body.textContent).not.toContain('[[RELLENAR')
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/components/hero/Hero.test.jsx`
Expected: FAIL, el módulo no existe.

- [ ] **Step 3: Escribir `AvailabilityBadge.jsx`**

```jsx
import React from 'react'
import { useTranslation } from 'react-i18next'

const AvailabilityBadge = ({ available }) => {
  const { t } = useTranslation()

  return (
    <p className={`hero__availability ${available ? 'is-available' : ''}`}>
      <span className="hero__availability-dot" aria-hidden="true" />
      {t(available ? 'hero.status.available' : 'hero.status.unavailable')}
    </p>
  )
}

export default AvailabilityBadge
```

El punto es decorativo y lleva `aria-hidden`: el estado se comunica con texto, no con color, que es lo que exige no depender del color para transmitir información.

- [ ] **Step 4: Escribir el helper de placeholders**

Un `[[RELLENAR]]` tiene que ser evidente para Jhafet en desarrollo y discreto para un visitante en producción. Crear `src/content/placeholder.js`:

```js
import { PLACEHOLDER } from './projects'

export const isPlaceholder = (value) => String(value).includes(PLACEHOLDER)

// En desarrollo se muestra crudo, para que no pase desapercibido.
// En produccion se oculta: un visitante no debe leer instrucciones internas.
export const display = (value, fallback = '') =>
  isPlaceholder(value) ? (import.meta.env.DEV ? value : fallback) : value
```

- [ ] **Step 5: Escribir `Hero.jsx`**

```jsx
import React from 'react'
import { useTranslation } from 'react-i18next'
import { HERO } from '../../content/hero'
import { display } from '../../content/placeholder'
import AvailabilityBadge from './AvailabilityBadge'
import ThemeLangControls from '../common/ThemeLangControls'
import './hero.css'

const Hero = () => {
  const { t } = useTranslation()

  return (
    <header id="hero" className="hero">
      <div className="hero__controls">
        <ThemeLangControls prefix="hero" />
      </div>

      <div className="container hero__container">
        <AvailabilityBadge available={HERO.available} />

        <h1 className="hero__claim">{display(t(HERO.claimKey))}</h1>

        <p className="hero__context prose">{display(t(HERO.contextKey))}</p>

        <ul className="hero__stats">
          {HERO.stats.map((stat) => (
            <li key={stat.labelKey} className="hero__stat">
              <span className="hero__stat-value">{display(t(stat.valueKey), '—')}</span>
              <span className="hero__stat-label">{t(stat.labelKey)}</span>
            </li>
          ))}
        </ul>

        <div className="hero__cta">
          <a className="btn btn--primary" href="#work">{t('hero.cta.work')}</a>
          <a className="btn btn--ghost" href="#contact">{t('hero.cta.talk')}</a>
        </div>

        <nav className="hero__links" aria-label={t('hero.links.label')}>
          <a href={CV_URL} download>{t('hero.links.cv')}</a>
          <a href="https://www.linkedin.com/in/jafetcanepa/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://github.com/jafcn09" target="_blank" rel="noreferrer">GitHub</a>
        </nav>
      </div>
    </header>
  )
}

export default Hero
```

Con `import CV_URL from '../../assets/CURRICULUMVITAE-JHAFETCANEPAMACEDA.pdf'` arriba. Ese PDF estaba huérfano en `src/assets`: aquí pasa a usarse.

- [ ] **Step 6: Escribir `hero.css`**

Asimetría de §7: el contenido ocupa las columnas 1-7, no centrado.

```css
.hero {
    position: relative;
    min-height: 100svh;
    display: flex;
    align-items: center;
    padding-block: var(--section-y);
}

.hero__container {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-5);
    text-align: left;
}

@media (min-width: 1024px) {
    .hero__container { max-width: 58%; }
}

.hero__availability {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-mono);
    text-transform: uppercase;
    color: var(--text-muted);
}

.hero__availability-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--text-muted);
}

.hero__availability.is-available .hero__availability-dot {
    background: var(--success);
    animation: heroPulse 2s ease-in-out infinite;
}

@keyframes heroPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
}

@media (prefers-reduced-motion: reduce) {
    .hero__availability.is-available .hero__availability-dot { animation: none; }
}

.hero__claim {
    margin: 0;
    max-width: 16ch;
}

.hero__context {
    color: var(--text-secondary);
    font-size: var(--text-lg);
}

.hero__stats {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-6);
    padding: 0;
    margin: 0;
}

.hero__stat {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
}

.hero__stat-value {
    font-family: var(--font-mono);
    font-size: var(--text-xl);
    color: var(--accent);
}

.hero__stat-label {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-mono);
    text-transform: uppercase;
    color: var(--text-muted);
}

.hero__cta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
}

.hero__links {
    display: flex;
    gap: var(--space-5);
    font-size: var(--text-sm);
}

.hero__links a {
    color: var(--text-secondary);
    border-bottom: 1px solid var(--border);
    transition: color 200ms ease, border-color 200ms ease;
}

.hero__links a:hover {
    color: var(--accent);
    border-color: var(--accent);
}

.hero__controls {
    position: absolute;
    top: var(--space-5);
    right: var(--gutter);
    display: flex;
    gap: var(--space-3);
}
```

Nótese que los controles se anclan a `.hero`, que ocupa todo el ancho, **no** al contenedor limitado: es exactamente el fallo que tenía `.header__socials`, que seguía anclado a un contenedor que encogió de 75% del viewport a 72rem y por eso se montaba sobre el titular.

- [ ] **Step 7: Añadir los estilos de botón al sistema**

En `src/styles/layout.css`, porque los usa toda la página:

```css
.btn {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-5);
    border-radius: 6px;
    font-weight: var(--weight-ui);
    font-size: var(--text-sm);
    cursor: pointer;
    transition: background-color 200ms ease, border-color 200ms ease, color 200ms ease;
}

.btn--primary {
    background: var(--accent-fill);
    color: var(--accent-on-fill);
}

.btn--primary:hover {
    background: var(--accent);
}

.btn--ghost {
    border: 1px solid var(--border-interactive);
    color: var(--text);
}

.btn--ghost:hover {
    border-color: var(--accent);
    color: var(--accent);
}
```

`--accent-on-fill` es casi negro porque blanco sobre `#C2650F` no llega a 4.5:1. Está verificado por `tokens.test.js`.

- [ ] **Step 8: Añadir las claves nuevas a los dos locales**

```json
{
  "hero": {
    "cta": { "work": "Ver trabajo", "talk": "Hablemos" },
    "links": { "label": "Enlaces", "cv": "CV" }
  }
}
```

En inglés: `"work": "See the work"`, `"talk": "Let's talk"`, `"label": "Links"`, `"cv": "Resume"`.

- [ ] **Step 9: Enchufarlo en `App.jsx` y borrar el header viejo**

Sustituir `<Header/>` por `<Hero/>` y borrar el directorio entero:

```bash
rm -rf src/components/header
```

Comprobar que nada lo importa: `grep -rn "components/header" src` debe salir vacío.

- [ ] **Step 10: Ejecutar la batería**

Run: `npm test`
Expected: PASS. `App.test.jsx` comprueba `#header`; actualizar ese identificador a `#hero` en el mismo paso.

- [ ] **Step 11: Mirarlo**

Run: `npm run dev`
Comprobar a 1440px, 768px y **320px**: cero scroll horizontal, el titular no desborda, los controles de tema e idioma no se montan sobre nada, y el recorrido con tabulador muestra el anillo de foco en las dos CTAs y en los tres enlaces.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "feat: hero de evidencia en lugar de tarjeta de presentacion

El titular pasa a ser la afirmacion y el nombre baja de tamano: nadie
busca un nombre que todavia no conoce. Anade tres cifras, estado de
disponibilidad con texto (no solo color) y dos CTAs, la primera al
trabajo porque pedir contacto antes de demostrar nada es pedir fe.

Borra header/, cuyos iconos sociales estaban anclados a un contenedor
que encogio en el Plan 1 y se montaban sobre el titulo."
```

---

## Task 3: Trabajo destacado y detalle con estado en la URL

**Files:**
- Create: `src/components/work/FeaturedWork.jsx`, `ProjectPanel.jsx`, `useProjectRoute.js`, `work.css`, `FeaturedWork.test.jsx`, `useProjectRoute.test.js`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `FEATURED`, `getProject` de `src/content/projects.js`.
- Produces: `useProjectRoute()` → `{ slug, open(slug), close() }`; `<FeaturedWork />`; `<ProjectPanel project onClose />`.

- [ ] **Step 1: Escribir el test de la ruta, que debe fallar**

Cubre el punto 2 del Review Focus.

```js
import { describe, test, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useProjectRoute } from './useProjectRoute'

beforeEach(() => {
  window.location.hash = ''
})

describe('useProjectRoute', () => {
  test('sin hash no hay proyecto abierto', () => {
    const { result } = renderHook(() => useProjectRoute())
    expect(result.current.slug).toBeNull()
  })

  test('abrir escribe el slug en la URL', () => {
    const { result } = renderHook(() => useProjectRoute())
    act(() => result.current.open('videotranscribe'))
    expect(window.location.hash).toBe('#/proyecto/videotranscribe')
    expect(result.current.slug).toBe('videotranscribe')
  })

  test('cerrar lo retira de la URL', () => {
    const { result } = renderHook(() => useProjectRoute())
    act(() => result.current.open('videotranscribe'))
    act(() => result.current.close())
    expect(result.current.slug).toBeNull()
  })

  test('un slug inexistente no abre nada', () => {
    window.location.hash = '#/proyecto/no-existe'
    const { result } = renderHook(() => useProjectRoute())
    expect(result.current.slug).toBeNull()
  })

  test('responde al boton atras del navegador', () => {
    const { result } = renderHook(() => useProjectRoute())
    act(() => result.current.open('prism-pr'))
    act(() => {
      window.location.hash = ''
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(result.current.slug).toBeNull()
  })
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `npm test src/components/work/useProjectRoute.test.js`
Expected: FAIL, el módulo no existe.

- [ ] **Step 3: Escribir `useProjectRoute.js`**

```js
import { useState, useEffect, useCallback } from 'react'
import { getProject } from '../../content/projects'

const PREFIX = '#/proyecto/'

const readSlug = () => {
  const hash = window.location.hash
  if (!hash.startsWith(PREFIX)) return null
  const slug = hash.slice(PREFIX.length)
  return getProject(slug) ? slug : null
}

export const useProjectRoute = () => {
  const [slug, setSlug] = useState(readSlug)

  useEffect(() => {
    const sync = () => setSlug(readSlug())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const open = useCallback((next) => {
    window.location.hash = PREFIX + next
    setSlug(readSlug())
  }, [])

  const close = useCallback(() => {
    window.location.hash = ''
    setSlug(null)
  }, [])

  return { slug, open, close }
}
```

Un slug que `getProject` no reconoce devuelve `null`: un enlace viejo compartido deja la página normal, no un panel vacío.

- [ ] **Step 4: Ejecutar y confirmar que pasa**

Run: `npm test src/components/work/useProjectRoute.test.js`
Expected: PASS, 5 tests.

- [ ] **Step 5: Escribir el test del panel, que debe fallar**

Cubre el punto 3 del Review Focus.

```jsx
import { describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FEATURED } from '../../content/projects'
import '../../i18n/i18n'
import ProjectPanel from './ProjectPanel'

const project = FEATURED[0]

describe('ProjectPanel', () => {
  test('el foco entra en el panel al abrirlo', () => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    expect(document.activeElement).toBe(document.querySelector('.project-panel'))
  })

  test('Escape lo cierra', () => {
    const onClose = vi.fn()
    render(<ProjectPanel project={project} onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('el boton de cerrar tiene nombre accesible', () => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    expect(screen.getByRole('button', { name: /cerrar|close/i })).toBeInTheDocument()
  })

  test('es un dialogo anunciado como tal', () => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    const panel = document.querySelector('.project-panel')
    expect(panel.getAttribute('role')).toBe('dialog')
    expect(panel.getAttribute('aria-modal')).toBe('true')
  })
})
```

- [ ] **Step 6: Ejecutar, confirmar fallo, e implementar `ProjectPanel.jsx`**

Run: `npm test src/components/work/ProjectPanel.test.jsx`
Expected: FAIL.

```jsx
import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { MdClose } from 'react-icons/md'
import { FiExternalLink } from 'react-icons/fi'
import { display } from '../../content/placeholder'
import LazyImage from '../common/LazyImage'
import './work.css'

const ProjectPanel = ({ project, onClose }) => {
  const { t } = useTranslation()
  const panel = useRef(null)

  useEffect(() => {
    panel.current?.focus()
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!project) return null

  return (
    <div className="project-panel__overlay" onClick={onClose}>
      <article
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-panel-title"
        className="project-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="project-panel__close" onClick={onClose} aria-label={t('work.close')}>
          <MdClose />
        </button>

        <LazyImage src={project.image} alt={t(project.titleKey)} className="project-panel__image" />

        <h2 id="project-panel-title">{t(project.titleKey)}</h2>
        <p className="project-panel__meta">
          <span>{project.client}</span>
          <span>{project.year}</span>
        </p>

        {['problem', 'solution', 'result'].map((field) => (
          <section key={field}>
            <h3>{t(`work.${field}`)}</h3>
            <p>{display(t(project[`${field}Key`]), t('work.pending'))}</p>
          </section>
        ))}

        <ul className="project-panel__stack">
          {project.stack.map((tech) => <li key={tech}>{tech}</li>)}
        </ul>

        <a className="btn btn--primary" href={project.link} target="_blank" rel="noreferrer">
          <FiExternalLink /> {t('work.visit')}
        </a>
      </article>
    </div>
  )
}

export default ProjectPanel
```

- [ ] **Step 7: Escribir `FeaturedWork.jsx` y su test**

```jsx
describe('FeaturedWork', () => {
  test('muestra los cuatro casos destacados', () => {
    renderWork()
    expect(document.querySelectorAll('.work__card')).toHaveLength(4)
  })

  test('cada tarjeta abre su proyecto por slug', () => {
    renderWork()
    fireEvent.click(document.querySelectorAll('.work__card button')[0])
    expect(window.location.hash).toBe('#/proyecto/videotranscribe')
  })

  test('las tarjetas son botones, no divs con onClick', () => {
    renderWork()
    for (const card of document.querySelectorAll('.work__card'))
      expect(card.querySelector('button')).not.toBeNull()
  })
})
```

El tercer caso importa: hoy `portfolio__card` es un `div` con `onClick`, que es invisible para el teclado y para un lector de pantalla.

- [ ] **Step 8: Enchufarlo, borrar `portfolio/`, ejecutar y mirar**

```bash
rm -rf src/components/portfolio
```

Run: `npm test && npm run dev`
Comprobar: abrir un caso cambia la URL, el botón atrás lo cierra, recargar con la URL puesta lo abre, `Escape` cierra, el foco entra y sale.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: trabajo destacado con detalle direccionable por URL

El detalle deja de ser un modal: vive en #/proyecto/<slug>, se comparte,
responde al boton atras y sobrevive a una recarga. Un slug desconocido
deja la pagina normal en lugar de un panel vacio.

Las tarjetas pasan a ser botones: como div con onClick eran invisibles
para el teclado y para un lector de pantalla."
```

---

## Task 4: Impacto medido

**Files:** `src/components/impact/Impact.jsx`, `impact.css`, `Impact.test.jsx`; locales.

- [ ] **Step 1: Test, que debe fallar** — la sección rinde las cifras de `HERO.stats` ampliadas con contexto, oculta las que sean placeholder en producción y muestra `—` en su lugar.
- [ ] **Step 2: Ejecutar, confirmar FAIL.**
- [ ] **Step 3: Implementar** con `<Section>` (Task 9) y la retícula de 12 columnas.
- [ ] **Step 4: Ejecutar, confirmar PASS.**
- [ ] **Step 5: Commit.**

---

## Task 5: Stack

**Files:** `src/components/experience/Experience.jsx` (reescritura), `experience.css`, `Experience.test.jsx`.

- [ ] **Step 1: Test, que debe fallar** — las cuatro categorías existen, las etiquetas van en `var(--font-mono)` y los nombres de tecnología **no** pasan por i18n (son nombres propios).
- [ ] **Step 2: Ejecutar, confirmar FAIL.**
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Ejecutar, confirmar PASS.**
- [ ] **Step 5: Commit.**

---

## Task 6: Conferencias

**Files:** `src/components/conferences/Conferences.jsx`, `conferences.css`, `ConferenceModal.jsx`, tests.

- [ ] **Step 1: Test, que debe fallar** — las 7 charlas, el carrusel pausa al interactuar y no reanuda solo si el visitante lo detuvo, y el modal cumple el mismo contrato de teclado que `ProjectPanel`.
- [ ] **Step 2: Ejecutar, confirmar FAIL.**
- [ ] **Step 3: Implementar** reutilizando el contrato de diálogo de la Task 3 en lugar de duplicarlo.
- [ ] **Step 4: Ejecutar, confirmar PASS.**
- [ ] **Step 5: Commit.**

---

## Task 7: Archivo de proyectos

**Files:** `src/components/work/ProjectArchive.jsx`, test.

**Interfaces:** consume `ARCHIVE`.

- [ ] **Step 1: Escribir el test, que debe fallar**

Cubre el punto 4 del Review Focus: el filtro vacío.

```jsx
test('un filtro sin resultados muestra un mensaje, no una lista vacia', () => {
  renderArchive()
  fireEvent.click(screen.getByRole('button', { name: 'Kotlin' }))
  expect(screen.getByText(/sin proyectos|no projects/i)).toBeInTheDocument()
})

test('la barra de progreso no divide por cero sin resultados', () => {
  renderArchive()
  fireEvent.click(screen.getByRole('button', { name: 'Kotlin' }))
  const bar = document.querySelector('.archive__progress-bar')
  expect(bar?.style.width ?? '0%').not.toContain('NaN')
  expect(bar?.style.width ?? '0%').not.toContain('Infinity')
})

test('los filtros no se rotan solos', async () => {
  renderArchive()
  fireEvent.click(screen.getByRole('button', { name: 'React' }))
  await new Promise((resolve) => setTimeout(resolve, 3500))
  expect(screen.getByRole('button', { name: 'React' })).toHaveClass('is-active')
})
```

El tercero fija lo que se arregló antes a mano: el autoplay de filtros pisaba la selección del usuario cada 3 segundos.

- [ ] **Step 2: Ejecutar, confirmar FAIL. Implementar. Ejecutar, confirmar PASS. Commit.**

---

## Task 8: Contacto de tres niveles

**Files:** `src/components/contact/Contact.jsx` (reescritura), `CopyEmail.jsx`, `contact.css`, tests; locales.

**Interfaces:** `<CopyEmail address />` copia al portapapeles y confirma.

- [ ] **Step 1: Escribir el test, que debe fallar**

Cubre el punto 5 del Review Focus.

```jsx
test('el formulario pide dos campos, no cuatro', () => {
  renderContact()
  expect(document.querySelectorAll('.contact__form input, .contact__form textarea')).toHaveLength(2)
})

test('no exige una longitud minima de mensaje', () => {
  renderContact()
  expect(document.querySelector('textarea').getAttribute('minLength')).toBeNull()
})

test('un correo mal escrito se avisa sin borrar lo escrito', async () => {
  renderContact()
  const email = document.querySelector('input[type="email"]')
  const message = document.querySelector('textarea')
  fireEvent.change(email, { target: { value: 'no-es-un-correo' } })
  fireEvent.change(message, { target: { value: 'Hola' } })
  fireEvent.blur(email)
  expect(screen.getByRole('alert')).toBeInTheDocument()
  expect(message.value).toBe('Hola')
})

test('si el envio falla el mensaje no se pierde', async () => {
  vi.spyOn(emailjs, 'sendForm').mockRejectedValue(new Error('caido'))
  renderContact()
  /* rellenar y enviar */
  await waitFor(() => expect(document.querySelector('textarea').value).toBe('Hola'))
})

test('declara que pasa despues de enviar', () => {
  renderContact()
  expect(screen.getByText(/24 horas|24 hours/i)).toBeInTheDocument()
})

test('los mensajes de validacion pasan por i18n', async () => {
  await i18n.changeLanguage('en')
  renderContact()
  fireEvent.blur(document.querySelector('input[type="email"]'))
  expect(screen.getByRole('alert').textContent).not.toMatch(/requerido|válido/)
})
```

El último caso fija algo que hoy está roto: los mensajes de validación están escritos en español literal dentro del JSX, así que en inglés el formulario responde en español.

- [ ] **Step 2: Ejecutar, confirmar FAIL. Implementar. Ejecutar, confirmar PASS. Commit.**

---

## Task 9: Orden de la página, `<Section>` y retirada de lo viejo

**Files:** `src/components/common/Section.jsx`, `src/App.jsx`, `src/index.css`, `src/components/nav/Nav.jsx`.

- [ ] **Step 1: Escribir el test, que debe fallar**

```jsx
test('las secciones aparecen en el orden del spec', () => {
  renderApp()
  const ids = [...document.querySelectorAll('section[id], header[id]')].map((s) => s.id)
  expect(ids).toEqual(['hero', 'work', 'impact', 'stack', 'talks', 'archive', 'contact'])
})

test('la navegacion apunta a secciones que existen', () => {
  renderApp()
  for (const link of document.querySelectorAll('.nav__link'))
    expect(document.querySelector(link.getAttribute('href'))).not.toBeNull()
})

test('el enlace activo del nav sigue al scroll, no solo al clic', () => {
  /* IntersectionObserver simulado */
})

test('index.css ya no define reglas de layout que pisen el sistema', () => {
  const css = readFileSync('src/index.css', 'utf8')
  expect(css).not.toMatch(/^(body|section|\.container)\s*\{/m)
  expect(css).not.toMatch(/max-width:\s*\d+px\)/)
})
```

El último caso cierra el patrón que mordió dos veces en el Plan 1: una regla de `index.css` situada tras el `@import` pisando el sistema.

- [ ] **Step 2: Ejecutar, confirmar FAIL. Implementar. Ejecutar, confirmar PASS.**

- [ ] **Step 3: Verificación final**

Run: `npm run verify`
Expected: todo verde dentro del presupuesto.

Después, a mano y en los dos temas y los dos idiomas: 320px, 768px, 1440px; recorrido completo con tabulador; `prefers-reduced-motion` activado en el sistema; y recuento de `[[RELLENAR]]` visibles en producción, que debe ser **cero**.

- [ ] **Step 4: Commit.**

---

## Estado al terminar

El sitio tiene la estructura, el color, la tipografía y la mecánica de contacto del spec. Lo que queda para el Plan 3: la capa de animación con `motion`, el rediseño visual del preloader, y la verificación final de rendimiento.

Y queda, fuera de cualquier plan, lo único que no puedo hacer yo: **rellenar los 21 `[[RELLENAR]]`**. Hasta entonces el hero muestra guiones donde van las cifras y los casos muestran un aviso en lugar de su contenido.
