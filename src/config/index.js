'use strict';

require('dotenv').config();

const config = {

  port: parseInt(process.env.PORT || '3002', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',

  apiKey: process.env.API_KEY || '',

  authStatePath: process.env.AUTH_STATE_PATH || './auth_state',

  campaignServiceUrl: process.env.CAMPAIGN_SERVICE_URL || 'http://localhost:8001',
  campaignServiceApiKey: process.env.CAMPAIGN_SERVICE_API_KEY || '',

  sendRateLimitPerMinute: parseInt(process.env.SEND_RATE_LIMIT_PER_MINUTE || '10', 10),

  minTypingDelayMs: parseInt(process.env.MIN_TYPING_DELAY_MS || '1000', 10),
  maxTypingDelayMs: parseInt(process.env.MAX_TYPING_DELAY_MS || '4000', 10),
};

if (!config.apiKey) {
  throw new Error('API_KEY environment variable is required');
}

module.exports = config;
