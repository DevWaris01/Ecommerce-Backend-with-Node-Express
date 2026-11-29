const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const CartModel = require("../Models/CartSchema");

describe("CartSchema", () => {
  let mongoServer;
  let userId;
  let productId;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri(), {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    // Create dummy ObjectIds for references
    userId = new mongoose.Types.ObjectId();
    productId = new mongoose.Types.ObjectId();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  afterEach(async () => {
    await CartModel.deleteMany({});
  });

  test("creates a cart with required fields and defaults", async () => {
    const cart = await CartModel.create({
      user: userId,
      products: [{ product: productId, quantity: 2 }],
    });

    expect(cart).toBeDefined();
    expect(cart.user.toString()).toBe(userId.toString());
    expect(cart.products).toHaveLength(1);
    expect(cart.products[0].product.toString()).toBe(productId.toString());
    expect(cart.products[0].quantity).toBe(2);
    expect(cart.totalPrice).toBe(0); // default
    expect(cart.createdAt).toBeInstanceOf(Date);
    expect(cart.updatedAt).toBeInstanceOf(Date);
  });

  test("quantity defaults to 1 when omitted", async () => {
    const cart = await CartModel.create({
      user: userId,
      products: [{ product: productId }],
    });

    expect(cart.products[0].quantity).toBe(1);
  });

  test("throws validation error when user is missing", async () => {
    await expect(
      CartModel.create({
        products: [{ product: productId, quantity: 1 }],
      })
    ).rejects.toThrow(mongoose.Error.ValidationError);
  });

  test("throws validation error when product reference is missing", async () => {
    await expect(
      CartModel.create({
        user: userId,
        products: [{ quantity: 1 }],
      })
    ).rejects.toThrow(mongoose.Error.ValidationError);
  });

  test("throws validation error when quantity is less than 1", async () => {
    await expect(
      CartModel.create({
        user: userId,
        products: [{ product: productId, quantity: 0 }],
      })
    ).rejects.toThrow(mongoose.Error.ValidationError);
  });

  test("totalPrice can be set explicitly", async () => {
    const cart = await CartModel.create({
      user: userId,
      products: [{ product: productId, quantity: 3 }],
      totalPrice: 150,
    });

    expect(cart.totalPrice).toBe(150);
  });
});