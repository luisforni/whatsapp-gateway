'use strict';

const express = require('express');
const pino = require('pino');
const config = require('../config');
const { sendMessage } = require('../whatsapp/sender');
const { isE164 } = require('../whatsapp/phone');
const { requireApiKey } = require('../middleware/auth');
const { sendLimiter } = require('../middleware/rateLimiter');

const logger = pino({ level: config.logLevel });
const router = express.Router();

const MAX_MESSAGE_LENGTH = 4_096;

router.post('/messages/send', requireApiKey, sendLimiter, async (req, res) => {
  const { phone, message } = req.body;

  if (!phone || typeof phone !== 'string') {
    return res.status(422).json({ error: '"phone" is required' });
  }
  if (!isE164(phone)) {
    return res.status(422).json({ error: '"phone" must be in E.164 format (e.g. +5491112345678)' });
  }
  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(422).json({ error: '"message" is required' });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(422).json({
      error: `"message" exceeds max length of ${MAX_MESSAGE_LENGTH} characters`,
    });
  }

  try {
    await sendMessage(phone, message.trim());
    res.json({ status: 'sent' });
  } catch (err) {
    logger.error({ err, phone }, 'Failed to send message');

    if (err.message.includes('not connected')) {
      return res.status(503).json({ error: 'WhatsApp session is not connected' });
    }
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
