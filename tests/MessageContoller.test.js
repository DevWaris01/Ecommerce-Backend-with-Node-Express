const { sendMessage, getAllMessages } = require("../Controller/MessageContoller");
const MessageModel = require("../Models/MessageSchema");

jest.mock("../Models/MessageSchema");

describe("MessageController", () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, user: { role: "admin" } };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe("sendMessage", () => {
    it("should send message successfully when all required fields are present", async () => {
      const mockMessage = { _id: "123", name: "John", email: "john@example.com", subject: "Hi", message: "Hello" };
      MessageModel.create.mockResolvedValue(mockMessage);

      req.body = { name: "John", email: "john@example.com", subject: "Hi", message: "Hello" };

      await sendMessage(req, res);

      expect(MessageModel.create).toHaveBeenCalledWith({
        name: "John",
        email: "john@example.com",
        subject: "Hi",
        message: "Hello",
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Message sent successfully!",
        data: mockMessage,
      });
    });

    it("should return 400 when required fields are missing", async () => {
      req.body = { name: "John", email: "john@example.com" }; // missing message

      await sendMessage(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Name, email, and message are required.",
      });
      expect(MessageModel.create).not.toHaveBeenCalled();
    });

    it("should handle errors and return 500", async () => {
      MessageModel.create.mockRejectedValue(new Error("DB error"));
      req.body = { name: "John", email: "john@example.com", message: "Hello" };

      await sendMessage(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Internal Server Error. Try again later.",
      });
    });
  });

  describe("getAllMessages", () => {
    it("should return messages for admin user", async () => {
      const mockMessages = [
        { _id: "1", message: "msg1" },
        { _id: "2", message: "msg2" },
      ];
      MessageModel.find.mockResolvedValue(mockMessages);

      await getAllMessages(req, res);

      expect(MessageModel.find).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 2,
        messages: mockMessages,
      });
    });

    it("should return 403 for non-admin users", async () => {
      req.user.role = "user";

      await getAllMessages(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Only admin can access the message.",
      });
      expect(MessageModel.find).not.toHaveBeenCalled();
    });

    it("should handle errors and return 500", async () => {
      MessageModel.find.mockRejectedValue(new Error("DB error"));

      await getAllMessages(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Internal Server Error. Try again later.",
      });
    });
  });
});