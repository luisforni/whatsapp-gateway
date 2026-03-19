'use strict';

const rateLimit = require('express-rate-limit');
const config = require('../config');

const sendLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: config.sendRateLimitPerMinute,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests — please slow down' },
});

module.exports = { sendLimiter };
