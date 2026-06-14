const WEBHOOK_URL = "https://miriam-prueba-n8n.2zuobd.easypanel.host/webhook/lead-capture";

const form = document.querySelector("#leadForm");
const submitButton = document.querySelector("#submitButton");
const formStatus = document.querySelector("#formStatus");
const tierPreview = document.querySelector("#tierPreview");
const scorePreview = document.querySelector("#scorePreview");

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

function updateScorePreview(score, tier) {
  scorePreview.textContent = String(score);
  tierPreview.textContent = tier;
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
  updateScorePreview(score, tier);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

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
  formStatus.textContent = "Calculando scoring y enviando a n8n...";

  try {
    await sendLead(payload);
    updateScorePreview(scoring.score, scoring.tier);
    formStatus.textContent = `Gracias. Lead clasificado como ${scoring.tier} con score ${scoring.score}.`;
    form.reset();
    updateScorePreview(0, "COLD");
  } catch (error) {
    formStatus.textContent = `${error.message} Revisa la consola o la configuración CORS del webhook.`;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Enviar solicitud";
  }
});

document.querySelector("#year").textContent = String(new Date().getFullYear());
updateScorePreview(0, "COLD");
