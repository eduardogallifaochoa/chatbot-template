const { normalizeForSearch } = require('../utils/safeText');
const { UNKNOWN_FALLBACK } = require('./promptBuilder');

function routeStaticIntent(userMessage, businessData) {
  const text = normalizeForSearch(userMessage);

  if (isMenuIntent(text)) {
    return withResponse('menu', formatMenuResponse(businessData));
  }

  if (isHoursIntent(text)) {
    return withResponse('hours', businessData.profile.hours ? `Nuestro horario es:\n${businessData.profile.hours}` : UNKNOWN_FALLBACK);
  }

  if (isLocationIntent(text)) {
    return withResponse('location', businessData.profile.address ? `Estamos en ${businessData.profile.address}` : UNKNOWN_FALLBACK);
  }

  if (isPaymentIntent(text)) {
    const payments = businessData.profile.paymentMethods;
    return withResponse('payment_methods', payments.length ? `Aceptamos: ${payments.join(', ')}.` : UNKNOWN_FALLBACK);
  }

  if (isDeliveryIntent(text)) {
    return withResponse('delivery', businessData.profile.delivery || UNKNOWN_FALLBACK);
  }

  return {
    matched: false
  };
}

function withResponse(intent, response) {
  return {
    matched: true,
    intent,
    response
  };
}

function isMenuIntent(text) {
  return /\b(menu|carta|precios|precio|que venden|productos|servicios)\b/.test(text);
}

function isHoursIntent(text) {
  return /\b(horario|hora|abren|abre|cierran|cierra|cerrado|abierto)\b/.test(text);
}

function isLocationIntent(text) {
  return /\b(ubicacion|direccion|donde estan|donde quedan|mapa|localizacion)\b/.test(text);
}

function isPaymentIntent(text) {
  return /\b(pago|pagos|tarjeta|efectivo|transferencia|aceptan tarjeta|terminal)\b/.test(text);
}

function isDeliveryIntent(text) {
  return /\b(domicilio|entrega|envio|delivery|reparto|mandan)\b/.test(text);
}

function formatMenuResponse(businessData) {
  const items = businessData.menuItems || [];
  if (!items.length) {
    return UNKNOWN_FALLBACK;
  }

  const visibleItems = items.slice(0, 12).map((item) => {
    const price = item.price !== null ? ` - $${item.price} ${item.currency}` : '';
    return `${item.item}${price}`;
  });

  const suffix = items.length > visibleItems.length ? '\n\nTengo más opciones. Pregúntame por una categoría o producto 😊' : '';
  return `Claro, este es nuestro menú:\n${visibleItems.map((item) => `• ${item}`).join('\n')}${suffix}`;
}

module.exports = {
  routeStaticIntent
};
