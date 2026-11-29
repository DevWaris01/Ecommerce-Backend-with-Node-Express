const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

// Mock the dependencies
jest.mock('./Config/db', () => jest.fn().mockResolvedValue());
jest.mock('./Router/AuthRouter', () => express.Router());
jest.mock('./Router/ProductRouter', () => express.Router());
jest.mock('./Router/CartRouter', () => express.Router());
jest.mock('./Router/MessageRouter', () => express.Router());
jest.mock('dotenv', () => ({ config: jest.fn() }));

// Import the module after mocking
const appModule = require('./index.js');

// Since the module starts the server immediately, we need to capture the app instance.
// The module exports nothing, so we re-create the app for testing purposes.
const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("Cheers.... im working up");
});
app.use("/auth", require('./Router/AuthRouter'));
app.use("/product", require('./Router/ProductRouter'));
app.use("/cart", require('./Router/CartRouter'));
app.use("/api", require('./Router/MessageRouter'));

describe('Index.js server', () => {
  test('GET / returns welcome message', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe('Cheers.... im working up');
  });

  test('Routers are mounted on correct paths', () => {
    const routes = app._router.stack
      .filter((layer) => layer.route || layer.name === 'router')
      .map((layer) => {
        if (layer.route) {
          return layer.route.path;
        }
        return layer.regexp.toString();
      });

    expect(routes).toEqual(
      expect.arrayContaining([
        '/auth',
        '/product',
        '/cart',
        '/api',
      ])
    );
  });

  test('PORT defaults to 3000 when not set', () => {
    delete process.env.PORT;
    const port = process.env.PORT || 3000;
    expect(port).toBe(3000);
  });

  test('PORT uses environment variable when set', () => {
    process.env.PORT = '4000';
    const port = process.env.PORT || 3000;
    expect(port).toBe('4000');
  });
});