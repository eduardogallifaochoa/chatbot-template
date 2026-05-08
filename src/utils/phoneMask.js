function maskPhone(phone) {
  const raw = String(phone || '').replace(/^whatsapp:/, '');
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return 'unknown';
  }
  const lastFour = digits.slice(-4);
  return `whatsapp:***${lastFour}`;
}

module.exports = {
  maskPhone
};
