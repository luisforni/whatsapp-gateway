'use strict';

const pino = require('pino');
const app = require('./app');
const config = require('./config');
const { getSession } = require('./whatsapp/session');

const logger = pino({ level: config.logLevel });

async function pushWebhook(payload) {
  const url = `${config.campaignServiceUrl}/api/webhooks/whatsapp`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.campaignServiceApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5_000),
    });

    if (!resp.ok) {
      logger.error({ status: resp.status, url }, 'Webhook push rejected by campaign-service');
    }
  } catch (err) {
    logger.error({ err, url }, 'Failed to push webhook to campaign-service');
  }
}

async function main() {
  const session = getSession();

  session.on('qr', () => {
    logger.info('QR code available — GET /qr to retrieve it as a PNG');
  });

  session.on('connected', () => {
    logger.info('WhatsApp session is ready');
  });

  session.on('disconnected', ({ statusCode, loggedOut }) => {
    logger.warn({ statusCode, loggedOut }, 'WhatsApp session disconnected');
    if (loggedOut) {
      logger.error('Account was logged out — delete auth_state/ and restart to re-scan QR');
    }
  });

  session.on('message', async (payload) => {
    logger.info({ phone: payload.phone }, 'Forwarding incoming message to campaign-service');
    await pushWebhook(payload);
  });

  logger.info('Connecting to WhatsApp…');
  await session.connect();

  app.listen(config.port, () => {
    logger.info({ port: config.port }, 'WhatsApp gateway listening');
  });
}

main().catch((err) => {
  logger.error({ err }, 'Fatal startup error');
  process.exit(1);
});
