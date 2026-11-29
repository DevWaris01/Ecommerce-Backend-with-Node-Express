const { sendMessage, getAllMessages } = require("../Controller/MessageContoller");
const MessageModel = require("../Models/MessageSchema");

jest.mock("../Models/MessageSchema");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("MessageController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("sendMessage", () => {
    it("should send message successfully when all required fields are present", async () => {
      const req = {
        body: { name: "John", email: "john@example.com", subject: "Hi", message: "Hello" },
      };
      const res = mockRes();

      const createdDoc = { _id: "123", ...req.body };
      MessageModel.create.mockResolvedValue(createdDoc);

      await sendMessage(req, res);

      expect(MessageModel.create).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Message sent successfully!",
        data: createdDoc,
      });
    });

    it("should return 400 when required fields are missing", async () => {
      const req = { body: { name: "John", email: "" } };
      const res = mockRes();

      await sendMessage(req, res);

      expect(MessageModel.create).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Name, email, and message are required.",
      });
    });

    it("should return 500 on internal error", async () => {
      const req = { body: { name: "John", email: "john@example.com", message: "Hi" } };
      const res = mockRes();

      MessageModel.create.mockRejectedValue(new Error("DB error"));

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
      const req = { user: { role: "admin" } };
      const res = mockRes();

      const messages = [
        { _id: "1", message: "msg1" },
        { _id: "2", message: "msg2" },
      ];
      MessageModel.find.mockResolvedValue(messages);

      await getAllMessages(req, res);

      expect(MessageModel.find).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: messages.length,
        messages,
      });
    });

    it("should forbid non-admin users", async () => {
      const req = { user: { role: "user" } };
      const res = mockRes();

      await getAllMessages(req, res);

      expect(MessageModel.find).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Only admin can access the message.",
      });
    });

    it("should return 500 on internal error", async () => {
      const req = { user: { role: "admin" } };
      const res = mockRes();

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