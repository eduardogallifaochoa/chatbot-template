const { parseList, parseYesNo, safeTrim } = require('../utils/safeText');

function normalizeBusinessData(rawData) {
  const profile = normalizeProfile(rawData.profile || {});

  return {
    source: rawData.source,
    slug: rawData.slug,
    profile,
    menuItems: normalizeMenuItems(rawData.menu),
    faqs: normalizeFaqs(rawData),
    promos: normalizePromos(rawData.promos || []),
    rules: normalizeRules(rawData)
  };
}

function normalizeProfile(profile) {
  return {
    name: pick(profile, ['name', 'BusinessName', 'Name', 'Nombre', 'businessName']),
    type: pick(profile, ['type', 'BusinessType', 'Type', 'Tipo']),
    description: pick(profile, ['description', 'Description', 'Descripcion', 'Descripción']),
    hours: normalizeHours(profile.hours || pick(profile, ['Hours', 'Horario'])),
    address: pick(profile, ['address', 'Address', 'Direccion', 'Dirección']),
    phone: pick(profile, ['phone', 'Phone', 'Telefono', 'Teléfono']),
    paymentMethods: normalizePaymentMethods(profile),
    delivery: normalizeDelivery(profile),
    serviceArea: pick(profile, ['serviceArea', 'ServiceArea', 'DeliveryArea', 'ZonaServicio'])
  };
}

function normalizeHours(hours) {
  if (!hours) {
    return '';
  }

  if (typeof hours === 'string') {
    return safeTrim(hours);
  }

  if (typeof hours === 'object') {
    return Object.entries(hours)
      .map(([day, value]) => `${formatDay(day)}: ${safeTrim(value)}`)
      .join('\n');
  }

  return '';
}

function normalizePaymentMethods(profile) {
  const direct = profile.paymentMethods || profile.PaymentMethods || profile.Payment || profile.MetodosPago;
  return parseList(direct);
}

function normalizeDelivery(profile) {
  if (typeof profile.delivery === 'string') {
    return profile.delivery;
  }

  if (profile.delivery && typeof profile.delivery === 'object') {
    const available = profile.delivery.available ? 'Disponible' : 'No disponible';
    const details = safeTrim(profile.delivery.details);
    return [available, details].filter(Boolean).join('. ');
  }

  return pick(profile, ['Delivery', 'Entrega', 'Domicilio']);
}

function normalizeMenuItems(menu) {
  const items = Array.isArray(menu) ? menu : menu && Array.isArray(menu.items) ? menu.items : [];
  const currency = menu && menu.currency ? menu.currency : 'MXN';

  return items.map((item) => ({
    category: pick(item, ['category', 'Category', 'Categoria', 'Categoría']),
    item: pick(item, ['item', 'Item', 'name', 'Name', 'Producto']),
    description: pick(item, ['description', 'Description', 'Descripcion', 'Descripción']),
    price: pick(item, ['price', 'Price', 'Precio']),
    currency,
    available: parseYesNo(pick(item, ['available', 'Available', 'Disponible']), false),
    notes: pick(item, ['notes', 'Notes', 'Notas'])
  }));
}

function normalizeFaqs(rawData) {
  if (Array.isArray(rawData.faqs)) {
    return rawData.faqs.map((faq) => ({
      question: pick(faq, ['question', 'Question', 'Pregunta']),
      answer: pick(faq, ['answer', 'Answer', 'Respuesta']),
      active: parseYesNo(pick(faq, ['active', 'Active', 'Activo']), false)
    }));
  }

  return parseFaqMarkdown(rawData.faqsMarkdown || '');
}

function parseFaqMarkdown(markdown) {
  const lines = String(markdown || '').split('\n');
  const faqs = [];
  let currentQuestion = '';
  let currentAnswer = [];

  for (const line of lines) {
    if (line.startsWith('### ')) {
      pushFaq(faqs, currentQuestion, currentAnswer);
      currentQuestion = safeTrim(line.replace(/^###\s+/, ''));
      currentAnswer = [];
    } else if (currentQuestion) {
      const cleaned = safeTrim(line.replace(/^[-*]\s*/, ''));
      if (cleaned) {
        currentAnswer.push(cleaned);
      }
    }
  }
  pushFaq(faqs, currentQuestion, currentAnswer);
  return faqs;
}

function pushFaq(faqs, question, answerLines) {
  const answer = answerLines.join(' ');
  if (question && answer) {
    faqs.push({
      question,
      answer,
      active: true
    });
  }
}

function normalizePromos(promos) {
  return promos.map((promo) => ({
    name: pick(promo, ['PromoName', 'promoName', 'name', 'Name']),
    description: pick(promo, ['Description', 'description', 'Descripcion', 'Descripción']),
    active: parseYesNo(pick(promo, ['Active', 'active', 'Activo']), false),
    startDate: pick(promo, ['StartDate', 'startDate', 'Inicio']),
    endDate: pick(promo, ['EndDate', 'endDate', 'Fin'])
  }));
}

function normalizeRules(rawData) {
  if (Array.isArray(rawData.rules)) {
    return rawData.rules
      .map((rule) => {
        const name = pick(rule, ['Rule', 'rule', 'Regla']);
        const value = pick(rule, ['Value', 'value', 'Valor']);
        return [name, value].filter(Boolean).join(': ');
      })
      .filter(Boolean);
  }

  return String(rawData.rulesMarkdown || '')
    .split('\n')
    .map((line) => safeTrim(line.replace(/^[-*]\s*/, '')))
    .filter((line) => line && !line.startsWith('#'));
}

function pick(object, keys) {
  if (!object) {
    return '';
  }

  for (const key of keys) {
    if (object[key] !== undefined && object[key] !== null && safeTrim(object[key]) !== '') {
      return safeTrim(object[key]);
    }
  }

  const wantedKeys = keys.map(canonicalKey);
  for (const [key, value] of Object.entries(object)) {
    if (wantedKeys.includes(canonicalKey(key)) && value !== undefined && value !== null && safeTrim(value) !== '') {
      return safeTrim(value);
    }
  }

  return '';
}

function canonicalKey(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function formatDay(day) {
  const names = {
    monday: 'Lunes',
    tuesday: 'Martes',
    wednesday: 'Miércoles',
    thursday: 'Jueves',
    friday: 'Viernes',
    saturday: 'Sábado',
    sunday: 'Domingo'
  };
  return names[String(day).toLowerCase()] || day;
}

module.exports = {
  normalizeBusinessData
};
