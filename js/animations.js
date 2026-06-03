/**
 * @file animations.js
 * @description Módulo centralizado para animaciones de entrada controladas por scroll.
 * Utiliza un único IntersectionObserver global para optimizar el rendimiento de la CPU.
 */

/**
 * Inicializa y configura el IntersectionObserver global para animar elementos en la pantalla.
 * Selecciona elementos con clases de animación base (anim-fade-up, anim-fade-left, anim-fade-right)
 * y les asigna el estado visible cuando entran al viewport.
 * @returns {void}
 */
export function initScrollAnimations() {
  const animatedElements = document.querySelectorAll(
    ".anim-fade-up, .anim-fade-left, .anim-fade-right",
  );

  if (animatedElements.length === 0) return;

  // Opciones del observer: Umbral de entrada del 10% para disparar animaciones tempranas
  const observerOptions = {
    root: null, // Viewport del navegador
    rootMargin: "0px 0px -50px 0px", // Activar un poco antes de que llegue al borde
    threshold: 0.1,
  };

  /**
   * Callback ejecutado cuando los elementos observados cruzan el umbral del viewport.
   * @param {IntersectionObserverEntry[]} entries - Entradas observadas.
   * @param {IntersectionObserver} observer - Instancia del observer para desvincular.
   */
  const handleIntersection = (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Añadir clase de estado de visibilidad
        entry.target.classList.add("is-visible");

        // Dejar de observar el elemento una vez completada la animación de entrada para ahorrar recursos
        observer.unobserve(entry.target);
      }
    });
  };

  const animationsObserver = new IntersectionObserver(
    handleIntersection,
    observerOptions,
  );

  // Observar cada elemento elegible
  animatedElements.forEach((el) => {
    animationsObserver.observe(el);
  });
}
