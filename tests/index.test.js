const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

// Mock the dependencies
jest.mock('./Config/db', () => jest.fn());
jest.mock('./Router/AuthRouter', () => express.Router());
jest.mock('./Router/ProductRouter', () => express.Router());
jest.mock('./Router/CartRouter', () => express.Router());
jest.mock('./Router/MessageRouter', () => express.Router());

// Capture console.log output
const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

let app;
let server;
let connectDBMock;

// Helper to load the app after mocks are set
function loadApp() {
  // Clear previous module cache to reload fresh instance
  jest.resetModules();
  const index = require('./index');
  // The module itself starts listening; we capture the server instance
  server = index.server; // expose server for cleanup
  app = index.app; // expose app for testing
}

describe('Index.js', () => {
  beforeAll(() => {
    // Replace ConnectDB with a mock that records call order
    connectDBMock = require('./Config/db');
    connectDBMock.mockImplementation(() => {});
  });

  afterAll(() => {
    consoleSpy.mockRestore();
    if (server && server.close) server.close();
  });

  test('should respond to GET / with correct message', async () => {
    loadApp();
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe('Cheers.... im working up');
  });

  test('should use default port when PORT env not set', () => {
    delete process.env.PORT;
    loadApp();
    expect(consoleSpy).toHaveBeenCalledWith('App is running on 3000');
  });

  test('should use PORT env when set', () => {
    process.env.PORT = '4000';
    loadApp();
    expect(consoleSpy).toHaveBeenCalledWith('App is running on 4000');
  });

  test('ConnectDB should be called before server starts listening', () => {
    // Reset mocks
    connectDBMock.mockClear();
    consoleSpy.mockClear();

    // Spy on app.listen to capture order
    const originalListen = express.Application.prototype.listen;
    const listenSpy = jest.spyOn(express.Application.prototype, 'listen').mockImplementation(function () {
      // Call original to keep behavior
      return originalListen.apply(this, arguments);
    });

    loadApp();

    // ConnectDB should have been called before listen
    expect(connectDBMock).toHaveBeenCalledTimes(1);
    expect(listenSpy).toHaveBeenCalledTimes(1);
    expect(connectDBMock.mock.invocationCallOrder[0]).toBeLessThan(listenSpy.mock.invocationCallOrder[0]);

    listenSpy.mockRestore();
  });
});