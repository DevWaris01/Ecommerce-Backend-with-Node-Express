const request = require('supertest');
const express = require('express');
const msg_router = require('../Router/MessageRouter');

// Mock the controller functions
jest.mock('../Controller/MessageController', () => ({
  sendMessage: jest.fn((req, res) => res.status(201).json({ status: 'sent' })),
  getAllMessages: jest.fn((req, res) => res.status(200).json({ messages: [] })),
}));

// Mock the authentication middleware
jest.mock('../Middleware/Authentication', () => jest.fn((req, res, next) => next()));

describe('MessageRouter', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use(msg_router);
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

  test('GET /all should use authentication middleware and return 200', async () => {
    const response = await request(app).get('/all');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ messages: [] });

    const auth = require('../Middleware/Authentication');
    expect(auth).toHaveBeenCalledTimes(1);
  });

  test('GET /all should fail if authentication middleware rejects', async () => {
    // Replace the auth middleware with one that rejects
    jest.mock('../Middleware/Authentication', () => jest.fn((req, res, next) => res.status(401).json({ error: 'unauthorized' })));
    const newApp = express();
    newApp.use(express.json());
    newApp.use(msg_router);

    const response = await request(newApp).get('/all');
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'unauthorized' });
  });
});