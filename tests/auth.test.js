'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

process.env.API_KEY = 'test-secret-key-1234';

const { requireApiKey } = require('../src/middleware/auth');

function mockReq(authHeader) {
  return { headers: { authorization: authHeader } };
}

function mockRes() {
  const res = {
    _status: null,
    _body: null,
    status(code) {
      this._status = code;
      return this;
    },
    json(body) {
      this._body = body;
      return this;
    },
  };
  return res;
}

describe('requireApiKey middleware', () => {
  it('calls next() for the correct API key', (t, done) => {
    const req = mockReq('Bearer test-secret-key-1234');
    const res = mockRes();
    requireApiKey(req, res, () => done());
  });

  it('returns 401 for a wrong API key', () => {
    const req = mockReq('Bearer wrong-key');
    const res = mockRes();
    requireApiKey(req, res, () => {
      assert.fail('next() should not be called');
    });
    assert.equal(res._status, 401);
  });

  it('returns 401 when Authorization header is missing', () => {
    const req = mockReq(undefined);
    const res = mockRes();
    requireApiKey(req, res, () => {
      assert.fail('next() should not be called');
    });
    assert.equal(res._status, 401);
  });

  it('returns 401 for empty Bearer token', () => {
    const req = mockReq('Bearer ');
    const res = mockRes();
    requireApiKey(req, res, () => {
      assert.fail('next() should not be called');
    });
    assert.equal(res._status, 401);
  });

  it('returns 401 for non-Bearer scheme', () => {
    const req = mockReq('Basic test-secret-key-1234');
    const res = mockRes();
    requireApiKey(req, res, () => {
      assert.fail('next() should not be called');
    });
    assert.equal(res._status, 401);
  });
});
