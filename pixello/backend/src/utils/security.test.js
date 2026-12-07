import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, comparePassword } from './password.js';
import { signToken, verifyToken, signRefreshToken, verifyRefreshToken } from './jwt.js';

test('password hashes verify without exposing the original password', async () => {
  const password = 'Pixello-Test-Password-2026!';
  const hash = await hashPassword(password);

  assert.notEqual(hash, password);
  assert.equal(await comparePassword(password, hash), true);
  assert.equal(await comparePassword('incorrect-password', hash), false);
});

test('access tokens preserve the authenticated user claims', () => {
  const token = signToken({ id: 42, role: 'customer' });
  const decoded = verifyToken(token);

  assert.equal(decoded.id, 42);
  assert.equal(decoded.role, 'customer');
});

test('refresh tokens use the refresh-token secret and verify successfully', () => {
  const token = signRefreshToken({ id: 42 });
  const decoded = verifyRefreshToken(token);

  assert.equal(decoded.id, 42);
  assert.throws(() => verifyToken(token));
});
