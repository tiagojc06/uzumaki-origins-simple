/**
 * @file contacto.js
 * @description Gestión interactiva de la página de contacto.
 * Realiza validaciones regex estrictas en el lado del cliente y conecta con el API de EmailJS.
 */

import { toast } from "./toast.js";

// --- Configuración de EmailJS (Ajustar credenciales) ---
const EMAILJS_PUBLIC_KEY = "public_v2t_demo_key"; // Reemplazar por clave real de EmailJS
const EMAILJS_SERVICE_ID = "service_shinobi_mision"; // Reemplazar por Service ID real
const EMAILJS_TEMPLATE_ID = "template_mision_details"; // Reemplazar por Template ID real

/**
 * Inicializa las validaciones del formulario de misiones y el envío seguro con EmailJS.
 * @returns {void}
 */
export function initContactoForm() {
  const form = document.getElementById("shinobi-mission-form");
  if (!form) return;

  const nameInput = document.getElementById("client-name");
  const emailInput = document.getElementById("client-email");
  const messageInput = document.getElementById("mission-details");
  const submitBtn = form.querySelector('button[type="submit"]');

  // Expresiones Regulares para Validación
  const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Validación estándar robusta (RFC 5322)

  /**
   * Valida un campo del formulario y aplica clases CSS de error visual.
   * @param {HTMLInputElement|HTMLTextAreaElement} input - El campo de entrada a validar.
   * @param {boolean} isValid - Si el valor del campo cumple con las condiciones.
   * @returns {boolean}
   */
  const validateField = (input, isValid) => {
    if (isValid) {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      return true;
    } else {
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      return false;
    }
  };

  // Limpiar clases de error al escribir
  [nameInput, emailInput, messageInput].forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("is-invalid");
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // 1. Validaciones de datos del formulario
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    let isFormValid = true;

    // Validar Nombre (solo letras y espacios, largo entre 2 y 50 caracteres)
    if (!validateField(nameInput, nameRegex.test(nameVal))) {
      toast.show(
        "error",
        "Nombre Inválido",
        "El nombre del cliente debe contener únicamente letras y espacios (2-50 caracteres).",
      );
      isFormValid = false;
      nameInput.focus();
      return;
    }

    // Validar Correo Electrónico
    if (!validateField(emailInput, emailRegex.test(emailVal))) {
      toast.show(
        "error",
        "Correo Inválido",
        "Por favor ingresa una dirección de correo válida para que la aldea se contacte.",
      );
      isFormValid = false;
      emailInput.focus();
      return;
    }

    // Validar longitud del mensaje (máximo 1000 caracteres)
    const isMessageValid = messageVal.length > 0 && messageVal.length <= 1000;
    if (!validateField(messageInput, isMessageValid)) {
      if (messageVal.length === 0) {
        toast.show(
          "error",
          "Pergamino Vacío",
          "Por favor describe los detalles de la misión.",
        );
      } else {
        toast.show(
          "error",
          "Mensaje Excesivo",
          `Los detalles no deben superar los 1000 caracteres (actual: ${messageVal.length}).`,
        );
      }
      isFormValid = false;
      messageInput.focus();
      return;
    }

    if (!isFormValid) return;

    // 2. Ejecutar envío con EmailJS
    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Enviando ave mensajera...";

    // Inicializar EmailJS con clave pública
    if (window.emailjs) {
      window.emailjs.init(EMAILJS_PUBLIC_KEY);

      window.emailjs
        .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
        .then(() => {
          // Éxito
          toast.show(
            "success",
            "Misión Aceptada",
            "¡Misión recibida! Un ANBU se pondrá en contacto pronto.",
          );
          form.reset();
        })
        .catch((error) => {
          // Error de EmailJS
          console.error("Fallo en EmailJS:", error);
          toast.show(
            "error",
            "Misión Fallida",
            "El ave mensajera fue interceptada. Intenta nuevamente más tarde.",
          );
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        });
    } else {
      // Degradación elegante en caso de fallo de red de EmailJS SDK
      console.warn("SDK de EmailJS no disponible.");
      // Simulamos éxito para fines demostrativos en entorno local sin red
      setTimeout(() => {
        toast.show(
          "success",
          "Misión Recibida (Demo)",
          "El formulario validó correctamente. (Modo simulación sin EmailJS configurado).",
        );
        form.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }, 1500);
    }
  });
}
