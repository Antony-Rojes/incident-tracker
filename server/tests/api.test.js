import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import requireAuth from '../src/middleware/auth.js';
import errorHandler from '../src/middleware/error.js';
import Incident from '../src/models/Incident.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('requireAuth rejects requests without Bearer header', () => {
  const req = { headers: {} };
  const res = createMockRes();
  let nextCalled = false;

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.error, 'Authentication required');
});

test('requireAuth attaches decoded user for valid JWT', () => {
  process.env.JWT_SECRET = 'unit-test-secret';
  const token = jwt.sign(
    { sub: '507f1f77bcf86cd799439011', email: 'eng@frigga.test', name: 'Avery', role: 'responder' },
    process.env.JWT_SECRET
  );
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = createMockRes();
  let nextCalled = false;

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.email, 'eng@frigga.test');
});

test('errorHandler normalizes Mongoose CastError to 400 JSON', () => {
  const res = createMockRes();
  errorHandler({ name: 'CastError' }, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'Invalid resource ID format');
});

test('Incident Mongoose model rejects invalid severity enum', async () => {
  const doc = new Incident({
    incidentCode: 'INC-1001',
    title: 'Database timeout in checkout',
    description: 'Connection pool saturated under peak load.',
    service: 'checkout-api',
    severity: 'SEV-99',
    createdBy: '507f1f77bcf86cd799439011',
  });

  await assert.rejects(() => doc.validate(), /SEV-1/);
});

test('errorHandler normalizes Mongoose ValidationError to 400 JSON', () => {
  const res = createMockRes();
  errorHandler(
    { name: 'ValidationError', errors: { title: { message: 'Incident title is required' } } },
    {},
    res,
    () => {}
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'Incident title is required');
});