/**
 * @file helpers.js
 * @description Funciones utilitarias y ayudantes compartidas para el proyecto.
 */

/**
 * Bloquea el scroll del cuerpo y añade padding para evitar el layout shift.
 */
export function blockScroll() {
  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth;
  if (scrollbarWidth > 0) {
    document.documentElement.style.setProperty(
      "--scrollbar-width",
      `${scrollbarWidth}px`,
    );
    document.body.style.paddingRight = `${scrollbarWidth}px`;
  }
  document.body.classList.add("scroll-blocked");
  document.body.style.overflow = "hidden";
}

/**
 * Libera el scroll del cuerpo y limpia el padding.
 */
export function unblockScroll() {
  document.body.classList.remove("scroll-blocked");
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
  document.documentElement.style.setProperty("--scrollbar-width", "0px");
}
