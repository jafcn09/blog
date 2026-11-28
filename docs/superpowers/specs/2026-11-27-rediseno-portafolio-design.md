# Rediseño del portafolio — diseño

Fecha: 2026-11-27
Estado: pendiente de revisión

## 1. Objetivo

Rediseñar el portafolio personal de Jhafet Cánepa para que un visitante quiera
iniciar contacto. El criterio de éxito no es estético: es que el sitio genere
mensajes.

Criterios de éxito, en orden:

1. Un visitante entiende qué hace Jhafet y para quién en menos de 5 segundos.
2. El camino a contactar tiene tres niveles de coste y el más barato es un clic.
3. El sitio se lee como obra de un senior, no como plantilla.
4. Funciona igual de bien en claro y oscuro, en español e inglés, y en móvil.

## 2. Audiencia

Tres audiencias, atendidas por estructura y no por segmentación explícita:

- reclutadores de empresas tech (empleo senior, remoto)
- clientes que compran desarrollo (directo o vía CodeResolutions)
- comunidad técnica y organizadores de eventos

Decisión: **el hero no elige audiencia.** Las tres quieren lo mismo en los
primeros segundos (prueba de competencia) y solo divergen en la acción. El hero
hace una afirmación de evidencia; el orden de las secciones hace el reparto.

Queda explícitamente descartado el patrón de enrutado por audiencia
("¿eres reclutador / cliente / colega?"): añade un clic y una decisión que el
visitante no quiere tomar.

## 3. Alcance

### Dentro

- Migración del motor: CRA → Vite, React 17 → React 19.
- Sistema de diseño nuevo: color, tipografía, espaciado, retícula.
- Reestructuración de la página y del contenido existente.
- Capa de animación con `motion`.
- Rediseño del flujo de contacto.
- Detalle de proyecto con estado en la URL en lugar de modal.
- i18n es/en y tema claro/oscuro conservados y corregidos.

### Fuera

- Rutas reales por proyecto, SEO por caso y contenido en Markdown. Es el
  siguiente paso natural (ver §12) y se justifica cuando el contenido de los
  casos exista de verdad.
- Redacción del contenido de los casos. El spec define la plantilla y el diseño
  la acomoda; el texto lo aporta Jhafet (§10).
- Blog. El repositorio se llama `blog` por historia, no por intención.

## 4. Stack objetivo

Versiones verificadas contra el registro de npm el 2026-11-27.

| Paquete | Desde | Hasta | Nota |
|---|---|---|---|
| `react` / `react-dom` | 17.0.2 | 19.3.1 | |
| build | `react-scripts` 5.0.0 | `vite` 8 + `@vitejs/plugin-react` 6 | el plugin exige Vite 8 |
| animación | — | `motion` 14 | peer `react: ^18 \|\| ^19` |
| `react-i18next` | 16.2.4 | 18 | exige `i18next >= 27`: subida acoplada |
| `i18next` | 25.6.2 | 27 | |
| `react-toastify` | 8.2.0 | 11 | peer `^18 \|\| ^19` |
| `react-icons` | 4.3.1 | 5 | |
| email | `emailjs-com` 3.2.0 | `@emailjs/browser` 5 | paquete renombrado upstream |
| test | `@testing-library/react` 12 | 16 | v12 usa la API de render antigua |
| `react-lazy-load-image-component` | 1.6.3 | se elimina | `loading="lazy"` nativo lo cubre |

Decisión: se elimina `react-lazy-load-image-component`. El atributo nativo
`loading="lazy"` más `decoding="async"` cubren el caso, y el fundido de entrada
lo hace `motion`. Menos una dependencia y su CSS.

Riesgo conocido: la ofuscación actual (`obfuscate.js`) está acoplada a la salida
de CRA. Ver §11.

## 5. Sistema de color

Seis roles. El gris es el sustrato y ocupa ~90% de la pantalla; el acento ~8%;
los semánticos aparecen y desaparecen.

| Rol | Trabajo |
|---|---|
| sustrato | fondo, superficie, superficie elevada, bordes, texto |
| acento (ámbar) | lo interactivo y el énfasis |
| información (azul) | enlaces y metadatos |
| éxito (verde) | solo confirmaciones |
| error (rojo) | solo fallos |

Regla de identidad: **el acento no cambia de familia entre temas.** `#F3A45C`
(oscuro) y `#A8520A` (claro) son el mismo tono, ~28°, movido solo en
luminosidad. `--accent-fill` es idéntico en ambos modos. Esto corrige el defecto
actual, en el que el acento es arena en oscuro y azul en claro: dos marcas
distintas para el mismo sitio.

### Tokens — modo oscuro

| Token | Valor | Contraste verificado |
|---|---|---|
| `--bg` | `#0B0D10` | — |
| `--surface` | `#13161B` | — |
| `--surface-raised` | `#1B1F26` | — |
| `--border` | `#262B33` | decorativo, sin mínimo aplicable |
| `--border-interactive` | `#646F80` | 3.82:1 sobre fondo, 3.25:1 sobre elevada |
| `--text` | `#F2F4F7` | 17.66:1 |
| `--text-secondary` | `#A3ABB8` | 8.41:1 |
| `--text-muted` | `#7D8694` | 5.29:1 |
| `--accent` | `#F3A45C` | 9.52:1 |
| `--accent-fill` | `#C2650F` | 4.78:1 con texto `#0B0D10` |
| `--info` | `#7FB0F2` | 8.70:1 |
| `--success` | `#5FD08A` | 10.08:1 |
| `--error` | `#F58787` | 8.06:1 |

### Tokens — modo claro

| Token | Valor | Contraste verificado |
|---|---|---|
| `--bg` | `#FFFFFF` | — |
| `--surface` | `#F6F7F9` | — |
| `--surface-raised` | `#FFFFFF` | con borde |
| `--border` | `#E1E5EA` | decorativo |
| `--border-interactive` | `#798391` | 3.84:1 |
| `--text` | `#101828` | 17.75:1 |
| `--text-secondary` | `#4A5568` | 7.53:1 |
| `--text-muted` | `#667085` | 4.97:1 |
| `--accent` | `#A8520A` | 5.42:1 |
| `--accent-fill` | `#C2650F` | 4.78:1 con texto `#0B0D10` |
| `--info` | `#1D4ED8` | 6.70:1 |
| `--success` | `#06704A` | 6.13:1 |
| `--error` | `#B42318` | 6.57:1 |

Todos los ratios son calculados, no estimados, y cumplen WCAG AA (4.5:1 texto
normal, 3:1 componentes de interfaz y anillo de foco).

Detalle no obvio: **el botón de relleno ámbar lleva texto casi negro, no
blanco.** Blanco sobre `#C2650F` no alcanza 4.5:1; `#0B0D10` sí (4.78:1).

Los grises tiran ligeramente a azul a propósito, para que el ámbar vibre encima.
Gris neutro puro con naranja se apaga.

Cambio de identidad a azul: si se decide más adelante, son dos tokens
(`--accent` y `--accent-fill`) y el ámbar baja al rol de información. Ambos
azules ya están verificados.

## 6. Tipografía

### Diagnóstico del estado actual

| Hallazgo | Dato medido |
|---|---|
| Tamaños de fuente distintos | 27 |
| Cuatro casi idénticos | `0.85` / `0.9` / `0.95` / `1rem`, 67 usos combinados |
| Pesos | 500, 600, 700, y 400 solo dos veces |
| Merriweather | se descarga con 3 pesos y no se usa en ninguna regla |
| Carga | `@import` dentro de `index.css` |

### Familias

```
--font-sans   Instrument Sans   títulos y cuerpo (variable)
--font-mono   JetBrains Mono    etiquetas de stack, años, metadatos
```

Disponibilidad verificada en Google Fonts. Se eliminan Poppins y Merriweather.

La monoespaciada no es decorativa: una ficha de stack en mono comunica oficio y
densidad de información que la sans no da.

### Escala

```
--text-xs     0.75rem                        etiquetas mono, pies
--text-sm     0.875rem                       metadatos, texto secundario
--text-base   1rem                           cuerpo
--text-lg     1.125rem                       párrafo de entrada
--text-xl     1.5rem                         títulos de tarjeta
--text-2xl    clamp(1.75rem, 3vw, 2.25rem)   subsecciones
--text-3xl    clamp(2.25rem, 5vw, 3.5rem)    títulos de sección
--text-4xl    clamp(2.75rem, 8vw, 5.5rem)    hero
```

Ocho pasos sustituyen a 27. Los tres mayores son fluidos: escalan con el
viewport sin media queries. La escala está ajustada ópticamente, no derivada de
un ratio rígido.

### Pesos e interlineado

Tres pesos: 400 cuerpo, 500 interfaz, 600 display. **Se elimina el 700.**

```
hero        line-height 1.0    letter-spacing -0.035em
display     line-height 1.15   letter-spacing -0.02em
cuerpo      line-height 1.6    letter-spacing 0
mono label  line-height 1.2    letter-spacing 0.08em   mayúsculas
```

El `letter-spacing` negativo en display es el cambio de mayor impacto visual del
rediseño.

### Carga

`preconnect` y `link` en `index.html`, fuentes variables, `font-display: swap`,
subconjunto latino. Se elimina el `@import` de CSS, que serializa la petición.

## 7. Retícula y espaciado

```
--content-max   72rem                     1152px, ancho de contenido
--prose-max     40rem                     640px, ancho de lectura
--gutter        clamp(1rem, 5vw, 2rem)    margen lateral fluido
--section-y     clamp(4rem, 10vw, 8rem)   respiración vertical
```

Escala de espaciado base 4: `4 8 12 16 24 32 48 64 96 128`. Sin excepciones.

Se elimina el contenedor en porcentaje (`75%` / `86%` / `90%`): en un monitor de
2560px produce 1920px de ancho de línea, ilegible.

Retícula de 12 columnas con asimetría deliberada: el hero ocupa las columnas 1-7
y los bloques alternan lado. Todo centrado equivale a nada enfatizado.

Breakpoints `min-width` 640 / 768 / 1024 / 1280, invirtiendo el enfoque
desktop-first actual. La mayoría del layout usa `grid auto-fit` y `clamp()` para
no necesitarlos.

## 8. Estructura de la página

Orden por urgencia de decisión descendente.

```
1  Hero                 afirmación + 3 cifras + 2 CTAs + estado de disponibilidad
2  Trabajo destacado    3-4 casos con profundidad          <- el cliente decide
3  Impacto medido       lo construido, con números         <- el reclutador valida
4  Stack                agrupado, años reales, en mono
5  Conferencias         7 charlas, prueba social           <- el colega se queda
6  Resto de proyectos   lista comprimida
7  Contacto             tres niveles de compromiso
```

Las 7 conferencias son el activo más distintivo y hoy están al final. Se resuelve
con **prueba arriba, detalle abajo**: una cifra en el hero y la sección completa
en su posición.

Los 17 proyectos dejan de pesar igual: 4 destacados y 13 en lista. Un portafolio
que lo enseña todo no ha elegido nada.

### Hero

```
DESARROLLADOR FULL STACK · PERÚ · DISPONIBLE     mono, xs, tracking 0.08em,
                                                  punto de estado animado
[[RELLENAR: afirmación de 6-10 palabras]]        text-4xl, 600, -0.035em,
                                                  columnas 1-7
[[RELLENAR: una frase de contexto]]              text-lg, 400, prose-max
[[RELLENAR: 3 cifras]]                           mono, sm, separadas por ·
[ Ver trabajo ]  [ Hablemos ]                    relleno ámbar / contorno
CV · LinkedIn · GitHub                           discreto, permanente
```

Decisión: **el nombre deja de ser el elemento mayor.** Nadie busca un nombre que
todavía no conoce. El nombre vive permanente y pequeño en la barra; el titular es
la afirmación. Es lo que convierte.

El indicador de disponibilidad responde la pregunta que decide el contacto y que
nadie formula en voz alta. Si no hay disponibilidad, dice otra cosa, pero dice
algo.

## 9. Mecánica de conversión

### Fugas del flujo actual

1. El hero titula con el nombre en lugar de con la propuesta.
2. El formulario pide 4 campos y exige 20 caracteres mínimos.
3. El campo `asunto` traslada al visitante el trabajo de clasificar el correo.
4. WhatsApp es el único canal: perfecto para un cliente peruano, invasivo para
   una recruiter europea.
5. El detalle de proyecto es un modal: no se comparte, no se enlaza, Google no lo
   indexa, y al cerrarlo el visitante no ha avanzado.

### Tres niveles de coste de contacto

| Nivel | Acción | Coste |
|---|---|---|
| Cero | copiar correo en un clic, con confirmación inmediata | ninguno, sin cambio de página |
| Bajo | WhatsApp o LinkedIn | canal que ya usa |
| Considerado | formulario de 2 campos: correo + mensaje | mensaje opcional |

Cambios concretos al formulario: se elimina `asunto`, se elimina el mínimo de 20
caracteres, los mensajes de validación pasan a i18n, la validación es en vivo y
no al enviar, y el formulario declara qué pasa después ("respuesta en menos de
24 horas").

Ninguna sección termina sin ofrecer el paso siguiente.

El detalle de proyecto pasa a tener estado en la URL (`#/proyecto/<slug>`):
compartible, con botón atrás funcional, y preparado para convertirse en ruta real
cuando se aborde §12.

## 10. Contenido: plantilla por caso destacado

El diseño acomoda contenido real; no lo inventa. Se construye con placeholders
marcados con `[[RELLENAR: ...]]`, visibles e inequívocos.

Riesgo aceptado explícitamente por Jhafet: si los placeholders no se rellenan, el
resultado será peor que el sitio actual, porque el diseño dará protagonismo a
texto vacío.

### Hero

```
afirmacion       6-10 palabras: qué construye y para quién
contexto         una frase: el problema que resuelve
cifra_1          p. ej. años de experiencia
cifra_2          p. ej. proyectos en producción
cifra_3          p. ej. charlas impartidas
disponible       true | false, y el texto de cada estado
```

`disponible` es una constante editable a mano en el contenido, no un dato
derivado. Cambiarla es una edición de una línea.

### Por cada uno de los 4 casos destacados

```
slug             identificador en URL
titulo           nombre del proyecto
cliente          institución o empresa
anio             año o rango
rol              qué hizo Jhafet concretamente, no el equipo
problema         2-3 frases: qué estaba roto antes
solucion         3-5 frases: qué se construyó y la decisión técnica difícil
resultado        1-2 frases con al menos un número
stack            lista de tecnologías
enlace           URL en producción
imagen           captura, mínimo 1600px de ancho
```

El campo `resultado` es el que más convierte y el más fácil de dejar vacío.
"Plataforma de transcripción con IA" describe tecnología; "40.000 transcripciones
y 60% menos coste de inferencia" genera una pregunta.

## 11. Ofuscación y despliegue

El flujo actual (`predeploy` → `build` → `obfuscate.js`) está acoplado a la
salida de CRA y produce un bundle de 2.08 MB con un sourcemap de 7.6 MB que se
despliega igual. El `.htaccess` que pretendía bloquear los `.map` es inerte en
GitHub Pages, que no corre Apache.

Decisión para este rediseño: **la capa anti-devtools y la ofuscación se
eliminan.** No protegen nada verificable (ver fuente, pestaña de red, desactivar
JS siguen disponibles), degradan la experiencia del visitante (sin clic derecho
no se puede copiar un correo ni abrir un proyecto en pestaña nueva) y multiplican
el peso del bundle. El `debugger` en intervalo de 1s congela la pestaña de quien
abra las herramientas.

Esto es un cambio de criterio respecto a lo que el proyecto hace hoy y requiere
confirmación explícita de Jhafet antes de ejecutarse.

Sourcemaps: se desactivan en producción por configuración de Vite, que es donde
corresponde decidirlo.

`build/` deja de estar versionado.

## 12. Siguiente paso, fuera de alcance

Cuando los 4 casos tengan contenido real, migrar a rutas por proyecto
(`/proyectos/<slug>`) con SEO y tarjeta social por caso, y el contenido en
Markdown en lugar de JSON. Este spec deja el camino preparado: los proyectos
viven como datos tipados con `slug`, no como texto suelto, y el detalle ya tiene
estado en la URL.

## 13. Accesibilidad

- Contraste AA verificado en los dos temas (§5).
- Anillo de foco visible en todo elemento interactivo, 3:1 mínimo, nunca
  `outline: none` sin sustituto.
- `prefers-reduced-motion` respetado. `motion` v14 lo hace por defecto
  (verificado en el código publicado): sin `reducedMotion` explícito, consulta la
  preferencia del sistema.
- `<html lang>` sincronizado con el idioma activo. Hoy está fijo en `en` con
  contenido por defecto en español.
- Navegación completa por teclado, incluido abrir y cerrar el detalle de proyecto.
- `rel="noreferrer"` en todo `target="_blank"`.

## 14. Animación

Regla única: **cada animación explica algo.** Si no explica, se elimina.

| Animación | Qué comunica |
|---|---|
| Entrada por sección | llegó contenido nuevo |
| Transición compartida tarjeta → detalle | de dónde vienes y dónde estás |
| Elevación en hover | esto se puede pulsar |
| Confirmación al copiar | funcionó |
| Fundido al cambiar tema | no se rompió nada |

Presupuesto: **nada por encima de 400ms.** Lo largo se percibe como lento y lo
lento se lee como barato.

Prohibido: parallax continuo en scroll, animación de entrada repetida al volver a
scrollear, y cualquier retraso simulado sobre datos que ya están en el bundle.

## 15. Preloader

Se conserva el **contrato de comportamiento** ya implementado y probado; el
componente se reescribe para el stack y el sistema nuevos. El contrato: guiado
por `window.load`, mínimo
400ms para evitar parpadeo, techo duro de 1500ms, saludo de 600ms y fundido de
salida de 350ms sobre el contenido ya montado detrás.

Se rediseña su aspecto para el sistema nuevo, pero **no se vuelve a introducir
espera artificial.** El contenido se monta de inmediato y el overlay lo cubre.

## 16. Estrategia de prueba

Verificación antes de afirmar, en todos los casos:

- **Color:** script que calcula los ratios de contraste de ambas paletas y falla
  si alguno baja del mínimo de su rol. Es un test, no una tabla en un documento.
- **Preloader:** el test existente (bloquea el scroll y lo libera al salir) se
  conserva y debe seguir pasando tras la migración.
- **i18n:** test que compara los árboles de claves de `es.json` y `en.json` y
  falla si divergen, y que detecta cadenas de interfaz sin traducir.
- **Formulario:** test de validación en vivo y de los tres caminos de contacto.
- **Tema:** test de que el acento mantiene el mismo tono en ambos modos.
- **Build:** `vite build` sin warnings, y presupuesto de tamaño que falla si se
  excede: **200 kB gzip de JS** y **25 kB gzip de CSS**. Referencia medida hoy
  sin ofuscar: 118.57 kB de JS y 12.87 kB de CSS, así que el margen cubre
  `motion` y el sistema nuevo sin invitar al descuido.
- Todo arreglo de bug se prueba rompiéndolo a propósito primero, para confirmar
  que el test lo detecta.

## 17. Orden de ejecución

La migración va antes del diseño, y el sistema antes de las secciones. Cada
fase deja el sitio funcionando.

1. **Motor.** Vite + React 19, subida de dependencias, sourcemaps fuera de
   producción, `build/` sin versionar. El sitio se ve exactamente igual al
   terminar: es el control de que la migración no rompió nada.
2. **Retirada de la capa anti-devtools** (§11), previa confirmación.
3. **Fundamentos.** Tokens de color, tipografía, espaciado y retícula, con su
   test de contraste. Nada visual todavía, solo el sustrato.
4. **Infraestructura de contenido.** Los proyectos pasan a datos tipados con
   `slug`; placeholders marcados; test de paridad de i18n.
5. **Secciones**, en el orden de §8: hero, trabajo destacado, impacto, stack,
   conferencias, lista, contacto.
6. **Detalle de proyecto** con estado en la URL y transición compartida.
7. **Capa de animación** sobre estructura ya terminada, nunca antes.
8. **Preloader** rediseñado, conservando su contrato.
9. **Verificación final.** Presupuesto de tamaño, contraste, teclado, los dos
   temas, los dos idiomas, móvil real.

## 18. Riesgos

| Riesgo | Mitigación |
|---|---|
| Los placeholders no se rellenan | el diseño queda peor que el actual; riesgo aceptado por Jhafet (§10) |
| `react-i18next` 18 exige `i18next` 27 | subida acoplada, se hace en un solo paso con el test de paridad de claves como red |
| La migración rompe algo silenciosamente | el test del preloader y la paridad de i18n corren antes y después |
| Eliminar la ofuscación es un cambio de criterio | requiere confirmación explícita antes de ejecutarse (§11) |
| `Instrument Sans` puede no gustar en cuerpo de texto | es un token; alternativa verificada: `Inter` para cuerpo |
