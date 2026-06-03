/**
 * @file main.js
 * @description Script maestro del proyecto Naruto Uzumaki Origins.
 * Coordina la inicialización de módulos y maneja interacciones como el menú responsive,
 * carrusel de personajes, modal del tráiler y el Easter Egg.
 */

import { initTheme } from "./theme.js";
import { initScrollAnimations } from "./animations.js";
import { registerLightboxGroup } from "./lightbox.js";
import { initContactoForm } from "./contacto.js";

document.addEventListener("DOMContentLoaded", () => {
  // 1. Inicializar Módulos Globales
  initTheme();
  initScrollAnimations();

  // 2. Menú Off-canvas y Acordeón en Móviles y FAQ
  initMobileMenu();
  initFaqAccordion();

  // 3. Compensación de Scroll para el Header Sticky (Cross-page routing)
  handleScrollAnchors();

  // 4. Inicializar Lógicas Específicas de Páginas

  // Elementos de la Página de Inicio (index.html)
  if (document.getElementById("char-slider")) {
    initCharacterSlider();
  }
  if (document.getElementById("trailer-dialog")) {
    initTrailerVideo();
  }
  if (document.getElementById("arco-inicios")) {
    initKageBunshinEasterEgg();
  }

  // Elementos de la Página de Galería (galeria.html)
  if (document.querySelector(".masonry-grid")) {
    // Registrar el grupo de lightbox para las imágenes Masonry
    registerLightboxGroup(".masonry-item");
  }

  // Elementos de la Página de Contacto (contacto.html)
  if (document.getElementById("shinobi-mission-form")) {
    initContactoForm();
  }
});

/**
 * Controla la apertura, cierre y navegación del menú lateral móvil (Off-canvas)
 * e implementa comportamiento tipo Acordeón para el dropdown anidado.
 */
function initMobileMenu() {
  const openBtn = document.getElementById("menu-open");
  const closeBtn = document.getElementById("menu-close");
  const offcanvas = document.getElementById("offcanvas");
  const overlay = document.getElementById("offcanvas-overlay");

  if (!openBtn || !closeBtn || !offcanvas || !overlay) return;

  const openMenu = () => {
    offcanvas.classList.add("is-open");
    overlay.classList.add("is-visible");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    offcanvas.classList.remove("is-open");
    overlay.classList.remove("is-visible");
    document.body.style.overflow = "";
  };

  openBtn.addEventListener("click", openMenu);
  closeBtn.addEventListener("click", closeMenu);
  overlay.addEventListener("click", closeMenu);

  // Cerrar menú al hacer clic en enlaces normales de navegación
  const navLinks = offcanvas.querySelectorAll(
    ".offcanvas__link:not(.offcanvas__dropdown-toggle-trigger)",
  );
  const dropdownLinks = offcanvas.querySelectorAll(".offcanvas__dropdown-link");

  [...navLinks, ...dropdownLinks].forEach((link) => {
    link.addEventListener("click", () => {
      // Retrasar el cierre un instante para permitir suavidad en la interacción
      setTimeout(closeMenu, 150);
    });
  });

  // Comportamiento del Acordeón "Arcos" en el Off-canvas con animación fluida (Web Animations API)
  const dropdownToggle = offcanvas.querySelector(".offcanvas__dropdown-toggle");
  const dropdownMenu = offcanvas.querySelector(".offcanvas__dropdown-menu");
  const dropdownList = offcanvas.querySelector(".offcanvas__dropdown-list");

  if (dropdownToggle && dropdownMenu && dropdownList) {
    let animation = null;
    let isClosing = false;
    let isExpanding = false;

    dropdownToggle.addEventListener("click", (e) => {
      e.preventDefault();
      dropdownMenu.style.overflow = "hidden";

      const isClosed = !dropdownMenu.classList.contains("is-open");

      if (isClosing || isClosed) {
        // Abrir dropdown
        isExpanding = true;
        isClosing = false;

        const startHeight = isClosing
          ? `${dropdownMenu.offsetHeight}px`
          : "0px";
        const endHeight = `${dropdownList.offsetHeight}px`;

        dropdownMenu.classList.add("is-open");
        dropdownToggle.classList.add("is-open");
        dropdownToggle.setAttribute("aria-expanded", "true");

        if (animation) animation.cancel();

        animation = dropdownMenu.animate(
          {
            height: [startHeight, endHeight],
          },
          {
            duration: 300,
            easing: "ease-out",
          },
        );

        animation.onfinish = () => {
          dropdownMenu.style.height = "";
          dropdownMenu.style.overflow = "";
          isExpanding = false;
        };
        animation.oncancel = () => (isExpanding = false);
      } else {
        // Cerrar dropdown
        isClosing = true;
        isExpanding = false;
        dropdownToggle.classList.remove("is-open");
        dropdownToggle.setAttribute("aria-expanded", "false");

        const startHeight = `${dropdownMenu.offsetHeight}px`;
        const endHeight = "0px";

        if (animation) animation.cancel();

        animation = dropdownMenu.animate(
          {
            height: [startHeight, endHeight],
          },
          {
            duration: 300,
            easing: "ease-out",
          },
        );

        animation.onfinish = () => {
          dropdownMenu.classList.remove("is-open");
          dropdownMenu.style.height = "";
          dropdownMenu.style.overflow = "";
          isClosing = false;
        };
        animation.oncancel = () => (isClosing = false);
      }
    });
  }
}

/**
 * Inicializa la animación suave de los acordeones FAQ (<details> / <summary>).
 * Previene el salto repentino nativo usando la Web Animations API.
 */
function initFaqAccordion() {
  const accordionItems = document.querySelectorAll(".accordion__item");

  accordionItems.forEach((item) => {
    const summary = item.querySelector(".accordion__summary");
    const content = item.querySelector(".accordion__content");

    if (!summary || !content) return;

    let animation = null;
    let isClosing = false;
    let isExpanding = false;

    summary.addEventListener("click", (e) => {
      e.preventDefault();
      item.style.overflow = "hidden";

      if (isClosing || !item.open) {
        open();
      } else if (isExpanding || item.open) {
        shrink();
      }
    });

    function shrink() {
      isClosing = true;
      item.classList.remove("is-open");

      const startHeight = `${item.offsetHeight}px`;
      const endHeight = `${summary.offsetHeight}px`;

      if (animation) {
        animation.cancel();
      }

      animation = item.animate(
        {
          height: [startHeight, endHeight],
        },
        {
          duration: 300,
          easing: "ease-out",
        },
      );

      animation.onfinish = () => onAnimationFinish(false);
      animation.oncancel = () => (isClosing = false);
    }

    function open() {
      item.style.height = `${item.offsetHeight}px`;
      item.open = true;
      item.classList.add("is-open");

      window.requestAnimationFrame(() => expand());
    }

    function expand() {
      isExpanding = true;

      const startHeight = `${item.offsetHeight}px`;
      const endHeight = `${summary.offsetHeight + content.offsetHeight}px`;

      if (animation) {
        animation.cancel();
      }

      animation = item.animate(
        {
          height: [startHeight, endHeight],
        },
        {
          duration: 300,
          easing: "ease-out",
        },
      );

      animation.onfinish = () => onAnimationFinish(true);
      animation.oncancel = () => (isExpanding = false);
    }

    function onAnimationFinish(openState) {
      item.open = openState;
      animation = null;
      isClosing = false;
      isExpanding = false;
      item.style.height = "";
      item.style.overflow = "";
    }
  });
}

/**
 * Maneja el desplazamiento suave ajustado (compensando el Header Sticky)
 * tanto para anclas internas de la misma página como para redireccionamientos externos.
 */
function handleScrollAnchors() {
  const HEADER_HEIGHT = 80;
  const GAP = 24; // 1.5rem margin

  /**
   * Ejecuta el scroll suave considerando el offset del header.
   * @param {HTMLElement} target - Elemento destino del scroll.
   */
  const scrollToTargetWithOffset = (target) => {
    const targetPosition =
      target.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = targetPosition - (HEADER_HEIGHT + GAP);

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  };

  // Interceptar clics en enlaces de la misma página
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href === "#") return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        scrollToTargetWithOffset(target);
      }
    });
  });

  // Interceptar anclas provenientes de otras páginas cruzadas
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      // Retraso para que el navegador complete el renderizado antes de calcular posiciones
      window.addEventListener("load", () => {
        setTimeout(() => {
          scrollToTargetWithOffset(target);
        }, 150);
      });
    }
  }
}

/**
 * Controla el Carrusel de Personajes en la página de inicio (index.html).
 * Maneja el desplazamiento por botones y la expansión individual en un modal de zoom.
 */
function initCharacterSlider() {
  const slider = document.getElementById("char-slider");
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");

  if (!slider) return;

  // 1. Navegación por flechas laterales
  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => {
      // Mover el slider aproximadamente una tarjeta y media hacia la izquierda
      slider.scrollBy({ left: -300, behavior: "smooth" });
    });

    nextBtn.addEventListener("click", () => {
      // Mover el slider aproximadamente una tarjeta y media hacia la derecha
      slider.scrollBy({ left: 300, behavior: "smooth" });
    });
  }

  // 2. Expansión de detalles en overlay (Efecto zoom en pantalla completa)
  const overlay = document.getElementById("char-expanded-overlay");
  const closeBtn = document.getElementById("char-expanded-close");
  const detailImg = overlay.querySelector(".char-detail__img");
  const detailName = overlay.querySelector(".char-detail__name");
  const detailDesc = overlay.querySelector(".char-detail__desc");

  if (!overlay || !closeBtn || !detailImg || !detailName || !detailDesc) return;

  const charCards = slider.querySelectorAll(".char-card");

  charCards.forEach((card) => {
    card.addEventListener("click", () => {
      const name = card.dataset.name;
      const desc = card.dataset.desc;
      // Obtener el srcset e imagen principal de la tarjeta
      const img = card.querySelector(".char-card__img");

      detailImg.src = img.src;
      if (img.srcset) {
        detailImg.srcset = img.srcset;
      } else {
        detailImg.removeAttribute("srcset");
      }
      detailImg.alt = img.alt;

      detailName.textContent = name;
      detailDesc.textContent = desc;

      overlay.classList.add("is-visible");
      document.body.style.overflow = "hidden";
    });
  });

  const closeOverlay = () => {
    overlay.classList.remove("is-visible");
    document.body.style.overflow = "";
  };

  closeBtn.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      closeOverlay();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("is-visible")) {
      closeOverlay();
    }
  });
}

/**
 * Controla el modal de reproducción de video en la sección Hero (Patrón Facade).
 */
function initTrailerVideo() {
  const facade = document.getElementById("trailer-facade");
  const dialog = document.getElementById("trailer-dialog");
  const closeBtn = dialog ? dialog.querySelector(".dialog-modal__close") : null;
  const iframe = dialog ? dialog.querySelector(".dialog-modal__video") : null;

  if (!facade || !dialog || !closeBtn || !iframe) return;

  facade.addEventListener("click", () => {
    // Inyectar el video de YouTube con auto-play una vez que el usuario hace clic en el facade
    iframe.src =
      "https://www.youtube.com/embed/GcgDuB6ShyY?autoplay=1&rel=0&modestbranding=1";
    dialog.showModal();
    document.body.style.overflow = "hidden";
  });

  const closeTrailer = () => {
    dialog.close();
    // Limpieza de audio: remover el src del iframe interrumpe la transmisión instantáneamente
    iframe.src = "";
    document.body.style.overflow = "";
  };

  closeBtn.addEventListener("click", closeTrailer);

  // Detener el video si se presiona la tecla ESC o se hace clic en el backdrop
  dialog.addEventListener("close", () => {
    iframe.src = "";
    document.body.style.overflow = "";
  });

  dialog.addEventListener("click", (e) => {
    const rect = dialog.getBoundingClientRect();
    const isInDialog =
      rect.top <= e.clientY &&
      e.clientY <= rect.top + rect.height &&
      rect.left <= e.clientX &&
      e.clientX <= rect.left + rect.width;
    if (!isInDialog) {
      closeTrailer();
    }
  });
}

/**
 * Lógica del Easter Egg Kage Bunshin no Jutsu.
 * Al hacer triple click en el primer arco, se crean clones de sombra.
 */
function initKageBunshinEasterEgg() {
  const firstArcVignette = document.querySelector(
    "#arco-inicios .arco-block__vignette",
  );
  if (!firstArcVignette) return;

  const originalImg = firstArcVignette.querySelector(".arco-block__img");
  let clickCount = 0;
  let clickTimer = null;

  firstArcVignette.addEventListener("click", () => {
    clickCount++;
    clearTimeout(clickTimer);

    if (clickCount === 3) {
      triggerKageBunshin();
      clickCount = 0;
    } else {
      // Ventana de tiempo de 400ms entre clics
      clickTimer = setTimeout(() => {
        clickCount = 0;
      }, 400);
    }
  });

  const triggerKageBunshin = () => {
    // Evitar disparos repetidos antes de que finalice la animación anterior
    if (firstArcVignette.classList.contains("kb-shake")) return;

    // 1. Añadir temblor
    firstArcVignette.classList.add("kb-shake");

    // 2. Crear nube de humo (puff)
    const smoke = document.createElement("div");
    smoke.className = "kb-smoke";
    firstArcVignette.appendChild(smoke);

    // 3. Crear Clones (Izquierda y Derecha)
    const cloneLeft = document.createElement("img");
    cloneLeft.src = originalImg.src;
    cloneLeft.srcset = originalImg.srcset || "";
    cloneLeft.alt = "Clon de Sombra Izquierdo";
    cloneLeft.className = "kb-clone kb-clone--left";

    const cloneRight = document.createElement("img");
    cloneRight.src = originalImg.src;
    cloneRight.srcset = originalImg.srcset || "";
    cloneRight.alt = "Clon de Sombra Derecho";
    cloneRight.className = "kb-clone kb-clone--right";

    firstArcVignette.appendChild(cloneLeft);
    firstArcVignette.appendChild(cloneRight);

    // Reproducir un sonido de Ninja en consola para los dev fans
    console.log(
      "%c¡Kage Bunshin no Jutsu! 忍",
      "color: #FF7A00; font-size: 20px; font-weight: bold; text-shadow: 1px 1px 2px black;",
    );

    // 4. Limpieza del DOM tras expirar la animación (2 segundos)
    setTimeout(() => {
      firstArcVignette.classList.remove("kb-shake");
      smoke.remove();
      cloneLeft.remove();
      cloneRight.remove();
    }, 2000);
  };
}
