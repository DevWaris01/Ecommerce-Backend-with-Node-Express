const { CreateProduct, GetallProduct, GetSingleProduct, UpdateProduct, deleteProduct } = require('../Controller/ProductController');
const { ProductModel } = require('../Models/Products');
const cloudinary = require('../Config/cloudinary');

jest.mock('../Models/Products');
jest.mock('../Config/cloudinary');

describe('ProductController', () => {
  const mockRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CreateProduct', () => {
    it('should return 403 for non-admin', async () => {
      const req = { user: { role: 'user' }, body: {}, file: {} };
      const res = mockRes();

      await CreateProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Access denied. Only admins can create products.',
      });
    });

    it('should return 400 when image missing', async () => {
      const req = { user: { role: 'admin' }, body: {}, file: null };
      const res = mockRes();

      await CreateProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Product image is required.',
      });
    });

    it('should create product and return 201', async () => {
      const mockProduct = { _id: '123', title: 'Test', save: jest.fn().mockResolvedValue(true) };
      ProductModel.mockImplementation(() => mockProduct);
      cloudinary.uploader.upload = jest.fn().mockResolvedValue({ secure_url: 'http://img' });

      const req = {
        user: { role: 'admin', _id: 'adminId' },
        body: { title: 'Test', description: 'Desc', price: 10, category: 'Cat' },
        file: { path: 'path/to/file' },
      };
      const res = mockRes();

      await CreateProduct(req, res);

      expect(cloudinary.uploader.upload).toHaveBeenCalledWith('path/to/file', { folder: 'ecommerce-products' });
      expect(mockProduct.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Post has been created Successfully.',
        new_product: mockProduct,
      });
    });
  });

  describe('GetallProduct', () => {
    it('should return 404 when no products', async () => {
      ProductModel.find = jest.fn().mockResolvedValue([]);
      const req = {};
      const res = mockRes();

      await GetallProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'No Product Found.',
      });
    });

    it('should return 200 with products', async () => {
      const products = [{ _id: '1' }, { _id: '2' }];
      ProductModel.find = jest.fn().mockResolvedValue(products);
      const req = {};
      const res = mockRes();

      await GetallProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        products,
      });
    });
  });

  describe('GetSingleProduct', () => {
    it('should return 404 when product not found', async () => {
      ProductModel.findById = jest.fn().mockResolvedValue(null);
      const req = { params: { id: 'abc' } };
      const res = mockRes();

      await GetSingleProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'No product found.Try some other products',
      });
    });

    it('should return 200 with product', async () => {
      const product = { _id: 'abc', title: 'Test' };
      ProductModel.findById = jest.fn().mockResolvedValue(product);
      const req = { params: { id: 'abc' } };
      const res = mockRes();

      await GetSingleProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        product,
      });
    });
  });

  describe('UpdateProduct', () => {
    it('should return 403 for non-admin', async () => {
      const req = { user: { role: 'user' }, params: { id: '1' } };
      const res = mockRes();

      await UpdateProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Only admin can make or update the products',
      });
    });

    it('should return 404 when product not found', async () => {
      ProductModel.findById = jest.fn().mockResolvedValue(null);
      const req = { user: { role: 'admin', _id: 'adminId' }, params: { id: '1' } };
      const res = mockRes();

      await UpdateProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'No Product Found.',
      });
    });

    it('should return 400 when image missing', async () => {
      const product = { _id: '1' };
      ProductModel.findById = jest.fn().mockResolvedValue(product);
      const req = { user: { role: 'admin', _id: 'adminId' }, params: { id: '1' }, body: {}, file: null };
      const res = mockRes();

      await UpdateProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Product image is required',
      });
    });

    it('should update product and return 200', async () => {
      const product = { _id: '1' };
      ProductModel.findById = jest.fn().mockResolvedValue(product);
      ProductModel.findByIdAndUpdate = jest.fn().mockResolvedValue({ _id: '1', title: 'New' });
      cloudinary.uploader.upload = jest.fn().mockResolvedValue({ secure_url: 'http://img' });

      const req = {
        user: { role: 'admin', _id: 'adminId' },
        params: { id: '1' },
        body: { title: 'New', description: 'D', price: 20, category: 'C' },
        file: { path: 'path' },
      };
      const res = mockRes();

      await UpdateProduct(req, res);

      expect(cloudinary.uploader.upload).toHaveBeenCalledWith('path', { folder: 'ecommerce-products' });
      expect(ProductModel.findByIdAndUpdate).toHaveBeenCalledWith('1', {
        title: 'New',
        description: 'D',
        price: 20,
        category: 'C',
        image: 'http://img',
        created_by: 'adminId',
      }, { new: true });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Product has been updated successfully.',
        product: { _id: '1', title: 'New' },
      });
    });
  });

  describe('deleteProduct', () => {
    it('should return 403 for non-admin', async () => {
      const req = { user: { role: 'user' }, params: { id: '1' } };
      const res = mockRes();

      await deleteProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Only admin can create delete the Product',
      });
    });

    it('should return 404 when product not found', async () => {
      ProductModel.findById = jest.fn().mockResolvedValue(null);
      const req = { user: { role: 'admin' }, params: { id: '1' } };
      const res = mockRes();

      await deleteProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'No Record Found',
      });
    });

    it('should delete product and return 200', async () => {
      const product = { _id: '1' };
      ProductModel.findById = jest.fn().mockResolvedValue(product);
      ProductModel.findByIdAndDelete = jest.fn().mockResolvedValue(product);
      const req = { user: { role: 'admin' }, params: { id: '1' } };
      const res = mockRes();

      await deleteProduct(req, res);

      expect(ProductModel.findByIdAndDelete).toHaveBeenCalledWith('1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Product has beend deleted',
        delete_product: product,
      });
    });
  });
});