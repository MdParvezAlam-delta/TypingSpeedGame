import { describe, expect, test } from 'bun:test';
import {
  createAuthToken,
  decodeAuthToken,
  hashPassword,
  normalizeUsername,
  validateCredentials,
  verifyPassword,
} from './auth.ts';

describe('auth helpers', () => {
  test('validates registration credentials', () => {
    expect(() => validateCredentials('ab', 'user@example.com', '123456')).toThrow();
    expect(() => validateCredentials('validUser', 'not-an-email', '123456')).toThrow();
    expect(() => validateCredentials('validUser', 'user@example.com', '12345')).toThrow();
    expect(() => validateCredentials('validUser', 'user@example.com', '123456')).not.toThrow();
  });

  test('normalizes usernames', () => {
    expect(normalizeUsername('  playerOne  ')).toBe('playerOne');
  });

  test('hashes and verifies passwords securely', async () => {
    const password = 'supersafe123';
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword('incorrect', hash)).toBe(false);
  });

  test('creates and decodes auth tokens', () => {
    const secret = 'test-secret-key';
    const token = createAuthToken({ id: 7, username: 'alex' }, secret);
    const decoded = decodeAuthToken(token, secret);

    expect(decoded).toEqual({ id: 7, username: 'alex' });
    expect(decodeAuthToken(`${token}broken`, secret)).toBeNull();
  });
});
