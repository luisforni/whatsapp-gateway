'use strict';

function formatJid(e164Phone) {
  return e164Phone.replace('+', '') + '@s.whatsapp.net';
}

function jidToPhone(jid) {
  return '+' + jid.replace('@s.whatsapp.net', '');
}

function isE164(phone) {
  return typeof phone === 'string' && /^\+\d{7,15}$/.test(phone);
}

async function validateWhatsApp(sock, phone) {
  const results = await sock.onWhatsApp(phone);
  const result = results?.[0];

  if (!result || !result.exists) {
    return { phone_normalized: phone, has_whatsapp: false };
  }

  const phoneNormalized = result.jid
    ? jidToPhone(result.jid)
    : phone;

  return { phone_normalized: phoneNormalized, has_whatsapp: true };
}

module.exports = { formatJid, jidToPhone, isE164, validateWhatsApp };
