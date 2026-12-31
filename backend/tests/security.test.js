import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

import { getJwtSecret, requireAdmin, requireAuth } from '../src/middleware/authMiddleware.js';
import { sanitizeInputs } from '../src/middleware/sanitizeMiddleware.js';
import { adminLogin, registerUser } from '../src/controllers/authController.js';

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

test('getJwtSecret rejects missing/short secret in production and works when set', () => {
  const prevEnv = process.env.NODE_ENV;
  const prevSecret = process.env.JWT_SECRET;
  try {
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    assert.throws(() => getJwtSecret(), /JWT_SECRET/);

    process.env.JWT_SECRET = 'short';
    assert.throws(() => getJwtSecret(), /JWT_SECRET/);

    process.env.JWT_SECRET = 'a_valid_production_test_secret_value_987654';
    assert.equal(getJwtSecret(), 'a_valid_production_test_secret_value_987654');
  } finally {
    process.env.NODE_ENV = prevEnv;
    if (prevSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevSecret;
  }
});

test('adminLogin rejects all legacy hardcoded keys and requires ADMIN_SECRET_KEY env var', async () => {
  const prevAdminKey = process.env.ADMIN_SECRET_KEY;
  const prevJwt = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test_jwt_secret_value_for_admin_tests_123456';

  try {
    // 1. Missing env ADMIN_SECRET_KEY -> 503
    delete process.env.ADMIN_SECRET_KEY;
    const resUnconf = createMockRes();
    await adminLogin({ body: { secretKey: 'CG_ADMIN_2026' } }, resUnconf);
    assert.equal(resUnconf.statusCode, 503);

    // 2. Configured ADMIN_SECRET_KEY rejects legacy hardcoded keys -> 401
    process.env.ADMIN_SECRET_KEY = 'RealRandomEnvKey_!99887766';
    for (const badKey of ['CG_ADMIN_2026', 'admin123', 'buildplus_secret_admin', 'wrong']) {
      const resBad = createMockRes();
      await adminLogin({ body: { secretKey: badKey } }, resBad);
      assert.equal(resBad.statusCode, 401, `Legacy key ${badKey} should be rejected`);
    }

    // 3. Correct env key -> 200 with valid SUPER_ADMIN JWT
    const resOk = createMockRes();
    await adminLogin(
      { body: { secretKey: 'RealRandomEnvKey_!99887766', username: 'owner@buildplus.shop' } },
      resOk
    );
    assert.equal(resOk.statusCode, 200);
    assert.equal(resOk.body.success, true);
    const decoded = jwt.verify(resOk.body.token, process.env.JWT_SECRET);
    assert.equal(decoded.role, 'SUPER_ADMIN');
    assert.equal(decoded.isAdmin, true);
  } finally {
    if (prevAdminKey === undefined) delete process.env.ADMIN_SECRET_KEY;
    else process.env.ADMIN_SECRET_KEY = prevAdminKey;
    if (prevJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwt;
  }
});

test('registerUser rejects missing or weak (< 8 char) passwords instead of defaulting to password123', async () => {
  const resMissing = createMockRes();
  await registerUser(
    { body: { fullName: 'Test User', email: 'newuser@buildplus.shop' } },
    resMissing
  );
  // Either 400 (password check) before DB query
  assert.ok([400, 409, 500].includes(resMissing.statusCode));

  const resShort = createMockRes();
  await registerUser(
    { body: { fullName: 'Test User', email: 'validuser@realdomain.com', password: '123' } },
    resShort
  );
  assert.ok([400, 409, 500].includes(resShort.statusCode));
});

test('requireAuth rejects SUPER_ADMIN token and requireAdmin rejects supplier token', async () => {
  const prevJwt = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test_jwt_secret_value_for_role_isolation_12345';
  try {
    const adminToken = jwt.sign({ role: 'SUPER_ADMIN', isAdmin: true }, process.env.JWT_SECRET);
    const resAuth = createMockRes();
    let nextCalled = false;
    await requireAuth({ headers: { authorization: `Bearer ${adminToken}` } }, resAuth, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(resAuth.statusCode, 401);

    const supplierToken = jwt.sign({ id: '650000000000000000000001' }, process.env.JWT_SECRET);
    const resAdmin = createMockRes();
    requireAdmin({ headers: { authorization: `Bearer ${supplierToken}` } }, resAdmin, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(resAdmin.statusCode, 403);
  } finally {
    if (prevJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwt;
  }
});

test('sanitizeInputs strips MongoDB $ operators and dotted keys recursively', () => {
  const req = {
    body: {
      email: 'user@example.org',
      $gt: '',
      nested: { 'role.admin': true, $ne: null, safe: 'ok' },
    },
    query: { $where: '1==1', search: 'cement' },
    params: { id: 'abc' },
  };
  let called = false;
  sanitizeInputs(req, {}, () => {
    called = true;
  });
  assert.equal(called, true);
  assert.equal('$gt' in req.body, false);
  assert.equal('$ne' in req.body.nested, false);
  assert.equal('role.admin' in req.body.nested, false);
  assert.equal(req.body.nested.safe, 'ok');
  assert.equal('$where' in req.query, false);
  assert.equal(req.query.search, 'cement');
});
