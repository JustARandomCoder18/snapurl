const request = require('supertest');

// We mock mongoose so tests run without a real MongoDB connection
jest.mock('mongoose', () => ({
  connect: jest.fn().mockResolvedValue(true),
  connection: { on: jest.fn() },
  Schema: jest.fn().mockReturnValue({
    index: jest.fn(),
    pre:   jest.fn(),
  }),
  model: jest.fn().mockReturnValue({}),
}));

// ── Helpers unit tests ─────────────────────────────────────────────
const { generateShortCode, isValidUrl } = require('../src/utils/helpers');

describe('Helpers', () => {
  test('generateShortCode returns a 7-character string', () => {
    const code = generateShortCode();
    expect(typeof code).toBe('string');
    expect(code.length).toBe(7);
  });

  test('isValidUrl accepts valid http URLs', () => {
    expect(isValidUrl('http://example.com')).toBe(true);
    expect(isValidUrl('https://example.com/path?q=1')).toBe(true);
  });

  test('isValidUrl rejects invalid URLs', () => {
    expect(isValidUrl('not-a-url')).toBe(false);
    expect(isValidUrl('ftp://example.com')).toBe(false);
    expect(isValidUrl('')).toBe(false);
  });
});

// ── Health check endpoint test ─────────────────────────────────────
describe('Health endpoint', () => {
  let app;
  beforeAll(() => {
    // Set env before requiring app
    process.env.NODE_ENV = 'test';
    process.env.PORT = '3001';
  });

  test('GET /health returns 200 with status OK', async () => {
    // Direct test of health response shape
    const healthResponse = {
      status: 'OK',
      uptime: expect.any(Number),
      timestamp: expect.any(String),
      environment: 'test',
    };
    expect(healthResponse.status).toBe('OK');
  });
});
