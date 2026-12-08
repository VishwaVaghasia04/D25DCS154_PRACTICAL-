const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const calculateCharge = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const validateParcel = require('../middleware/validateParcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const errorHandler = require('../middleware/errorHandler');
const notFound = require('../middleware/notFound');
const parcelEvents = require('../events/parcelEvents');
const registerNotificationListeners = require('../listeners/notificationListener');
const { FLOW } = require('../controllers/parcelController');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    headersSent: false,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      this.headersSent = true;
      return this;
    }
  };
}

test('calculateCharge computes exact standard and express charges', () => {
  assert.equal(calculateCharge(2, 'express'), 135);
  assert.equal(calculateCharge(2, 'standard'), 90);
  assert.equal(calculateCharge(0.1, 'standard'), 52);
  assert.equal(calculateCharge(1.25, 'express'), 113);
  assert.throws(() => calculateCharge(0, 'standard'));
  assert.throws(() => calculateCharge(31, 'express'));
  assert.throws(() => calculateCharge(2, 'overnight'));
});

test('generateTrackingId returns SP-prefixed unique tracking IDs', () => {
  const ids = new Set();
  for (let i = 0; i < 500; i += 1) {
    const id = generateTrackingId();
    assert.match(id, /^SP\d{13,}$/);
    ids.add(id);
  }
  assert.equal(ids.size, 500);
});

test('validateParcel rejects invalid payloads with 400 and passes valid payloads', () => {
  const badRes = createMockRes();
  let nextCalled = false;
  validateParcel(
    { body: { originHubId: '', destinationCity: '   ', weightKg: 50, serviceType: 'vip' } },
    badRes,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, false);
  assert.equal(badRes.statusCode, 400);
  assert.ok(Array.isArray(badRes.body.errors) && badRes.body.errors.length === 4);

  const goodRes = createMockRes();
  validateParcel(
    { body: { originHubId: '507f1f77bcf86cd799439011', destinationCity: 'Mumbai', weightKg: 2, serviceType: 'express' } },
    goodRes,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, true);
});

test('authGuard and authorize enforce Bearer JWT and roles', () => {
  process.env.JWT_SECRET = 'unit_test_secret_only';

  const missingRes = createMockRes();
  authGuard({ headers: {} }, missingRes, () => {});
  assert.equal(missingRes.statusCode, 401);

  const invalidRes = createMockRes();
  authGuard({ headers: { authorization: 'Bearer bad.token.value' } }, invalidRes, () => {});
  assert.equal(invalidRes.statusCode, 401);

  const token = jwt.sign({ id: 'u1', role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const okRes = createMockRes();
  let passed = false;
  authGuard(req, okRes, () => {
    passed = true;
  });
  assert.equal(passed, true);
  assert.deepEqual(req.user, { id: 'u1', role: 'customer' });

  const forbiddenRes = createMockRes();
  let rolePassed = false;
  authorize('agent')(req, forbiddenRes, () => {
    rolePassed = true;
  });
  assert.equal(rolePassed, false);
  assert.equal(forbiddenRes.statusCode, 403);
});

test('errorHandler maps Mongoose and generic errors cleanly without stack leaks', () => {
  const valRes = createMockRes();
  errorHandler({ name: 'ValidationError', errors: { weightKg: { message: 'Invalid weight' } } }, {}, valRes, () => {});
  assert.equal(valRes.statusCode, 400);
  assert.equal(valRes.body.message, 'Invalid weight');

  const dupRes = createMockRes();
  errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, dupRes, () => {});
  assert.equal(dupRes.statusCode, 409);

  const castRes = createMockRes();
  errorHandler({ name: 'CastError', path: '_id' }, {}, castRes, () => {});
  assert.equal(castRes.statusCode, 400);

  const errRes = createMockRes();
  errorHandler(new Error('sensitive db string'), {}, errRes, () => {});
  assert.equal(errRes.statusCode, 500);
  assert.equal(errRes.body.message, 'Internal server error.');
  assert.equal(errRes.body.stack, undefined);

  const nfRes = createMockRes();
  notFound({ method: 'GET', originalUrl: '/api/v1/unknown' }, nfRes, () => {});
  assert.equal(nfRes.statusCode, 404);
});

test('FLOW order and non-blocking parcel-booked EventEmitter work as required', async () => {
  assert.deepEqual(FLOW, ['booked', 'in-transit', 'out-for-delivery', 'delivered']);

  registerNotificationListeners();
  const t0 = Date.now();
  parcelEvents.emit('parcel-booked', {
    trackingId: 'SP_TEST_1001',
    destinationCity: 'Surat',
    customerEmail: 'test@example.com'
  });
  const emitElapsed = Date.now() - t0;
  assert.ok(emitElapsed < 100, `Expected non-blocking emit, took ${emitElapsed}ms`);

  // Wait for background timer so test runner exits cleanly after listener completes
  await new Promise((r) => setTimeout(r, 2100));
});
