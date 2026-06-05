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
import { blockScroll, unblockScroll, initSwipe } from "./helpers.js";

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
    blockScroll();
  };

  const closeMenu = () => {
    if (!offcanvas.classList.contains("is-open")) return;

    offcanvas.classList.remove("is-open");
    overlay.classList.remove("is-visible");

    const handleTransitionEnd = (e) => {
      if (e.target !== offcanvas) return;
      offcanvas.removeEventListener("transitionend", handleTransitionEnd);
      unblockScroll();
    };

    offcanvas.addEventListener("transitionend", handleTransitionEnd);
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

  // 1. Navegación por flechas laterales con loop infinito
  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => {
      const isAtStart = slider.scrollLeft <= 5;
      if (isAtStart) {
        // Ir al final
        slider.scrollTo({
          left: slider.scrollWidth - slider.clientWidth,
          behavior: "smooth",
        });
      } else {
        // Desplazar a la izquierda
        slider.scrollBy({ left: -300, behavior: "smooth" });
      }
    });

    nextBtn.addEventListener("click", () => {
      const isAtEnd =
        slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 5;
      if (isAtEnd) {
        // Ir al inicio
        slider.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        // Desplazar a la derecha
        slider.scrollBy({ left: 300, behavior: "smooth" });
      }
    });
  }

  // 2. Expansión de detalles en overlay (Efecto zoom en pantalla completa con navegación interna)
  const overlay = document.getElementById("char-expanded-overlay");
  const closeBtn = document.getElementById("char-expanded-close");
  const overlayPrevBtn = document.getElementById("char-expanded-prev");
  const overlayNextBtn = document.getElementById("char-expanded-next");
  const detailName = overlay
    ? overlay.querySelector(".char-detail__name")
    : null;
  const detailDesc = overlay
    ? overlay.querySelector(".char-detail__desc")
    : null;

  if (!overlay || !closeBtn || !detailName || !detailDesc) return;

  const charCards = Array.from(slider.querySelectorAll(".char-card"));
  let currentOverlayIndex = -1;

  const showCharacterDetails = (index) => {
    if (index < 0 || index >= charCards.length) return;
    currentOverlayIndex = index;
    const card = charCards[index];

    const name = card.dataset.name;
    const desc = card.dataset.desc;

    // Obtener y clonar el elemento picture de la tarjeta para conservar todos los formatos (AVIF/WebP/JPG)
    const originalPicture = card.querySelector("picture");
    if (originalPicture) {
      const clonedPicture = originalPicture.cloneNode(true);

      // Modificar los atributos de sizes de las fuentes clonadas para cargar alta resolución (800w)
      const sources = clonedPicture.querySelectorAll("source");
      sources.forEach((source) => {
        source.setAttribute("sizes", "(max-width: 480px) 100vw, 480px");
      });

      const clonedImg = clonedPicture.querySelector("img");
      if (clonedImg) {
        clonedImg.className = "char-detail__img";
        clonedImg.setAttribute("sizes", "(max-width: 480px) 100vw, 480px");
        clonedImg.loading = "eager"; // Forzar carga inmediata al abrir
      }

      // Reemplazar la imagen en el contenedor del modal
      const imgContainer = overlay.querySelector(".char-detail__img-container");
      if (imgContainer) {
        imgContainer.innerHTML = "";
        imgContainer.appendChild(clonedPicture);
      }
    }

    detailName.textContent = name;
    detailDesc.textContent = desc;

    overlay.classList.add("is-visible");
    blockScroll();
  };

  charCards.forEach((card, index) => {
    card.addEventListener("click", () => {
      showCharacterDetails(index);
    });
  });

  // Navegación dentro del overlay
  const navigateToNext = () => {
    let nextIdx = (currentOverlayIndex + 1) % charCards.length;
    showCharacterDetails(nextIdx);
  };

  const navigateToPrev = () => {
    let prevIdx = currentOverlayIndex - 1;
    if (prevIdx < 0) {
      prevIdx = charCards.length - 1;
    }
    showCharacterDetails(prevIdx);
  };

  if (overlayPrevBtn) {
    overlayPrevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      navigateToPrev();
    });
  }

  if (overlayNextBtn) {
    overlayNextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      navigateToNext();
    });
  }

  // Gestos táctiles (Swipe)
  initSwipe(overlay, navigateToNext, navigateToPrev);

  const closeOverlay = () => {
    if (!overlay.classList.contains("is-visible")) return;

    overlay.classList.remove("is-visible");

    const handleTransitionEnd = (e) => {
      if (e.target !== overlay) return;
      overlay.removeEventListener("transitionend", handleTransitionEnd);
      unblockScroll();
      // Limpiar imagen para liberar memoria
      const imgContainer = overlay.querySelector(".char-detail__img-container");
      if (imgContainer) {
        imgContainer.innerHTML = "";
      }
    };

    overlay.addEventListener("transitionend", handleTransitionEnd);
  };

  const detailCard = overlay.querySelector(".char-detail");
  if (detailCard) {
    detailCard.addEventListener("click", (e) => {
      e.stopPropagation();
    });
  }

  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeOverlay();
  });

  overlay.addEventListener("click", (e) => {
    if (e.target.closest(".char-detail")) return;
    closeOverlay();
  });

  document.addEventListener("keydown", (e) => {
    if (!overlay.classList.contains("is-visible")) return;

    if (e.key === "Escape") {
      closeOverlay();
    } else if (e.key === "ArrowLeft" && overlayPrevBtn) {
      overlayPrevBtn.click();
    } else if (e.key === "ArrowRight" && overlayNextBtn) {
      overlayNextBtn.click();
    }
  });
}

/**
 * Controla el modal de reproducción de video en la sección Hero (Patrón Facade).
 */
function initTrailerVideo() {
  const facade = document.getElementById("trailer-facade");
  const dialog = document.getElementById("trailer-dialog");
  const closeBtn = dialog ? dialog.querySelector(".modal-close-btn") : null;
  const iframe = dialog ? dialog.querySelector(".dialog-modal__video") : null;

  if (!facade || !dialog || !closeBtn || !iframe) return;

  facade.addEventListener("click", () => {
    // Inyectar el video de YouTube con auto-play una vez que el usuario hace clic en el facade
    iframe.src =
      "https://www.youtube.com/embed/GcgDuB6ShyY?autoplay=1&rel=0&modestbranding=1";
    dialog.showModal();
    blockScroll();
  });

  const closeTrailer = () => {
    dialog.close();
    // Limpieza de audio: remover el src del iframe interrumpe la transmisión instantáneamente
    iframe.src = "";
    unblockScroll();
  };

  closeBtn.addEventListener("click", closeTrailer);

  // Detener el video si se presiona la tecla ESC o se hace clic en el backdrop
  dialog.addEventListener("close", () => {
    iframe.src = "";
    unblockScroll();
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
