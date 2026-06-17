const WEBHOOK_URL = "https://miriam-prueba-n8n.2zuobd.easypanel.host/webhook/lead-capture";

const form = document.querySelector("#leadForm");
const submitButton = document.querySelector("#submitButton");
const formStatus = document.querySelector("#formStatus");
const tierPreview = document.querySelector("#tierPreview");
const scorePreview = document.querySelector("#scorePreview");
const messageInput = document.querySelector("#message");
const navToggle = document.querySelector(".nav-toggle");
const primaryMenu = document.querySelector("#primary-menu");
const navLinks = document.querySelectorAll(".nav a");
const skipLink = document.querySelector(".skip-link");

// Character counter for message textarea
const messageCounter = document.createElement("div");
messageCounter.className = "counter-wrapper";
messageCounter.innerHTML = `<span id="messageCount">0</span>/500`;
messageInput.parentNode.appendChild(messageCounter);

const businessTypeScore = {
  restaurante: 18,
  clinica: 24,
  despacho: 20,
  comercio: 16,
  inmobiliaria: 22,
  taller: 14,
  otro: 10
};

const hotKeywords = [
  "urgente",
  "necesito",
  "quiero",
  "presupuesto",
  "cotización",
  "precio",
  "ya",
  "ahora",
  "automatizar",
  "automatización",
  "automatizaciones",
  "whatsapp",
  "crm",
  "reservas",
  "reserva",
  "citas",
  "facturas",
  "inventario",
  "leads",
  "clientes",
  "vender",
  "ventas",
  "ahorrar tiempo",
  "seguimiento",
  "integrar",
  "integración"
];

const warmKeywords = [
  "mejorar",
  "web",
  "pagina",
  "página",
  "formulario",
  "email",
  "correo",
  "aviso",
  "notificacion",
  "notificación",
  "excel",
  "google sheets",
  "agenda",
  "llamada",
  "información",
  "info"
];

// Mobile menu toggle
function toggleMobileMenu() {
  const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", !isExpanded);
  primaryMenu.setAttribute("aria-expanded", !isExpanded);

  if (!isExpanded) {
    // Open menu
    primaryMenu.style.maxHeight = primaryMenu.scrollHeight + "px";
  } else {
    // Close menu
    primaryMenu.style.maxHeight = "0px";
  }
}

// Close mobile menu when clicking outside
function closeMobileMenu() {
  if (navToggle.getAttribute("aria-expanded") === "true") {
    navToggle.setAttribute("aria-expanded", "false");
    primaryMenu.setAttribute("aria-expanded", "false");
    primaryMenu.style.maxHeight = "0px";
  }
}

// Initialize mobile menu
function initMobileMenu() {
  navToggle.addEventListener("click", toggleMobileMenu);

  // Close menu when clicking a link
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 680) {
        closeMobileMenu();
      }
    });
  });

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!navToggle.contains(e.target) && !primaryMenu.contains(e.target)) {
      closeMobileMenu();
    }
  });

  // Handle escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMobileMenu();
    }
  });

  // Handle window resize
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 680) {
      primaryMenu.style.maxHeight = null;
      primaryMenu.removeAttribute("aria-expanded");
      navToggle.removeAttribute("aria-expanded");
    } else {
      if (navToggle.getAttribute("aria-expanded") === "true") {
        primaryMenu.style.maxHeight = primaryMenu.scrollHeight + "px";
      } else {
        primaryMenu.style.maxHeight = "0px";
      }
    }
  });
}

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function countKeywordMatches(text, keywords) {
  return keywords.reduce((count, keyword) => {
    const normalizedKeyword = normalizeText(keyword);
    return count + (text.includes(normalizedKeyword) ? 1 : 0);
  }, 0);
}

function calculateLeadScore(formData) {
  const message = normalizeText(formData.get("message") || "");
  const businessType = formData.get("businessType") || "otro";
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim();

  let score = businessTypeScore[businessType] || businessTypeScore.otro;
  const hotMatches = countKeywordMatches(message, hotKeywords);
  const warmMatches = countKeywordMatches(message, warmKeywords);

  score += hotMatches * 8;
  score += warmMatches * 4;

  if (message.length >= 140) score += 10;
  if (phone.length >= 9) score += 6;
  if (email.includes("@")) score += 4;

  score = Math.min(score, 100);

  let tier = "COLD";
  if (score >= 70) tier = "HOT";
  else if (score >= 40) tier = "WARM";

  return {
    score,
    tier,
    hotMatches,
    warmMatches
  };
}

function updateScorePreview(score, tier, animate = true) {
  scorePreview.textContent = String(score);
  tierPreview.textContent = tier;

  // Add animation class for score updates
  if (animate && scorePreview.parentElement) {
    scorePreview.parentElement.classList.add('score-updated');
    setTimeout(() => {
      scorePreview.parentElement.classList.remove('score-updated');
    }, 1500);
  }
}

function updateMessageCounter() {
  const maxLength = parseInt(messageInput.getAttribute("maxlength")) || 500;
  const currentLength = messageInput.value.length;
  document.getElementById("messageCount").textContent = currentLength;

  if (currentLength > maxLength) {
    messageCounter.classList.add("limit-exceeded");
    messageInput.classList.add("error");
  } else {
    messageCounter.classList.remove("limit-exceeded");
    messageInput.classList.remove("error");
  }
}

function getScoreReason(score) {
  if (score >= 70) {
    return "Lead HOT: muestra intención clara, datos completos y palabras clave de compra o automatización.";
  }

  if (score >= 40) {
    return "Lead WARM: tiene interés y datos útiles, pero conviene cualificar mejor la necesidad.";
  }

  return "Lead COLD: necesita más información para confirmar prioridad o encaje.";
}

function validateForm() {
  let isValid = true;

  // Reset error states
  const inputs = form.querySelectorAll("input, select, textarea");
  inputs.forEach(input => {
    input.classList.remove("error");
    input.classList.remove("success");
  });

  // Validate required fields
  inputs.forEach(input => {
    if (input.hasAttribute("required") && !input.value.trim()) {
      input.classList.add("error");
      isValid = false;
    } else if (input.value.trim()) {
      input.classList.add("success");
    }
  });

  // Validate email format
  const emailInput = document.querySelector("#email");
  if (emailInput.value.trim() && !isValidEmail(emailInput.value.trim())) {
    emailInput.classList.add("error");
    isValid = false;
  }

  // Validate phone format (basic)
  const phoneInput = document.querySelector("#phone");
  if (phoneInput.value.trim() && !isValidPhone(phoneInput.value.trim())) {
    phoneInput.classList.add("error");
    isValid = false;
  }

  return isValid;
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPhone(phone) {
  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, '');
  // Check if it's a reasonable phone number length
  return digitsOnly.length >= 9 && digitsOnly.length <= 15;
}

async function sendLead(payload) {
  const response = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status} al enviar el formulario.`);
  }

  return response;
}

form.addEventListener("input", () => {
  const formData = new FormData(form);
  const { score, tier } = calculateLeadScore(formData);
  updateScorePreview(score, tier, true);

  // Update message counter
  updateMessageCounter();
});

// Handle Enter key in form inputs (prevent submission on single-line inputs)
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
    e.preventDefault();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  // Validate form before submission
  if (!validateForm()) {
    formStatus.textContent = "Por favor, complete todos los campos correctamente.";
    // Focus on first invalid field
    const firstInvalid = form.querySelector(".error");
    if (firstInvalid) {
      firstInvalid.focus();
    }
    return;
  }

  const formData = new FormData(form);
  const scoring = calculateLeadScore(formData);
  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    businessType: formData.get("businessType"),
    message: formData.get("message"),
    leadScore: scoring.score,
    leadTier: scoring.tier,
    hotKeywordMatches: scoring.hotMatches,
    warmKeywordMatches: scoring.warmMatches,
    scoreReason: getScoreReason(scoring.score),
    scoredAt: new Date().toISOString(),
    pageUrl: window.location.href,
    userAgent: navigator.userAgent
  };

  submitButton.disabled = true;
  submitButton.textContent = "Enviando...";
  formStatus.textContent = "Validando y enviando solicitud...";

  try {
    await sendLead(payload);
    updateScorePreview(scoring.score, scoring.tier, true);
    formStatus.textContent = `¡Gracias! Su solicitud ha sido enviada. Lead clasificado como ${scoring.tier} con score ${scoring.score}.`;

    // Add success styling to form
    form.style.borderLeft = "4px solid #4ecdc4";
    setTimeout(() => {
      form.style.borderLeft = "none";
    }, 3000);

    // Reset form with delay
    setTimeout(() => {
      form.reset();
      updateScorePreview(0, "COLD", false);
      updateMessageCounter();
    }, 1500);
  } catch (error) {
    formStatus.textContent = `${error.message} Por favor, inténtelo nuevamente o contacte directamente.`;

    // Add error styling
    formStatus.style.color = "#ff6b6b";
    setTimeout(() => {
      formStatus.style.color = "";
    }, 3000);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Enviar solicitud";
  }
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href !== "#") {
      e.preventDefault();

      const targetElement = document.querySelector(href);
      if (targetElement) {
        // Close mobile menu if open
        if (window.innerWidth < 680 && navToggle.getAttribute("aria-expanded") === "true") {
          closeMobileMenu();
        }

        const headerOffset = document.querySelector(".site-header").offsetHeight;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset - 20;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    }
  });
});

// Initialize mobile menu
initMobileMenu();

// Add page transition class for fade-in effect
document.body.classList.add('page-transition');

document.querySelector("#year").textContent = String(new Date().getFullYear());
updateScorePreview(0, "COLD", false);
updateMessageCounter();
