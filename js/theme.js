/**
 * @file theme.js
 * @description Módulo para alternar entre el tema claro (pergamino) y el tema oscuro (noche shinobi).
 * Gestiona el almacenamiento en localStorage y actualiza dinámicamente los iconos del switch.
 */

/**
 * Inicializa la lógica del Theme Switcher en la página actual.
 * Modifica la clase .dark-theme en la etiqueta HTML y actualiza el icono SVG (sun / moon).
 * @returns {void}
 */
export function initTheme() {
  const themeBtn = document.getElementById("theme-switcher");
  if (!themeBtn) return;

  /**
   * Actualiza el tag <use> del icono SVG dentro del botón de tema.
   * Si está activo el modo oscuro, muestra el sol (para cambiar a claro).
   * Si está activo el modo claro, muestra la luna (para cambiar a oscuro).
   * @param {boolean} isDark - Estado actual del tema oscuro.
   */
  const updateThemeIcon = (isDark) => {
    const useTag = themeBtn.querySelector("use");
    if (useTag) {
      useTag.setAttribute(
        "href",
        `assets/icons/sprite.svg#${isDark ? "sun" : "moon"}`,
      );
    }
    themeBtn.setAttribute(
      "aria-label",
      isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro",
    );
  };

  // Sincronizar el estado inicial del icono basándose en la clase actual del <html>
  const isDarkInitial =
    document.documentElement.classList.contains("dark-theme");
  updateThemeIcon(isDarkInitial);

  // Escuchar el clic para alternar temas
  themeBtn.addEventListener("click", () => {
    const isDarkActive =
      document.documentElement.classList.toggle("dark-theme");
    localStorage.setItem("theme", isDarkActive ? "dark" : "light");
    updateThemeIcon(isDarkActive);
  });
}
