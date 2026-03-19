'use strict';

const EventEmitter = require('events');
const pino = require('pino');
const config = require('../config');

const logger = pino({ level: config.logLevel });

const RECONNECT_DELAY_MS = 5_000;

class WhatsAppSession extends EventEmitter {
  constructor() {
    super();

    this.sock = null;

    this.qr = null;

    this.connectionState = 'disconnected';
    this._reconnecting = false;
  }

  async connect() {

    const {
      default: makeWASocket,
      useMultiFileAuthState,
      DisconnectReason,
      fetchLatestBaileysVersion,
    } = await import('@whiskeysockets/baileys');

    this._DisconnectReason = DisconnectReason;

    const { state, saveCreds } = await useMultiFileAuthState(config.authStatePath);
    const { version, isLatest } = await fetchLatestBaileysVersion();

    logger.info({ version, isLatest }, 'Baileys version loaded');

    this.connectionState = 'connecting';

    this.sock = makeWASocket({
      version,
      auth: state,
      printQRInTerminal: true,

      logger: pino({ level: 'silent' }),
      browser: ['Commerce Finder', 'Chrome', '120.0.0'],
      generateHighQualityLinkPreview: false,
    });

    this.sock.ev.on('creds.update', saveCreds);
    this.sock.ev.on('connection.update', (update) => this._onConnectionUpdate(update));
    this.sock.ev.on('messages.upsert', ({ messages, type }) => {
      if (type === 'notify') this._onIncomingMessages(messages);
    });
  }

  _onConnectionUpdate({ connection, lastDisconnect, qr }) {
    if (qr) {
      this.qr = qr;
      logger.info('QR code ready — scan with WhatsApp to authenticate');
      this.emit('qr', qr);
    }

    if (connection === 'open') {
      this.qr = null;
      this.connectionState = 'connected';
      logger.info('WhatsApp session established');
      this.emit('connected');
    }

    if (connection === 'close') {
      this.connectionState = 'disconnected';
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = statusCode === this._DisconnectReason?.loggedOut;

      logger.warn({ statusCode, loggedOut }, 'WhatsApp connection closed');
      this.emit('disconnected', { statusCode, loggedOut });

      if (!loggedOut && !this._reconnecting) {
        this._reconnecting = true;
        logger.info(`Reconnecting in ${RECONNECT_DELAY_MS}ms…`);
        setTimeout(async () => {
          this._reconnecting = false;
          await this.connect();
        }, RECONNECT_DELAY_MS);
      }
    }
  }

  _onIncomingMessages(messages) {
    for (const msg of messages) {

      if (msg.key.fromMe) continue;
      if (msg.key.remoteJid?.endsWith('@g.us')) continue;
      if (msg.key.remoteJid === 'status@broadcast') continue;

      const text =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        '';

      if (!text.trim()) continue;

      const phone = '+' + msg.key.remoteJid.replace('@s.whatsapp.net', '');
      const timestamp = new Date((msg.messageTimestamp ?? Date.now() / 1000) * 1000).toISOString();

      logger.info({ phone }, 'Incoming message received');
      this.emit('message', { phone, message: text.trim(), timestamp });
    }
  }

  isConnected() {
    return this.connectionState === 'connected';
  }

  getSocket() {
    return this.sock;
  }

  getStatus() {
    return {
      connectionState: this.connectionState,
      hasQr: this.qr !== null,
    };
  }

  getRawQr() {
    return this.qr;
  }
}

let _instance = null;

function getSession() {
  if (!_instance) {
    _instance = new WhatsAppSession();
  }
  return _instance;
}

module.exports = { getSession };
