'use strict';

const express = require('express');
const pino = require('pino');
const config = require('../config');
const { isE164, validateWhatsApp } = require('../whatsapp/phone');
const { getSession } = require('../whatsapp/session');
const { requireApiKey } = require('../middleware/auth');

const logger = pino({ level: config.logLevel });
const router = express.Router();

router.get('/phone/state', requireApiKey, (req, res) => {
  const session = getSession();
  res.json(session.getStatus());
});

router.post('/phone/validate', requireApiKey, async (req, res) => {
  const { phone } = req.body;

  if (!phone || typeof phone !== 'string') {
    return res.status(422).json({ error: '"phone" is required' });
  }
  if (!isE164(phone)) {
    return res.status(422).json({
      error: '"phone" must be in E.164 format (e.g. +5491112345678)',
    });
  }

  const session = getSession();
  if (!session.isConnected()) {
    return res.status(503).json({ error: 'WhatsApp session is not connected' });
  }

  try {
    const result = await validateWhatsApp(session.getSocket(), phone);
    res.json(result);
  } catch (err) {
    logger.error({ err, phone }, 'Phone validation failed');
    res.status(500).json({ error: 'Validation failed — try again later' });
  }
});

module.exports = router;
