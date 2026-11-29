const { Signup_validation, Login_Validation } = require('../Middleware/Validate');
const httpMocks = require('node-mocks-http');

describe('Signup_validation middleware', () => {
  const next = jest.fn();

  beforeEach(() => {
    next.mockClear();
  });

  test('passes valid data to next()', () => {
    const req = httpMocks.createRequest({
      method: 'POST',
      url: '/signup',
      body: { name: 'Alice', email: 'alice@example.com', password: 'secret123' }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.statusCode).toBe(200); // default
  });

  test('rejects missing name', () => {
    const req = httpMocks.createRequest({
      body: { email: 'bob@example.com', password: 'secret123' }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.success).toBe(false);
    expect(data.message).toMatch(/"name" is required/);
    expect(next).not.toHaveBeenCalled();
  });

  test('rejects name too short', () => {
    const req = httpMocks.createRequest({
      body: { name: '', email: 'bob@example.com', password: 'secret123' }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"name" length must be at least 1 characters long/);
  });

  test('rejects invalid email format', () => {
    const req = httpMocks.createRequest({
      body: { name: 'Bob', email: 'not-an-email', password: 'secret123' }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"email" must be a valid email/);
  });

  test('rejects password too long', () => {
    const longPassword = 'a'.repeat(31);
    const req = httpMocks.createRequest({
      body: { name: 'Bob', email: 'bob@example.com', password: longPassword }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"password" length must be less than or equal to 30 characters long/);
  });
});

describe('Login_Validation middleware', () => {
  const next = jest.fn();

  beforeEach(() => {
    next.mockClear();
  });

  test('passes valid data to next()', () => {
    const req = httpMocks.createRequest({
      body: { email: 'carol@example.com', password: 'mypassword' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.statusCode).toBe(200);
  });

  test('rejects missing password', () => {
    const req = httpMocks.createRequest({
      body: { email: 'carol@example.com' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"password" is required/);
    expect(next).not.toHaveBeenCalled();
  });

  test('rejects invalid email format', () => {
    const req = httpMocks.createRequest({
      body: { email: 'bad-email', password: 'pass123' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"email" must be a valid email/);
  });

  test('rejects password too short', () => {
    const req = httpMocks.createRequest({
      body: { email: 'dave@example.com', password: '123' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"password" length must be at least 5 characters long/);
  });

  test('error message is a string (fixed bug)', () => {
    const req = httpMocks.createRequest({
      body: { email: 'eve@example.com', password: '123' } // password too short
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    const data = res._getJSONData();
    expect(typeof data.message).toBe('string');
    expect(data.message).toMatch(/"password" length must be at least 5 characters long/);
  });
});