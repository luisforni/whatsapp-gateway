'use strict';

const express = require('express');
const helmet = require('helmet');

const healthRouter = require('./routes/health');
const messagesRouter = require('./routes/messages');
const phoneRouter = require('./routes/phone');

const app = express();

app.use(helmet());

app.use(express.json({ limit: '16kb' }));

app.use(healthRouter);
app.use(messagesRouter);
app.use(phoneRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, _req, res, _next) => {

  const detail = process.env.NODE_ENV === 'development' ? err.message : 'Internal server error';
  res.status(500).json({ error: detail });
});

module.exports = app;
