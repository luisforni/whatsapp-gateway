'use strict';

const pino = require('pino');
const config = require('../config');
const { getSession } = require('./session');
const { formatJid } = require('./phone');

const logger = pino({ level: config.logLevel });

const CHARS_PER_SECOND = 40;

async function sendMessage(phone, message) {
  const session = getSession();

  if (!session.isConnected()) {
    throw new Error('WhatsApp session is not connected');
  }

  const sock = session.getSocket();
  const jid = formatJid(phone);

  await sock.sendPresenceUpdate('composing', jid);
  await _delay(_typingDelay(message));
  await sock.sendPresenceUpdate('paused', jid);

  await sock.sendMessage(jid, { text: message });
  logger.info({ phone }, 'Message sent successfully');
}

function _typingDelay(text) {
  const baseMs = (text.length / CHARS_PER_SECOND) * 1000;
  const jittered = baseMs * (0.8 + Math.random() * 0.4);
  return Math.min(
    Math.max(jittered, config.minTypingDelayMs),
    config.maxTypingDelayMs
  );
}

function _delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { sendMessage };
