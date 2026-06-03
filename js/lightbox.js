/**
 * @file lightbox.js
 * @description Módulo reutilizable para visualización de imágenes ampliadas (Lightbox).
 * Soporta navegación por grupo (Masonry), gestos táctiles (Swipe), leyendas y accesibilidad (A11y).
 */

class Lightbox {
  constructor() {
    this.activeGroup = [];
    this.currentIndex = -1;
    this.element = null;
    this.imgElement = null;
    this.captionElement = null;

    // Coordenadas para gestos táctiles
    this.touchStartX = 0;
    this.touchEndX = 0;

    this.createDomStructure();
    this.bindEvents();
  }

  /**
   * Crea dinámicamente la estructura del Lightbox si no existe en el DOM.
   */
  createDomStructure() {
    this.element = document.getElementById("lightbox-component");
    if (!this.element) {
      this.element = document.createElement("div");
      this.element.id = "lightbox-component";
      this.element.className = "lightbox";
      this.element.setAttribute("role", "dialog");
      this.element.setAttribute("aria-modal", "true");
      this.element.setAttribute("aria-label", "Visualizador de imágenes");

      this.element.innerHTML = `
        <button class="lightbox__close" aria-label="Cerrar visualizador">
          <svg class="icon-svg" aria-hidden="true">
            <use href="assets/icons/sprite.svg#x"></use>
          </svg>
        </button>
        <button class="lightbox__nav lightbox__nav--prev" aria-label="Imagen anterior">
          <svg class="icon-svg" aria-hidden="true">
            <use href="assets/icons/sprite.svg#chevron-left"></use>
          </svg>
        </button>
        <div class="lightbox__container">
          <img class="lightbox__img" src="" alt="" />
          <div class="lightbox__caption">
            <div class="lightbox__caption-content glass-caption"></div>
          </div>
        </div>
        <button class="lightbox__nav lightbox__nav--next" aria-label="Imagen siguiente">
          <svg class="icon-svg" aria-hidden="true">
            <use href="assets/icons/sprite.svg#chevron-right"></use>
          </svg>
        </button>
      `;

      document.body.appendChild(this.element);
    }

    this.imgElement = this.element.querySelector(".lightbox__img");
    this.captionElement = this.element.querySelector(
      ".lightbox__caption-content",
    );
  }

  /**
   * Vincula los controladores de eventos para navegación, gestos y cierre.
   */
  bindEvents() {
    // Cierre
    const closeBtn = this.element.querySelector(".lightbox__close");
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.close();
    });

    this.element.addEventListener("click", (e) => {
      // Cerrar si se hace clic fuera del contenedor de la imagen o de los botones
      if (e.target === this.element) {
        this.close();
      }
    });

    // Detener propagación en el contenedor de la imagen para evitar cierres accidentales
    const container = this.element.querySelector(".lightbox__container");
    if (container) {
      container.addEventListener("click", (e) => {
        e.stopPropagation();
      });
    }

    // Navegación
    const prevBtn = this.element.querySelector(".lightbox__nav--prev");
    const nextBtn = this.element.querySelector(".lightbox__nav--next");

    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.showPrev();
    });

    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.showNext();
    });

    // Teclado
    document.addEventListener("keydown", (e) => {
      if (!this.element.classList.contains("is-open")) return;

      if (e.key === "Escape") this.close();
      if (e.key === "ArrowLeft") this.showPrev();
      if (e.key === "ArrowRight") this.showNext();
    });

    // Gestos táctiles (Swipe)
    this.element.addEventListener(
      "touchstart",
      (e) => {
        this.touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true },
    );

    this.element.addEventListener(
      "touchend",
      (e) => {
        this.touchEndX = e.changedTouches[0].screenX;
        this.handleSwipe();
      },
      { passive: true },
    );
  }

  /**
   * Detecta y procesa deslizamientos laterales en dispositivos móviles.
   */
  handleSwipe() {
    const threshold = 50; // Umbral de píxeles para reconocer el swipe
    const diff = this.touchEndX - this.touchStartX;

    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        // Deslizamiento a la derecha -> Imagen anterior
        this.showPrev();
      } else {
        // Deslizamiento a la izquierda -> Imagen siguiente
        this.showNext();
      }
    }
  }

  /**
   * Abre el lightbox con una imagen específica y define el grupo de imágenes navegables.
   * @param {HTMLElement[]} groupElements - Listado de elementos que pertenecen al mismo bloque Masonry.
   * @param {number} startIndex - Índice de la imagen inicialmente seleccionada dentro del grupo.
   */
  open(groupElements, startIndex) {
    this.activeGroup = groupElements;
    this.currentIndex = startIndex;
    this.element.classList.add("is-open");

    // Bloquear scroll con compensación de layout shift
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      const header = document.querySelector(".header");
      if (header) {
        header.style.paddingRight = `${scrollbarWidth}px`;
      }
    }
    document.body.style.overflow = "hidden";

    this.updateImageContent();
  }

  /**
   * Cierra el visualizador del lightbox.
   */
  close() {
    this.element.classList.remove("is-open");

    // Restaurar scroll y limpiar compensación de layout shift
    setTimeout(() => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      const header = document.querySelector(".header");
      if (header) {
        header.style.paddingRight = "";
      }

      if (this.imgElement) {
        this.imgElement.src = "";
        this.imgElement.srcset = "";
        this.imgElement.alt = "";
      }
      if (this.captionElement) {
        this.captionElement.textContent = "";
      }
    }, 300);
  }

  /**
   * Navega a la imagen anterior del grupo activo.
   */
  showPrev() {
    if (this.activeGroup.length <= 1) return;
    this.currentIndex =
      (this.currentIndex - 1 + this.activeGroup.length) %
      this.activeGroup.length;
    this.updateImageContent();
  }

  /**
   * Navega a la imagen siguiente del grupo activo.
   */
  showNext() {
    if (this.activeGroup.length <= 1) return;
    this.currentIndex = (this.currentIndex + 1) % this.activeGroup.length;
    this.updateImageContent();
  }

  /**
   * Actualiza el contenido (src, srcset y pie de foto) del visor basándose en el elemento actual.
   */
  updateImageContent() {
    const currentTrigger = this.activeGroup[this.currentIndex];
    if (!currentTrigger) return;

    // Buscar la imagen real dentro del disparador
    const imgInside =
      currentTrigger.tagName === "IMG"
        ? currentTrigger
        : currentTrigger.querySelector("img");
    const src = imgInside
      ? currentTrigger.dataset.largeSrc || imgInside.src
      : "";
    const srcset = imgInside
      ? currentTrigger.dataset.largeSrcset || imgInside.srcset
      : "";
    const alt = imgInside ? imgInside.alt : "";
    const caption = currentTrigger.dataset.caption || alt;

    this.imgElement.classList.remove("is-visible");

    // Inyectar datos
    this.imgElement.src = src;
    if (srcset) {
      this.imgElement.srcset = srcset;
    } else {
      this.imgElement.removeAttribute("srcset");
    }
    this.imgElement.alt = alt;
    this.captionElement.textContent = caption;

    // Animación suave de entrada al cargar la imagen
    this.imgElement.onload = () => {
      this.imgElement.classList.add("is-visible");
    };
  }
}

// Crear instancia única (Singleton)
const instance = new Lightbox();

/**
 * Registra y activa elementos de imagen para que respondan al Lightbox en grupo.
 * @param {string} triggerSelector - Selector CSS para identificar las tarjetas de galería (ej. '.masonry-item').
 * @param {string} groupAttribute - Atributo para segmentar por grupos independientes (opcional).
 */
export function registerLightboxGroup(triggerSelector, groupAttribute = null) {
  const elements = Array.from(document.querySelectorAll(triggerSelector));

  elements.forEach((trigger, idx) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();

      let filteredGroup = elements;
      let targetIndex = idx;

      // Si se especifica un atributo de grupo, filtrar solo los elementos que coincidan
      if (groupAttribute) {
        const groupVal = trigger.getAttribute(groupAttribute);
        filteredGroup = elements.filter(
          (el) => el.getAttribute(groupAttribute) === groupVal,
        );
        targetIndex = filteredGroup.indexOf(trigger);
      }

      instance.open(filteredGroup, targetIndex);
    });
  });
}
