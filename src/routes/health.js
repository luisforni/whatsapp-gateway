'use strict';

const express = require('express');
const QRCode = require('qrcode');
const { getSession } = require('../whatsapp/session');
const { requireApiKey } = require('../middleware/auth');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Commerce Finder WhatsApp Gateway',
  });
});

router.get('/status', requireApiKey, (_req, res) => {
  res.json(getSession().getStatus());
});

router.get('/qr', requireApiKey, async (_req, res) => {
  const session = getSession();
  const rawQr = session.getRawQr();

  if (!rawQr) {
    const reason = session.isConnected() ? 'already_connected' : 'no_qr_available';
    return res.status(404).json({ error: reason });
  }

  const dataUrl = await QRCode.toDataURL(rawQr);
  res.json({ qr: dataUrl });
});

module.exports = router;
