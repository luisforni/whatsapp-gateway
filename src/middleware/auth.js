'use strict';

const crypto = require('crypto');
const config = require('../config');

function requireApiKey(req, res, next) {
  const authHeader = req.headers['authorization'] ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (!_timingSafeEqual(token, config.apiKey)) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }

  next();
}

function _timingSafeEqual(a, b) {
  try {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);

    const len = Math.max(bufA.length, bufB.length);
    const paddedA = Buffer.alloc(len);
    const paddedB = Buffer.alloc(len);
    bufA.copy(paddedA);
    bufB.copy(paddedB);

    return (
      crypto.timingSafeEqual(paddedA, paddedB) && bufA.length === bufB.length
    );
  } catch {
    return false;
  }
}

module.exports = { requireApiKey };
