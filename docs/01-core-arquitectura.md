## Arquitectura y Reglas de Desarrollo

### Restricciones de Código (HTML, CSS BEM, JS Moderno)

- Usa HTML sémantico siempre que sea posible en lugar de `<div>` (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`).
- Usa etiquetas semánticas de texto siempre que sea posible en lugar de `<span>` (`<strong>`, `<em>`, `<mark>`, `<b>`, `<small>`, `<del>`, `<ins>`).
- Usa `<div>` y `<span>` solo para contenedores sin significado lógico que sean solo un gancho para CSS o para Agrupación visual sin valor semántico.
- Usa nombres con intención para clases, id, variables, funciones y archivos. Deben leerse en lenguaje natural, ser descriptivos pero cortos y auto-documentarse respondiendo a: por qué existen, qué hacen y cómo se usan.
- Usa la metodología BEM para nombrar clases CSS.
- **Estándares de JavaScript:**
  - Uso obligatorio de Módulos ES6 (`<script type="module">`) para todos los archivos JS, garantizando el aislamiento del scope.
  - Uso estricto de `const` por defecto, y `let` solo cuando la reasignación sea indispensable. Prohibido el uso de `var`.
  - Aplicar principios SOLID. El código debe ser altamente expresivo, modular y cohesivo.
- **Estándares de Documentación (JSDoc):**
  - Obligatorio el uso de JSDoc para documentar todas las funciones, clases y módulos. Se deben especificar explícitamente los tipos de datos de los parámetros (`@param`) y los valores de retorno (`@returns`) para emular tipado estático y mejorar el autocompletado.
  - Usar comentarios en línea (`//`) solo para explicar lógica de negocio compleja o "por qués" no evidentes en el código. Las decisiones arquitectónicas globales deben documentarse en la cabecera de los archivos.

### Sistema de Accesibilidad y Semántica (A11y)

- **Alternativas Textuales (Imágenes y Medios):**
  - Toda etiqueta `<img>` debe incluir el atributo `alt`.
  - Si la imagen es puramente decorativa (ej. fondos, separadores visuales), usar obligatoriamente `alt=""` para que los lectores de pantalla la ignoren.
  - Si la imagen aporta información (ej. foto de perfil, imagen icónica de arco), el `alt` debe ser descriptivo y conciso (ej. `alt="Naruto ejecutando el Rasengan"`).
- **Navegación por Teclado y Foco:**
  - Todo elemento interactivo (enlaces, botones, inputs) debe ser accesible mediante la tecla `Tab`.
  - Definir globalmente en CSS el pseudo-estado `:focus-visible` para garantizar que exista un indicador visual claro (outline) exclusivo para la navegación por teclado, sin afectar los clics del mouse.
  - Respetar el orden lógico del DOM. No alterar visualmente el orden con CSS (`flex-direction: row-reverse` o `order`) **si dicho contenedor agrupa elementos interactivos**, ya que esto rompería la secuencia lógica del tabulador. El uso de `order` está permitido únicamente para reordenar bloques estructurales estáticos (como el texto y la imagen de los Arcos en móviles).
- **Jerarquía de Encabezados:** Mantener una estructura estricta de `<h1>` a `<h6>`. No saltar niveles (ej. no pasar de un `<h2>` a un `<h4>` directamente).
- **Uso estratégico de ARIA:**
  - Menos es más; si el HTML nativo ya lo explica, no uses ARIA.
  - Usa `aria-label` en elementos interactivos cuyo propósito no queda claro sin contexto visual (botón de menú hamburguesa, botón de cerrar 'X').
  - Usa `aria-labelledby` para vincular dinámicamente un elemento interactivo con un texto descriptivo que ya es visible en el DOM.
  - Usa `aria-expanded="true/false"` en elementos que controlan la visibilidad de otros (botón del menú Off-canvas, acordeones).
  - Usar `aria-hidden="true"` para ocultar a los lectores de pantalla elementos decorativos complejos (ej. iconos SVG).
  - Usa atributos ARIA en elementos no interactivos **solo** cuando tienen un rol específico que deba ser comunicado al lector de pantalla o para diferenciar estructuras importantes (`<section>`, `<nav>`).

### Arquitectura de Animaciones (IntersectionObserver)

- Todas las animaciones de entrada (`fadeInLeft`, `fadeInRight`, `fadeInUp`) en los bloques de arcos o elementos de la galería, deben ser gestionadas por un módulo centralizado (ej. `animations.js`) utilizando la API `IntersectionObserver`.
- **Eficiencia y Modularidad:**
  1. Se debe instanciar un _único_ Observer global (`animationsObserver`) con un `threshold` bajo (ej. `0.1`) dedicado exclusivamente a las animaciones de UI transversales de la página. Queda estrictamente prohibido reutilizar esta misma instancia para lógicas de carga de datos (como paginación o scroll infinito).
  2. Las animaciones se controlarán exclusivamente a través de CSS. Se utilizarán clases de estado (ej. `is-hidden` y `is-visible`).
  3. El script solo se encargará de remover la clase `is-hidden` y añadir `is-visible` cuando el elemento cruce el umbral del viewport definido en el punto 1.
  4. Para evitar sobrecargar la CPU, una vez que el elemento ha sido animado y entra en pantalla, el observer debe dejar de observarlo (`observer.unobserve(entry.target)`), a menos que el diseño requiera explícitamente que la animación se repita cada vez que se hace scroll.

### Estructura de Archivos

Usa una estructura de carpetas modular basada en separación de responsabilidades (SoC).

### Iconografía (Lucide Icons y Tabler Icons)

- **Implementación (SVG Sprites Centralizados):** Queda estrictamente prohibido el uso de scripts CDN externos para renderizar los iconos. Para evitar bloqueos de renderizado y dependencias de red, se implementará una arquitectura basada íntegramente en archivos **SVG Sprite**.
- **Inyección en el DOM:** Se abandona la práctica de incrustar código XML/SVG largo directamente en el HTML ("inline"). Todos los iconos se consumirán desde los catálogos centralizados utilizando la etiqueta `<use>`.
- **Estados Dinámicos:** Para iconos que requieran estados de carga (spinners), se prescindirá de clases de librerías externas y se aplicará una clase utilitaria CSS propia (ej. `.is-spinning`) que contenga una animación `@keyframes` de rotación infinita aplicada directamente sobre el nodo `<svg>`.

**Especificación de los Archivos de Recursos (SVG Sprites):**

**1. Sprite de Interfaz de Usuario (UI):**

- **Ubicación:** `assets/icons/sprite.svg`
- **Estructura Interna:** El archivo debe ser un documento XML/SVG único que contenga etiquetas `<symbol>` para cada icono. Cada símbolo debe tener un atributo `id` único y el atributo `viewBox="0 0 24 24"`.
- **Separación de Responsabilidades (Branding vs. UI):** Queda estrictamente prohibido incluir logotipos de marca (ej. `assets/icons/logo-uzumaki-origins.svg`) o ilustraciones complejas dentro del SVG Sprite. El Sprite está reservado exclusivamente para iconografía de interfaz monocromática que herede color mediante `currentColor`. El logotipo principal debe mantenerse como un recurso independiente y cargarse a través de una etiqueta `<img>` estándar con carga prioritaria (`loading="eager"`).
- **Catálogo de Identificadores (IDs) Requeridos (Lucide):**
  - `file-text`: Icono de pergamino para estados de notificación.
  - `menu`: Icono de menú hamburguesa para la apertura del off-canvas.
  - `x`: Icono de cierre para modales y notificaciones.
  - `loader`: Icono de carga para estados asíncronos.
  - `chevron-down`: Icono exclusivo para expandir el Acordeón FAQ.
  - `chevron-left` / `chevron-right`: Iconos para las flechas de navegación lateral en Sliders y Lightbox.
  - `play`: Icono de reproducción para el Facade del Tráiler.
- **Uso en HTML:** Para renderizar cualquier icono de UI, se debe utilizar la sintaxis:
  `<svg class="icon-svg" aria-hidden="true"><use href="assets/icons/sprite.svg#ID_DEL_ICONO"></use></svg>`

**2. Sprite de Marcas y Redes Sociales (Branding):**

- **Ubicación:** `assets/icons/brands-sprite.svg`
- **Estructura Interna:** Documento XML/SVG único destinado exclusivamente a los iconos de redes sociales generados a través de **Tabler Icons**. Todos los iconos en este archivo deben exportarse con la siguiente configuración para mantener coherencia visual con Lucide: `Style: Outline`, `Size: 24`, `Stroke: 2`, `Color: currentColor`.
- **Catálogo de Identificadores (IDs) Requeridos (Tabler Icons):**
  - `brand-instagram`: Icono para el perfil de Instagram de la organización.
  - `brand-x`: Icono para el perfil de X de la organización.
  - `brand-youtube`: Icono para el canal de YouTube de la organización.
  - `brand-linkedin`: Icono de LinkedIn exclusivo para identificar el perfil profesional del desarrollador.
- **Uso en HTML:** Para renderizar cualquier icono de marca, la ruta de la etiqueta `<use>` debe apuntar al nuevo sprite:
  `<svg class="icon-svg" aria-hidden="true"><use href="assets/icons/brands-sprite.svg#ID_DEL_ICONO"></use></svg>`

## Optimización y Rendimiento Web

### Estrategia de Carga Diferida (Lazy Loading)

Para garantizar un renderizado inicial ultrarrápido y mejorar el Largest Contentful Paint (LCP), se implementará una política estricta de gestión de recursos de imagen.

- **Atributos Nativos (`loading="lazy"` y `decoding="async"`):**
  - Se aplicarán estos atributos a **todas las imágenes que se encuentren "below the fold"** (fuera del área visible inicial del monitor).
  - **Dónde aplicarlo:**
    - **Inicio (`index.html`):** Imágenes ilustrativas de la sección de Arcos y diapositivas del carrusel de Personajes.
- **Exclusión Estricta (Carga Ansiosa - Eager):**
  - **Prohibido** aplicar `loading="lazy"` a elementos visibles al cargar la página.
  - **Dónde omitirlo:** La portada/imagen principal de la Hero Section, el logotipo del Header, la imagen de fondo del Hero (exclusivamente en resoluciones de tablet y escritorio) y, de momento, ya que son 8, todas las imágenes de la Galería. A estos elementos se les debe permitir la carga por defecto del navegador (`loading="eager"`). Para la priorización en el `<head>`, es **obligatorio** el uso del atributo `media` en el preload de la imagen de fondo para no romper la regla de ocultamiento en móviles y coincidir con la estrategia estricta de Art Direction. Deben incluirse las siguientes etiquetas:
    `<link rel="preload" as="image" href="assets/img/hero-bg-1920w.avif" type="image/avif" media="(min-width: 1024px)">`
    `<link rel="preload" as="image" href="assets/img/hero-bg-1024w.avif" type="image/avif" media="(min-width: 768px) and (max-width: 1023px)">`
- **Previsión de Reflow (Layout Shifts):**
  - Todas las etiquetas `<img>` (tanto lazy como eager) deben tener los atributos explícitos de `width` y `height` en el HTML, correspondientes a su relación de aspecto original. El CSS las volverá responsivas (`width: 100%; height: auto;`), pero los atributos HTML evitan que la página "salte" (Cumulative Layout Shift - CLS) mientras la imagen se descarga.

### Gestión, Formatos y Estrategia de Imágenes (Responsive Images)

- **Formato Principal (AVIF con respaldo WebP):** Utilizar **AVIF** como formato principal de vanguardia para todas las imágenes fotográficas y de interfaz (incluyendo los paneles estructurados de los Arcos). Debido a que algunos navegadores antiguos pueden no soportar AVIF, es obligatorio implementar una estrategia de degradación elegante mediante la etiqueta `<picture>`, ofreciendo **WebP** como primer respaldo, y JPG/PNG como último recurso. Dejar SVG exclusivamente para logos, iconos vectoriales (UI) e ilustraciones planas sin degradados complejos.

**Densidad de Contenido (Sourcing):**

- **Slider de Personajes:** Limitar a un máximo de 10-12 personajes clave para evitar el bloqueo del hilo principal al procesar el DOM del carrusel. Encuadre: Vertical (ratio 3:4 correspondiente a las exportaciones 400x533 y 800x1067), retratos de medio cuerpo. Carga máxima fijada en 800w.
- **Galería (Masonry):** Exactamente 8 imágenes cuidadosamente seleccionadas. Encuadre: Mezcla deliberada de ratios (16:9 apaisado, 3:4 vertical, 1:1 cuadrado) para que el algoritmo Masonry genere una cuadrícula asimétrica y orgánica.
- **Arcos:** Usar estrictamente viñetas o paneles completos del manga conservando sus fondos originales (sin recortes transparentes). Se deben encuadrar las escenas de acción o momentos icónicos manteniendo obligatoriamente una relación de aspecto (Aspect Ratio) estandarizada de 4:3 (exportadas a anchos de 400w, 800w y 1200w para pantallas de alta densidad).
- **Hero Section (Fondo):** Imagen o fotograma amplio (16:9 o 21:9). Su renderizado y descarga estarán estrictamente restringidos a resoluciones de Tablet y Escritorio (>= 768px), con disponibilidad técnica de recursos en 1024w y 1920w.

**Implementación Técnica de Responsive Images (HTML):**
Se procesarán las imágenes en 4 anchos estandarizados: `400w`, `800w`, `1200w`, y `1920w`.

1. **Resolution Switching (`srcset` + `sizes`):**
   Debe ser el estándar para la Portada del Hero, Galería y Personajes. El navegador decidirá qué tamaño descargar basado en el ancho del layout declarado en el atributo `sizes`. Se debe priorizar la etiqueta `<picture>` para servir AVIF con fallback a WebP, manteniendo una etiqueta `<img>` como respaldo absoluto para navegadores legados con el tamaño intermedio (`800w`). Es imperativo respetar el atributo `loading="eager"` en imágenes críticas como la portada.

   ```html
   <picture>
     <source
       type="image/avif"
       srcset="
         assets/img/portada-400w.avif   400w,
         assets/img/portada-800w.avif   800w,
         assets/img/portada-1200w.avif 1200w
       "
       sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
     />

     <source
       type="image/webp"
       srcset="
         assets/img/portada-400w.webp   400w,
         assets/img/portada-800w.webp   800w,
         assets/img/portada-1200w.webp 1200w
       "
       sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
     />

     <img
       src="assets/img/portada-800w.jpg"
       alt="Portada oficial de la serie Naruto - Uzumaki Origins"
       loading="eager"
       decoding="sync"
       width="800"
       height="1200"
     />
   </picture>
   ```

2. **Art Direction, Fallback y Prevención de Carga en Móviles (Etiqueta `<picture>`):**
   Uso obligatorio para servir formatos de nueva generación (AVIF/WebP) y respaldos estándar (JPG) en la imagen de **Fondo del Hero Section**, aplicando directivas estrictas de renderizado según el dispositivo. Para cumplir con la prohibición de carga fotográfica en móviles (< 768px), se implementará un Data URI (píxel transparente en Base64) como recurso por defecto y como respaldo final en la etiqueta `<img>`. Las declaraciones `<source>` con `media` aseguran que solo las pantallas grandes soliciten los recursos pesados, mitigando por completo las peticiones de red en la vista móvil y permitiendo que el CSS dicte el fondo sólido/gradiente.

   ```html
   <picture>
     <source
       type="image/avif"
       media="(min-width: 1024px)"
       srcset="assets/img/hero-bg-1920w.avif"
     />
     <source
       type="image/webp"
       media="(min-width: 1024px)"
       srcset="assets/img/hero-bg-1920w.webp"
     />
     <source
       type="image/jpeg"
       media="(min-width: 1024px)"
       srcset="assets/img/hero-bg-1920w.jpg"
     />

     <source
       type="image/avif"
       media="(min-width: 768px)"
       srcset="assets/img/hero-bg-1024w.avif"
     />
     <source
       type="image/webp"
       media="(min-width: 768px)"
       srcset="assets/img/hero-bg-1024w.webp"
     />
     <source
       type="image/jpeg"
       media="(min-width: 768px)"
       srcset="assets/img/hero-bg-1024w.jpg"
     />

     <source
       type="image/webp"
       media="(max-width: 767px)"
       srcset="
         data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==
       "
     />

     <img
       src="data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=="
       alt=""
       aria-hidden="true"
       loading="eager"
       decoding="sync"
       width="1920"
       height="1080"
     />
   </picture>
   ```

## Sistema de Diseño y UI/UX

### Breakpoints y Sistema Responsivo (Mobile-First)

El desarrollo seguirá un enfoque Mobile-First estricto utilizando `min-width`. Los estilos base (fuera de cualquier media query) estarán optimizados para dispositivos móviles.

- **Estilos Base (Sin Media Query): Móviles (< 768px)**
  - **Responsabilidad UI/UX:** Interfaz apilada en columna (`flex-direction: column`). Menú oculto tras Off-canvas. Elementos interactivos con áreas táctiles mínimas de 44x44px. Animaciones complejas reducidas.
- **`@media (min-width: 768px)`: Tablets y Dispositivos Medios**
  - **Responsabilidad UI/UX:** Transición a estructuras de 2 columnas (ej. rejilla del Footer inicial, Masonry Grid de 2 columnas). Ajuste de tipografía a tamaños medianos. Elementos en Hero section comienzan a alinearse en filas.
- **`@media (min-width: 1024px)`: Escritorio Base y Laptops**
  - **Responsabilidad UI/UX:** Cambio arquitectónico de navegación: el menú Off-canvas desaparece y se muestra el Header Sticky completo. Bloques de arcos asumen el diseño en zig-zag horizontal (texto e imagen lado a lado). Hover states totalmente habilitados (apoyados por `@media (hover: hover)` para evitar "sticky hovers" en tablets táctiles). Masonry Grid expandido a 3-4 columnas.
- **`@media (min-width: 1440px)`: Monitores Grandes (Ultrawide / 4K)**
  - **Responsabilidad UI/UX:** Limitación estructural. Se utilizará una clase `.container-fluid` con un `max-width: 1400px` y `margin: 0 auto` en los contenedores principales para evitar que el contenido se estire infinitamente en resoluciones extremas, reduciendo la fatiga visual. Se escalará la fuente display (`--font-family-display`) a tamaños heroicos.

### Tipografía (Fuentes Locales)

El sitio utiliza un sistema tipográfico de dos familias para equilibrar la estética de impacto de la serie con las normativas de accesibilidad (WCAG) para la lectura prolongada. Para maximizar el rendimiento y evitar el bloqueo de renderizado, las fuentes se alojarán localmente en formato `.woff2`.

**Declaración de Fuentes (Añadir al inicio del CSS principal):**
Se deben descargar las familias Inter y Oswald e incluirlas mediante `@font-face` apuntando a la carpeta de assets (ej. `/assets/fonts/`). Se debe utilizar `font-display: swap;` para asegurar que el texto sea visible inmediatamente con una fuente del sistema mientras carga la fuente personalizada.

```css
/* Ejemplo de declaración para Inter Regular */
@font-face {
  font-family: "Inter";
  src: url("../assets/fonts/inter-v20-latin-regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
/* Repetir el proceso para Inter (500, 600) y Oswald (500, 700) */
```

**Variables a definir en el `:root`:**

- **Tipografías:**
  - `--font-family-display`: `'Oswald', sans-serif;`
  - `--font-family-body`: `'Inter', sans-serif;`

**Mapeo de Uso (Jerarquía y Accesibilidad):**

- **Familia Display (`--font-family-display`):**
  - **Pesos a utilizar:** Regular (500), Bold (700).
  - **Asignación:** Exclusiva para etiquetas de encabezado (`<h1>` a `<h6>`) y títulos de tarjetas (ej. nombres de personajes en la galería).
  - **Comportamiento:** Debe usarse preferentemente con `text-transform: uppercase` en botones CTA o títulos principales para maximizar el impacto visual, apoyándose en la naturaleza condensada de Oswald.

- **Familia Body (`--font-family-body`):**
  - **Pesos a utilizar:** Regular (400), Medium (500), SemiBold (600).
  - **Asignación:** Párrafos (`<p>`), enlaces de navegación (`<a>`), inputs de formularios, textareas y metadatos (fechas).
  - **Comportamiento:** Para asegurar accesibilidad, el tamaño base (`font-size`) del cuerpo no debe ser menor a `16px` en escritorio. Se debe aplicar un `line-height` de al menos `1.5` o `1.6` en bloques de texto largos (sinopsis y reseñas) para facilitar el seguimiento visual entre líneas.
