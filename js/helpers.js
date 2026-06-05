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

/**
 * Registra gestos táctiles (Swipe horizontal) en un elemento dado.
 * @param {HTMLElement} element - El elemento donde escuchar los eventos táctiles.
 * @param {Function} onSwipeLeft - Callback ejecutado al deslizar a la izquierda (siguiente).
 * @param {Function} onSwipeRight - Callback ejecutado al deslizar a la derecha (anterior).
 * @param {number} [threshold=50] - Distancia mínima en píxeles para reconocer el swipe.
 * @returns {Function} Función para remover los listeners del DOM si es necesario.
 */
export function initSwipe(element, onSwipeLeft, onSwipeRight, threshold = 50) {
  if (!element) return () => {};

  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;

  const handleTouchStart = (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
    touchEndX = touchStartX;
    touchEndY = touchStartY;
  };

  const handleTouchMove = (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
  };

  const handleTouchEnd = () => {
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > threshold) {
      if (diffX > 0) {
        onSwipeRight(); // Swipe derecha -> anterior
      } else {
        onSwipeLeft(); // Swipe izquierda -> siguiente
      }
    }
  };

  element.addEventListener("touchstart", handleTouchStart, { passive: true });
  element.addEventListener("touchmove", handleTouchMove, { passive: true });
  element.addEventListener("touchend", handleTouchEnd, { passive: true });

  return () => {
    element.removeEventListener("touchstart", handleTouchStart);
    element.removeEventListener("touchmove", handleTouchMove);
    element.removeEventListener("touchend", handleTouchEnd);
  };
}
