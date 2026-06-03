### Inicio (`index.html`)

#### Hero Section

La sección principal adoptará un diseño inspirado en fichas técnicas modernas (Steam e IMDb), segregando el contenido multimedia de la densidad de datos mediante CSS Grid (escritorio) y Flexbox (móvil).

**Estructura y Jerarquía Visual:**

- **Cabecera de Título (Top, 100% width):**
  - `<h1>` con el nombre de la serie: Naruto.
  - Subtítulo de metadatos base: Se implementará una doble denominación para honrar la naturaleza híbrida del sitio (Anime y Manga). El texto exacto a inyectar será: "Anime: 2002-2007 • 220 Episodios | Manga: 1999-2004 • 238 Capítulos".
- **Contenedor Principal (Grid de 2 Columnas en Escritorio >= 1024px, Columna apilada en Móviles):**
  - **Columna Izquierda (Media & Tráiler):**
    - **Portada de la serie:** Imagen principal estática (`loading="eager"`). **Archivo asignado:** `portada-[width]w.[formato]` (Formatos: avif/webp/jpg. Tamaños: 400w, 800w, 1200w. Ratio: 2:3).
    - **Tráiler (Patrón Facade):** Una imagen miniatura del tráiler con un icono superpuesto (`SVG de "play"` consumido desde el Sprite). Su propósito es simular un reproductor embebido (estilo IMDb) sin penalizar el rendimiento inicial. **Archivo asignado:** `trailer-backdrop-[width]w.[formato]` (Formatos: avif/webp/jpg. Tamaños: 800w, 1200w. Ratio: 16:9).
  - **Columna Derecha (Interactividad, Contexto y Datos):**
    - **Contenedor UI (Steam-Style Panel):** Tomando inspiración arquitectónica de la interfaz de Steam, todo el contenido interno de esta columna debe estar encapsulado en un bloque contenedor con un fuerte efecto _Glassmorphism_ (`background: var(--color-bg-glass-heavy); backdrop-filter: var(--blur-lg); border-radius: 12px; padding: 2rem;`). Esto resuelve nativamente los problemas de contraste del texto contra la imagen de fondo de la Hero Section, manteniendo la espacialidad sin recurrir a filtros oscuros destructivos sobre la totalidad de la pantalla.
    - **Etiquetas de Género (Tags):** Una lista semántica (`<ul class="tags-list">` con `display: flex; flex-wrap: wrap; gap: 0.5rem`) estilizada como cápsulas/pills: Anime, Shōnen, Acción, Artes marciales, Aventura, Comedia, Fantasía.
    - **Sinopsis:** Texto explicativo en formato `<p>`.
    - **Ficha Técnica (`<dl>` Grid):** Cuadrícula de metadatos en 2 columnas (Clave-Valor) para lectura rápida:
      - Autor: Masashi Kishimoto
      - Director: Hayato Date
      - Estudio de Animación: Pierrot
      - Cadena televisiva: TV Tokyo
      - Banda Sonora: Toshio Masuda
      - Editorial/Revista: Shūeisha / Weekly Shōnen Jump

**Lógica del Tráiler (Componente Modal Nativo):**

- **Implementación HTML (Facade):** Utilizar la etiqueta `<dialog>` para encapsular el reproductor de video. El HTML base instanciará un `iframe` estandarizado, pero **sin** el atributo `src` precargado para evitar el bloqueo del renderizado inicial y el consumo de red en segundo plano: `<iframe width="100%" height="100%" src="" title="Tráiler de Naruto" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`. (Nota técnica: El permiso nativo `allow="autoplay"` en la etiqueta HTML es obligatorio para que el navegador confíe en la acción posterior).
- **Estilos y Overlay:** Aprovechar el pseudo-elemento `dialog::backdrop` aplicando `background: var(--overlay-heavy); backdrop-filter: var(--blur-sm);` para oscurecer la interfaz sin requerir z-indexes complejos.
- **Comportamiento JS (Prevención de Doble Clic y Carga Diferida):** Por normativa estricta de UX, el video NO debe reproducirse al cargar la página. Sin embargo, como estamos utilizando el **Patrón Facade**, la interacción inicial del usuario sobre la imagen miniatura ya actúa como el "clic de confirmación" para reproducir contenido. Si no incluimos la variable de auto-reproducción, el usuario sufriría de una mala experiencia (tener que hacer clic en la imagen, esperar el modal, y volver a hacer clic en el botón nativo de YouTube). Por ende, al hacer clic en el Facade, el script JS inyectará la siguiente cadena exacta en el atributo `src`: `https://www.youtube.com/embed/GcgDuB6ShyY?autoplay=1&rel=0&modestbranding=1`.
- _Justificación de Query Params:_ `autoplay=1` absorbe la intención de reproducción ya ejecutada por el usuario en la UI; `rel=0` bloquea sugerencias aleatorias al finalizar el video (restringiéndolas al canal oficial), y `modestbranding=1` elimina el logo invasivo de YouTube de la barra de control inferior, manteniendo un ecosistema visual más limpio. Inmediatamente después de inyectar la URL, el script ejecutará `dialog.showModal()`. Debe incluir un botón de cierre superior ('X') y también debe poder cerrarse mediante tecla ESC o haciendo clic en el backdrop.
- **Limpieza de Audio (Crucial):** Al cerrar el modal, el script debe detener obligatoriamente la reproducción para evitar que el audio siga sonando invisible en segundo plano. Esto se logra limpiando el DOM con `iframe.src = ''` para cortar instantáneamente la transmisión de datos y el audio en lugar de utilizar comandos complejos de postMessage.

**Comportamiento Responsivo del Fondo (Arquitectura de la Atención):**

- **Estilos Base Móviles (Por defecto, < 768px):** Está estrictamente prohibido cargar o mostrar la imagen fotográfica de fondo. El contenedor del Hero tendrá como fondo un gradiente radial sutil o un color sólido profundo (`--color-bg-base`) para evitar distracciones, asegurar legibilidad del texto y optimizar drásticamente la carga inicial.
- **En Tablets y Escritorio (@media (min-width: 768px)):** El Hero tendrá una imagen estática de alta calidad que represente la esencia de la serie. **Archivo asignado:** `hero-bg-[width]w.[formato]` (Formatos: avif/webp/jpg. Tamaños: 1024w, 1920w. Ratio: 16:9). Debe servirse usando la etiqueta `<picture>` (Art Direction), y aplicarse un `overlay` oscuro (ej. `background-color: var(--overlay-light)`) mediante CSS para garantizar que el texto (`<h1>`, sinopsis) y la Portada mantengan un contraste accesible.

---

#### Sección de Arcos

- Dedicar un bloque a cada arco argumental, cada bloque de arco se divide en dos columnas flexbox, la primera contiene el titulo del arco y debajo un texto con una breve sinopsis del mismo, y la segunda una imagen de un momento icónico o panel del manga correspondiente a ese arco, conservando su fondo original. La imagen funcionará visualmente como una viñeta, tarjeta o ventana premium dentro de la estructura de la página.
- **Orden Cronológico y Recursos Asignados (Tamaños: 400w, 800w, 1200w | Formatos: avif/webp/jpg | Ratio: 4:3):**
  1. **Inicios** (`index.html#arco-inicios`). Imagen: `arco1-naruto-hamaca-[width]w.[formato]`.
  2. **País de las Olas** (`index.html#arco-olas`). Imagen: `arco2-zabuza-haku-[width]w.[formato]`.
  3. **Exámenes Chūnin** (`index.html#arco-chunin`). Imagen: `arco3-rock-lee-pesos-[width]w.[formato]`.
  4. **Destrucción de Konoha** (`index.html#arco-destruccion`). Imagen: `arco4-hiruzen-vs-orochimachu-[width]w.[formato]`.
  5. **Búsqueda de Tsunade** (`index.html#arco-busqueda-tsunade`). Imagen: `arco5-itachi-uchiha-[width]w.[formato]`.
  6. **Misión de Recuperación de Sasuke** (`index.html#arco-recuperacion-sasuke`). Imagen: `arco6-equipo-de-recuperacion-de-sasuke-[width]w.[formato]`.
  7. **Partida** (`index.html#arco-partida`). Imagen: `arco7-naruto-partida-[width]w.[formato]`.
- Para el 1er arco, la columna del texto debe estar a la izquierda y la columna de la imagen a la derecha, para el 2do arco, la columna de la imagen a la izquierda y la columna del texto a la derecha, y así ir variando su posición sucesivamente.
- **Comportamiento Responsivo (Mobile-First):**
  - Por defecto, el diseño base usará `flex-direction: column`.
  - Usando la propiedad `order` de CSS, se forzará a que **siempre** la columna de texto (Título + Sinopsis) quede arriba (`order: 1`) y la columna de la imagen quede debajo (`order: 2`) para evitar la fatiga visual.
  - La imagen inferior debe centrarse para actuar como un ancla visual que cierre la descripción del arco.
  - Solo al superar el breakpoint `@media (min-width: 1024px)`, los contenedores asumirán el diseño en zig-zag horizontal.
- Al hacer hover sobre la imagen iconica de un arco aplicar efecto de transcisión para agrandarla gradualmente un poquito y achicarla gradualmente al dejar de hacer hover.
- **Efecto Visual "Viñeta de Galería" (CSS Box Model):**
  - Todas las imágenes de los arcos deben adoptar una estética de panel enmarcado o tarjeta.
  - **Implementación:**
    - Aplicar obligatoriamente la regla `aspect-ratio: 4 / 3` junto con `object-fit: cover;` en el CSS de la imagen para asegurar que se mantenga la proporción exacta sin distorsionar el panel original del manga.
    - Para suavizar la estructura e integrarla al diseño moderno, aplicar `border-radius: 12px` (o 16px).
    - En lugar de `filter`, utilizar la propiedad `box-shadow` nativa para generar profundidad de campo (ej. `box-shadow: var(--shadow-card)`). Opcionalmente, añadir un borde extremadamente sutil (`border: 1px solid var(--color-border-glass)`) para contener el marco visual de la imagen.
    - El efecto hover de agrandamiento previamente mencionado debe ejecutarse transicionando la propiedad `transform` (`translateY(-5px)` o un `scale` ligero) y aumentando el `box-shadow` (ej. `box-shadow: var(--shadow-hover)`) para dar la sensación de que la tarjeta se eleva al interactuar con ella.
- **Easter Egg (Kage Bunshin no Jutsu):**
  - Se debe incluir un pequeño guiño interactivo en la imagen correspondiente al primer arco (Inicios / Naruto en la hamaca).
  - Lógica: Si el usuario hace clic/toque rápido 3 veces seguidas (triple-click) sobre la imagen principal de ese arco, se dispara una pequeña animación CSS.
  - Efecto visual: La imagen original "tiembla" ligeramente (animación `shake`) y se generan 2 o 3 clones (duplicados de la imagen con opacidad al 50%) que aparecen a los costados de la imagen original y se desvanecen lentamente tras 2 segundos.

---

#### Sección de Personajes (Carrusel Interactivo Expandible)

**Estructura Principal (Slider de Personajes):**

- **Diseño Base:** Un carrusel horizontal estándar. Cada diapositiva mostrará la imagen de un personaje destacado.
- **Orden de Renderizado y Archivos:** El flujo debe respetar la jerarquía de la trama (Protagonistas > Mentores > Aliados > Antagonistas). Todos los recursos tienen tamaños de 400w y 800w, en formatos avif/webp/jpg y ratio vertical 3:4 (400:533).
  1. Naruto Uzumaki (`personaje-naruto-[width]w.[formato]`)
  2. Sasuke Uchiha (`personaje-sasuke-[width]w.[formato]`)
  3. Sakura Haruno (`personaje-sakura-[width]w.[formato]`)
  4. Kakashi Hatake (`personaje-kakashi-[width]w.[formato]`)
  5. Jiraiya (`personaje-jiraiya-[width]w.[formato]`)
  6. Tsunade (`personaje-tsunade-[width]w.[formato]`)
  7. Shikamaru Nara (`personaje-shikamaru-[width]w.[formato]`)
  8. Neji Hyūga (`personaje-neji-[width]w.[formato]`)
  9. Rock Lee (`personaje-rock-lee-[width]w.[formato]`)
  10. Gaara (`personaje-gaara-[width]w.[formato]`)
  11. Itachi Uchiha (`personaje-itachi-[width]w.[formato]`)
  12. Orochimaru (`personaje-orochimaru-[width]w.[formato]`)
- **Navegación:** Controles mediante flechas laterales ("Anterior/Siguiente") que implementen los iconos del Sprite (`#chevron-left` y `#chevron-right`), complementado estrictamente con soporte nativo de CSS Scroll Snap (`scroll-snap-type: x mandatory` y `overflow-x: auto`) para la navegación por gestos táctiles (_swipe_) en dispositivos móviles, erradicando el cálculo manual de coordenadas con JavaScript para garantizar 60 FPS en el desplazamiento.

**Interacción (Expansión y Detalles):**

- **Activación:** Al hacer clic/tocar la imagen de un personaje, esta se expandirá (`transform: scale()`) y se centrará en la pantalla suavemente mediante transiciones CSS.
- **Controles Ampliados:** Las flechas de navegación aumentarán de tamaño durante la vista expandida para facilitar la interacción.
- **Panel de Información (Reutilización UI):** Simultáneamente a la expansión, aparecerá en la parte inferior un bloque que contendrá el nombre y una breve descripción del personaje. Al cerrar la vista ampliada, este bloque desaparecerá.
  - **Clase CSS Compartida:** Este elemento debe utilizar estrictamente la clase utilitaria global `.glass-caption` (o similar) que define el efecto _Glassmorphism_ unificado del sitio (`background: var(--color-bg-glass-light); backdrop-filter: var(--blur-md)); color: var(--color-text-primary); border-radius: 8px;`).

---

#### Sección de Preguntas Frecuentes (Acordeón)

Dado que la navegación superior se mantendrá plana y directa para maximizar el descubrimiento de las secciones, se implementará un componente desplegable (Acordeón) en la página de Inicio para resolver consultas densas sin saturar la pantalla.

- **Diseño Base:** Lista vertical de preguntas ("¿Qué es el Chakra?", "¿Cuál es la diferencia entre un Genin y un Jonin?", "¿Qué son los Exámenes Chunin?").
- **Comportamiento (HTML Semántico):**
  - Implementación nativa y accesible mediante las etiquetas `<details>` (contenedor global) y `<summary>` (título cliqueable/pregunta).
  - Al cliquear el `<summary>`, el contenido interno (la respuesta) se revela.
  - Para asegurar una experiencia visual premium, usar CSS para ocultar la flecha por defecto (`::-webkit-details-marker { display: none; }`) y añadir el icono referenciado desde el Sprite (`<svg class="icon-svg" aria-hidden="true"><use href="assets/icons/sprite.svg#chevron-down"></use></svg>`). Este icono debe rotar fluidamente mediante transiciones CSS (`transform: rotate(180deg)`) cuando el atributo `[open]` esté presente en el `<details>`.
