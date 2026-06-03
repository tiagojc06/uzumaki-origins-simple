/**
 * @file helpers.js
 * @description Funciones utilitarias y ayudantes compartidas para el proyecto.
 */

/**
 * Bloquea el scroll del cuerpo y añade padding para evitar el layout shift.
 */
export function blockScroll() {
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  if (scrollbarWidth > 0) {
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    const header = document.querySelector(".header");
    if (header) {
      header.style.paddingRight = `${scrollbarWidth}px`;
    }
  }
  document.body.style.overflow = "hidden";
}

/**
 * Libera el scroll del cuerpo y limpia el padding.
 */
export function unblockScroll() {
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
  const header = document.querySelector(".header");
  if (header) {
    header.style.paddingRight = "";
  }
}
