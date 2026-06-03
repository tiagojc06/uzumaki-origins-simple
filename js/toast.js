/**
 * @file toast.js
 * @description Módulo global de notificaciones tipo pergamino ninja (Toast UI).
 * Proporciona un sistema accesible (ARIA) para notificar al usuario y soporta notificaciones cross-page.
 */

class ToastManager {
  constructor() {
    this.container = null;
    this.initContainer();
    this.checkPendingToasts();
  }

  /**
   * Inicializa el contenedor general de notificaciones en el DOM.
   * Si no existe, lo crea y lo añade al <body>.
   */
  initContainer() {
    this.container = document.querySelector('.toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  }

  /**
   * Muestra una notificación emergente.
   * @param {'success'|'error'|'info'} type - El tipo de notificación (Verde ninjutsu, Rojo Kyuubi, Azul Chakra).
   * @param {string} title - El título de la notificación.
   * @param {string} message - El mensaje descriptivo de la notificación.
   */
  show(type, title, message) {
    // Si el contenedor no está listo por alguna razón, inicializarlo
    if (!this.container) {
      this.initContainer();
    }

    const toastElement = document.createElement('div');
    toastElement.className = `toast toast--${type}`;
    toastElement.setAttribute('role', 'status');
    toastElement.setAttribute('aria-live', 'polite');

    toastElement.innerHTML = `
      <div class="toast__icon">
        <svg class="icon-svg" aria-hidden="true">
          <use href="assets/icons/sprite.svg#file-text"></use>
        </svg>
      </div>
      <div class="toast__message">
        <strong class="toast__title">${title}</strong>
        <p class="toast__text">${message}</p>
      </div>
      <button class="toast__close" aria-label="Cerrar notificación">
        <svg class="icon-svg" aria-hidden="true">
          <use href="assets/icons/sprite.svg#x"></use>
        </svg>
      </button>
    `;

    // Añadir al DOM
    this.container.appendChild(toastElement);

    // Forzar reflow para activar la transición de entrada CSS
    toastElement.offsetHeight;
    toastElement.classList.add('is-visible');

    // Lógica para cerrar manualmente
    const closeBtn = toastElement.querySelector('.toast__close');
    closeBtn.addEventListener('click', () => {
      this.dismiss(toastElement);
    });

    // Auto-destrucción tras 4 segundos
    const autoDismissTimeout = setTimeout(() => {
      this.dismiss(toastElement);
    }, 4000);

    // Guardar el timer de autodestrucción en el elemento para cancelarlo si se remueve manualmente
    toastElement.dataset.timeoutId = autoDismissTimeout;
  }

  /**
   * Descarta y elimina físicamente una notificación del DOM con una transición suave.
   * @param {HTMLElement} toastElement - Elemento HTML del toast a remover.
   */
  dismiss(toastElement) {
    if (toastElement.dataset.timeoutId) {
      clearTimeout(Number(toastElement.dataset.timeoutId));
    }

    toastElement.classList.remove('is-visible');
    
    // Esperar a que termine la animación CSS (0.3s) antes de remover el nodo
    toastElement.addEventListener('transitionend', () => {
      toastElement.remove();
    });
  }

  /**
   * Registra una notificación en sessionStorage para que sea mostrada tras una redirección.
   * @param {'success'|'error'|'info'} type - Tipo de notificación.
   * @param {string} title - Título.
   * @param {string} message - Mensaje descriptivo.
   */
  queue(type, title, message) {
    const pending = { type, title, message };
    sessionStorage.setItem('pendingToast', JSON.stringify(pending));
  }

  /**
   * Revisa si hay notificaciones pendientes en sessionStorage tras cargar la página
   * y las dispara en caso afirmativo.
   */
  checkPendingToasts() {
    document.addEventListener('DOMContentLoaded', () => {
      const pendingData = sessionStorage.getItem('pendingToast');
      if (pendingData) {
        try {
          const { type, title, message } = JSON.parse(pendingData);
          // Retraso de un instante para asegurar el correcto renderizado del DOM inicial
          setTimeout(() => {
            this.show(type, title, message);
          }, 300);
        } catch (e) {
          console.error("Error al procesar el toast pendiente", e);
        } finally {
          sessionStorage.removeItem('pendingToast');
        }
      }
    });
  }
}

// Exportar instancia única para todo el proyecto (Singleton)
export const toast = new ToastManager();
export default toast;
