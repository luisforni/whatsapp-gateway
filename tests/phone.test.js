'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { formatJid, jidToPhone, isE164 } = require('../src/whatsapp/phone');

describe('formatJid', () => {
  it('strips + and appends @s.whatsapp.net', () => {
    assert.equal(formatJid('+5491112345678'), '5491112345678@s.whatsapp.net');
  });

  it('handles numbers without leading +', () => {
    assert.equal(formatJid('5491112345678'), '5491112345678@s.whatsapp.net');
  });
});

describe('jidToPhone', () => {
  it('converts JID to E.164', () => {
    assert.equal(jidToPhone('5491112345678@s.whatsapp.net'), '+5491112345678');
  });
});

describe('isE164', () => {
  it('accepts valid E.164 numbers', () => {
    assert.equal(isE164('+5491112345678'), true);
    assert.equal(isE164('+1234567890'), true);
    assert.equal(isE164('+34911234567'), true);
  });

  it('rejects numbers without leading +', () => {
    assert.equal(isE164('5491112345678'), false);
  });

  it('rejects numbers that are too short', () => {
    assert.equal(isE164('+123456'), false);
  });

  it('rejects numbers with letters', () => {
    assert.equal(isE164('+5491abc5678'), false);
  });

  it('rejects empty string', () => {
    assert.equal(isE164(''), false);
  });

  it('rejects non-string input', () => {
    assert.equal(isE164(null), false);
    assert.equal(isE164(undefined), false);
    assert.equal(isE164(123), false);
  });
});
