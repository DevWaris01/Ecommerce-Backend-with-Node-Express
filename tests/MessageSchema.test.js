const mongoose = require("mongoose");
const MessageModel = require("../Models/MessageSchema");

describe("MessageSchema", () => {
  // Helper to create a valid base payload
  const validPayload = {
    name: "John Doe",
    email: "john@example.com",
    subject: "Hello",
    message: "This is a test message",
  };

  test("valid document passes validation", () => {
    const doc = new MessageModel(validPayload);
    const error = doc.validateSync();
    expect(error).toBeUndefined();
  });

  test("missing required name fails validation", () => {
    const payload = { ...validPayload };
    delete payload.name;
    const doc = new MessageModel(payload);
    const error = doc.validateSync();
    expect(error.errors.name).toBeDefined();
    expect(error.errors.name.message).toBe("Name is required");
  });

  test("missing required email fails validation", () => {
    const payload = { ...validPayload };
    delete payload.email;
    const doc = new MessageModel(payload);
    const error = doc.validateSync();
    expect(error.errors.email).toBeDefined();
    expect(error.errors.email.message).toBe("Email is required");
  });

  test("invalid email format fails validation", () => {
    const payload = { ...validPayload, email: "invalid-email" };
    const doc = new MessageModel(payload);
    const error = doc.validateSync();
    expect(error.errors.email).toBeDefined();
    expect(error.errors.email.message).toBe("Please fill a valid email address");
  });

  test("missing required message fails validation", () => {
    const payload = { ...validPayload };
    delete payload.message;
    const doc = new MessageModel(payload);
    const error = doc.validateSync();
    expect(error.errors.message).toBeDefined();
    expect(error.errors.message.message).toBe("Message content is required");
  });

  test("subject is optional", () => {
    const payload = { ...validPayload };
    delete payload.subject;
    const doc = new MessageModel(payload);
    const error = doc.validateSync();
    expect(error).toBeUndefined();
  });

  test("name and subject are trimmed", () => {
    const payload = {
      ...validPayload,
      name: "  Alice  ",
      subject: "  Greetings  ",
    };
    const doc = new MessageModel(payload);
    const error = doc.validateSync();
    expect(error).toBeUndefined();
    expect(doc.name).toBe("Alice");
    expect(doc.subject).toBe("Greetings");
  });

  test("createdAt defaults to current date", () => {
    const doc = new MessageModel(validPayload);
    const error = doc.validateSync();
    expect(error).toBeUndefined();
    expect(doc.createdAt).toBeInstanceOf(Date);
    const now = Date.now();
    const diff = now - doc.createdAt.getTime();
    expect(diff).toBeLessThan(1000); // within 1 second
  });
});