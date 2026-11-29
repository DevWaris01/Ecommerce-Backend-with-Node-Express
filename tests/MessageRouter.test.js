const request = require('supertest');
const express = require('express');
const msg_router = require('../Router/MessageRouter');

// Mock the controller functions
jest.mock('../Controller/MessageController', () => ({
  sendMessage: jest.fn((req, res) => res.status(201).json({ status: 'sent' })),
  getAllMessages: jest.fn((req, res) => res.status(200).json({ messages: [] })),
}));

// Mock the authentication middleware
jest.mock('../Middleware/Authentication', () => (req, res, next) => {
  // Simulate a successful authentication
  req.user = { id: 1, name: 'Test User' };
  next();
});

describe('MessageRouter', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/', msg_router);
  });

  test('POST /send should call sendMessage and return 201', async () => {
    const response = await request(app)
      .post('/send')
      .send({ text: 'Hello' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ status: 'sent' });
    const { sendMessage } = require('../Controller/MessageController');
    expect(sendMessage).toHaveBeenCalledTimes(1);
  });

  test('GET /all should call authentication and getAllMessages', async () => {
    const response = await request(app).get('/all');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ messages: [] });

    const { getAllMessages } = require('../Controller/MessageController');
    expect(getAllMessages).toHaveBeenCalledTimes(1);
  });

  test('GET /all should reject if authentication fails', async () => {
    // Override the authentication mock to simulate failure
    jest.mock('../Middleware/Authentication', () => (req, res, next) => {
      res.status(401).json({ error: 'Unauthorized' });
    });

    // Re-require the router to pick up the new mock
    const newRouter = require('../Router/MessageRouter');
    const newApp = express();
    newApp.use(express.json());
    newApp.use('/', newRouter);

    const response = await request(newApp).get('/all');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Unauthorized' });
  });
});