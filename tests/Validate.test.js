const { Signup_validation, Login_Validation } = require('../Middleware/Validate');
const httpMocks = require('node-mocks-http');

describe('Signup_validation middleware', () => {
  const next = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('passes when body is valid', () => {
    const req = httpMocks.createRequest({
      body: { name: 'Alice', email: 'alice@example.com', password: 'secret123' }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.statusCode).toBe(200);
  });

  test('fails when name is too short', () => {
    const req = httpMocks.createRequest({
      body: { name: '', email: 'bob@example.com', password: 'secret123' }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.success).toBe(false);
    expect(data.message).toMatch(/"name" is not allowed to be empty/);
  });

  test('fails when email is invalid', () => {
    const req = httpMocks.createRequest({
      body: { name: 'Charlie', email: 'not-an-email', password: 'secret123' }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"email" must be a valid email/);
  });

  test('fails when password is too long', () => {
    const longPassword = 'a'.repeat(31);
    const req = httpMocks.createRequest({
      body: { name: 'Dana', email: 'dana@example.com', password: longPassword }
    });
    const res = httpMocks.createResponse();

    Signup_validation(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"password" length must be less than or equal to 30 characters long/);
  });
});

describe('Login_Validation middleware', () => {
  const next = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('passes when body is valid', () => {
    const req = httpMocks.createRequest({
      body: { email: 'eve@example.com', password: 'mypassword' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.statusCode).toBe(200);
  });

  test('fails when email is missing', () => {
    const req = httpMocks.createRequest({
      body: { password: 'mypassword' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"email" is required/);
  });

  test('fails when password is too short', () => {
    const req = httpMocks.createRequest({
      body: { email: 'frank@example.com', password: '123' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    const data = res._getJSONData();
    expect(data.message).toMatch(/"password" length must be at least 5 characters long/);
  });

  test('returns error.message string (fixed bug)', () => {
    const req = httpMocks.createRequest({
      body: { email: 'invalid-email', password: '12345' }
    });
    const res = httpMocks.createResponse();

    Login_Validation(req, res, next);

    const data = res._getJSONData();
    expect(typeof data.message).toBe('string');
    expect(data.message).toMatch(/"email" must be a valid email/);
  });
});