const { Signup, Login } = require('../Controller/AuthRouter');
const { UserModel } = require('../Models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

jest.mock('../Models/User');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

describe('AuthRouter', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    jest.clearAllMocks();
  });

  describe('Signup', () => {
    test('creates user when email not taken', async () => {
      req.body = { name: 'Alice', email: 'alice@example.com', password: 'pass', role: 'user' };
      UserModel.findOne.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue('hashed');
      UserModel.prototype.save.mockResolvedValue();

      await Signup(req, res);

      expect(UserModel.findOne).toHaveBeenCalledWith({ email: 'alice@example.com' });
      expect(bcrypt.hash).toHaveBeenCalledWith('pass', 10);
      expect(UserModel.prototype.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'User Created Successfully.'
      });
    });

    test('returns 409 when user already exists', async () => {
      req.body = { email: 'bob@example.com' };
      UserModel.findOne.mockResolvedValue({});

      await Signup(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'User already found.Login now'
      });
    });

    test('handles internal error', async () => {
      req.body = { email: 'error@example.com' };
      UserModel.findOne.mockRejectedValue(new Error('db'));

      await Signup(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal Server Error. Try again later'
      });
    });
  });

  describe('Login', () => {
    test('logs in successfully and returns token', async () => {
      req.body = { email: 'charlie@example.com', password: 'secret', role: 'admin' };
      const fakeUser = { _id: '123', email: 'charlie@example.com', password: 'hashed', role: 'admin' };
      UserModel.findOne.mockResolvedValue(fakeUser);
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('token123');

      await Login(req, res);

      expect(UserModel.findOne).toHaveBeenCalledWith({ email: 'charlie@example.com' });
      expect(bcrypt.compare).toHaveBeenCalledWith('secret', 'hashed');
      expect(jwt.sign).toHaveBeenCalledWith(
        { email: fakeUser.email, _id: fakeUser._id, role: fakeUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        token: 'token123',
        email: 'charlie@example.com'
      });
    });

    test('returns 409 when user not found', async () => {
      req.body = { email: 'nonexistent@example.com' };
      UserModel.findOne.mockResolvedValue(null);

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid Credentials, Try with some diffrent account.'
      });
    });

    test('returns 401 when password mismatch', async () => {
      req.body = { email: 'dave@example.com', password: 'wrong' };
      UserModel.findOne.mockResolvedValue({ password: 'hashed' });
      bcrypt.compare.mockResolvedValue(false);

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid Credentials, Try with some diffrent account.'
      });
    });

    test('handles internal error', async () => {
      req.body = { email: 'error@example.com' };
      UserModel.findOne.mockRejectedValue(new Error('db'));

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal Server Error. Try again later'
      });
    });
  });
});