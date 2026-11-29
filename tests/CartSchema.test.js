const mongoose = require("mongoose");
const CartModel = require("../Models/CartSchema");

describe("CartSchema", () => {
  beforeAll(async () => {
    await mongoose.connect("mongodb://127.0.0.1:27017/testdb", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });

  test("should create a cart with default values", async () => {
    const cart = new CartModel({
      user: new mongoose.Types.ObjectId(),
      products: [
        { product: new mongoose.Types.ObjectId(), quantity: 2 },
      ],
    });

    await expect(cart.validate()).resolves.toBeUndefined();
    expect(cart.totalPrice).toBe(0);
    expect(cart.products[0].quantity).toBe(2);
  });

  test("should enforce required user field", async () => {
    const cart = new CartModel({
      products: [{ product: new mongoose.Types.ObjectId(), quantity: 1 }],
    });

    await expect(cart.validate()).rejects.toThrow(
      /Cart validation failed: user: Path `user` is required/
    );
  });

  test("should enforce required product reference", async () => {
    const cart = new CartModel({
      user: new mongoose.Types.ObjectId(),
      products: [{ quantity: 1 }],
    });

    await expect(cart.validate()).rejects.toThrow(
      /Cart validation failed: products.0.product: Path `product` is required/
    );
  });

  test("should enforce minimum quantity of 1", async () => {
    const cart = new CartModel({
      user: new mongoose.Types.ObjectId(),
      products: [{ product: new mongoose.Types.ObjectId(), quantity: 0 }],
    });

    await expect(cart.validate()).rejects.toThrow(
      /Cart validation failed: products.0.quantity: Path `quantity` (0) is less than minimum allowed value (1)/
    );
  });

  test("should set default quantity to 1 when omitted", async () => {
    const cart = new CartModel({
      user: new mongoose.Types.ObjectId(),
      products: [{ product: new mongoose.Types.ObjectId() }],
    });

    await expect(cart.validate()).resolves.toBeUndefined();
    expect(cart.products[0].quantity).toBe(1);
  });

  test("should store correct reference model name for product", () => {
    const productPath = CartModel.schema.path("products.0.product");
    expect(productPath.options.ref).toBe("ProductListing");
  });
});