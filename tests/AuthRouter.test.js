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
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('Signup', () => {
    it('creates a new user when email is not taken', async () => {
      req.body = { name: 'Alice', email: 'alice@example.com', password: 'pass', role: 'user' };
      UserModel.findOne.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue('hashed');
      const mockSave = jest.fn().mockResolvedValue();
      UserModel.mockImplementation(() => ({ save: mockSave }));

      await Signup(req, res);

      expect(UserModel.findOne).toHaveBeenCalledWith({ email: 'alice@example.com' });
      expect(bcrypt.hash).toHaveBeenCalledWith('pass', 10);
      expect(mockSave).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'User Created Successfully.',
      });
    });

    it('returns 409 if user already exists', async () => {
      req.body = { email: 'bob@example.com' };
      UserModel.findOne.mockResolvedValue({});

      await Signup(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'User already found.Login now',
      });
    });

    it('handles internal errors', async () => {
      req.body = { email: 'error@example.com' };
      UserModel.findOne.mockRejectedValue(new Error('db error'));

      await Signup(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal Server Error. Try again later',
      });
    });
  });

  describe('Login', () => {
    beforeEach(() => {
      process.env.JWT_SECRET = 'secret';
    });

    it('logs in successfully and returns token', async () => {
      req.body = { email: 'charlie@example.com', password: 'mypwd', role: 'user' };
      const user = { _id: '123', email: 'charlie@example.com', name: 'Charlie', role: 'user', password: 'hashed' };
      UserModel.findOne.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('token123');

      await Login(req, res);

      expect(UserModel.findOne).toHaveBeenCalledWith({ email: 'charlie@example.com' });
      expect(bcrypt.compare).toHaveBeenCalledWith('mypwd', 'hashed');
      expect(jwt.sign).toHaveBeenCalledWith(
        { email: 'charlie@example.com', _id: '123', role: 'user' },
        'secret',
        { expiresIn: '24h' }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        token: 'token123',
        name: 'Charlie',
        email: 'charlie@example.com',
      });
    });

    it('returns 409 when user not found', async () => {
      req.body = { email: 'nonexistent@example.com', password: 'pwd' };
      UserModel.findOne.mockResolvedValue(null);

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid Credentials, Try with some diffrent account.',
      });
    });

    it('returns 401 when password mismatch', async () => {
      req.body = { email: 'dave@example.com', password: 'wrong' };
      const user = { password: 'hashed' };
      UserModel.findOne.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(false);

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid Credentials, Try with some diffrent account.',
      });
    });

    it('throws error if JWT_SECRET missing', async () => {
      delete process.env.JWT_SECRET;
      req.body = { email: 'eve@example.com', password: 'pwd' };
      UserModel.findOne.mockResolvedValue({ password: 'hashed' });
      bcrypt.compare.mockResolvedValue(true);

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internel Server Error. Try again later',
      });
    });

    it('handles internal errors', async () => {
      req.body = { email: 'error@example.com', password: 'pwd' };
      UserModel.findOne.mockRejectedValue(new Error('db error'));

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internel Server Error. Try again later',
      });
    });
  });
});