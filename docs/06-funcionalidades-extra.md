### Theme Switcher

**Implementación Técnica del Theme Switcher (Vanilla JS):**

- **Lógica de Estado (theme.js y Prevención de FOUC):**
  1. **Script Bloqueante (Inline en el `<head>`):** _Excepción arquitectónica deliberada._ Para prevenir el "Flash of Unstyled Content" (FOUC), la lógica de inicialización estricta debe ejecutarse sincrónicamente antes de que el navegador renderice el `<body>`. Queda prohibido delegar la validación inicial a un archivo JS externo o módulo, ya que su carga diferida provocará un pantallazo blanco. Se debe incluir un pequeño `<script>` inline directamente en el `<head>` que verifique si existe un valor guardado en `localStorage.getItem('theme')`.
  2. Si no existe, debe evaluar la preferencia del sistema operativo mediante `window.matchMedia('(prefers-color-scheme: dark)').matches`.
  3. Aplicar/Remover la clase `.dark-theme` a la etiqueta `<html>` (`document.documentElement.classList.toggle()`) según corresponda.
  4. **Interacción (Módulo JS Diferido):** El resto de la lógica interactiva vivirá en `theme.js` importado al final del documento. Al hacer clic en el botón, hacer un toggle de la clase `.dark-theme` en el `<html>`, actualizar el icono visualmente (SVG `moon` o `sun`), y guardar la nueva preferencia: `localStorage.setItem('theme', 'dark' | 'light')`. Esto garantiza una actualización instantánea del DOM sin recargas y un renderizado inicial sin parpadeos.

#### Header Sticky y Off-canvas

- **Catálogo de Identificadores (IDs) Requeridos (Lucide):**
  - `moon` / `sun`: Iconos para el Theme Switcher.

**Estructura y Comportamiento en Escritorio (@media (min-width: 1024px)):**

- **Comportamiento JS (Móviles - Menú Off-canvas):** ...
- **Botón Theme Switcher:** Es un icono circular que alterna el modo claro/oscuro sin recargar la página.
  - **Iconografía (Lucide Icons o SVG):**
    - Estado Claro activo: Muestra icono de Luna `(SVG de "moon")` sugiriendo el cambio a oscuro.
    - Estado Oscuro activo: Muestra icono de Sol `(SVG de "sun")` sugiriendo el cambio a claro.
- **Enrutamiento y Scroll Suave:** ...

- **Contenido del Menú Desplegable (Ordenado de arriba a abajo):**
  1. **Cabecera del Menú (Top Bar interna):**
     - Lado izquierdo: Botón Theme Switcher (icono de Sol/Luna) para alternar el modo claro/oscuro de forma rápida. Reemplazar Logo de Uzumaki Origins.
