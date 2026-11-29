const { CreateProduct, GetallProduct, GetSingleProduct, UpdateProduct, deleteProduct } = require('../Controller/ProductController');
const { ProductModel } = require('../Models/Products');
const cloudinary = require('../Config/cloudinary');

jest.mock('../Models/Products');
jest.mock('../Config/cloudinary');

const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('ProductController', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CreateProduct', () => {
    it('should create product when user is admin and file provided', async () => {
      const req = {
        user: { role: 'admin', _id: 'adminId' },
        body: { title: 'Book', description: 'Desc', price: 10, category: 'Books' },
        file: { path: 'path/to/file' }
      };
      const res = mockResponse();
      cloudinary.uploader.upload.mockResolvedValue({ secure_url: 'http://image.url' });
      const mockSave = jest.fn().mockResolvedValue();
      ProductModel.mockImplementation(() => ({ save: mockSave }));
      await CreateProduct(req, res);
      expect(cloudinary.uploader.upload).toHaveBeenCalledWith('path/to/file', { folder: 'ecommerce-products' });
      expect(mockSave).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, new_product: expect.any(Object) }));
    });

    it('should return 403 for non-admin user', async () => {
      const req = { user: { role: 'user' }, body: {}, file: { path: 'file' } };
      const res = mockResponse();
      await CreateProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    it('should return 400 when file missing', async () => {
      const req = { user: { role: 'admin' }, body: {} };
      const res = mockResponse();
      await CreateProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });
  });

  describe('GetallProduct', () => {
    it('should return 200 with products when list not empty', async () => {
      const req = {};
      const res = mockResponse();
      ProductModel.find.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      await GetallProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, products: expect.any(Array) }));
    });

    it('should return 409 when no products found', async () => {
      const req = {};
      const res = mockResponse();
      ProductModel.find.mockResolvedValue([]);
      await GetallProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });
  });

  describe('GetSingleProduct', () => {
    it('should return product when found', async () => {
      const req = { params: { id: '123' } };
      const res = mockResponse();
      ProductModel.findById.mockResolvedValue({ id: '123' });
      await GetSingleProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, product: expect.any(Object) }));
    });

    it('should return 404 when product not found', async () => {
      const req = { params: { id: '123' } };
      const res = mockResponse();
      ProductModel.findById.mockResolvedValue(null);
      await GetSingleProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });
  });

  describe('UpdateProduct', () => {
    it('should update product for admin with file', async () => {
      const req = {
        user: { role: 'admin' },
        params: { id: '123' },
        body: { title: 'New', description: 'Desc', price: 20, category: 'Cat' },
        file: { path: 'file' }
      };
      const res = mockResponse();
      ProductModel.findById.mockResolvedValue({ id: '123' });
      cloudinary.uploader.upload.mockResolvedValue({ secure_url: 'http://new.url' });
      ProductModel.findByIdAndUpdate.mockResolvedValue({ id: '123', title: 'New' });
      await UpdateProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, product: expect.any(Object) }));
    });

    it('should return 403 for non-admin', async () => {
      const req = { user: { role: 'user' }, params: { id: '123' } };
      const res = mockResponse();
      await UpdateProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should return 404 when product not found', async () => {
      const req = { user: { role: 'admin' }, params: { id: '123' } };
      const res = mockResponse();
      ProductModel.findById.mockResolvedValue(null);
      await UpdateProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return 400 when file missing', async () => {
      const req = { user: { role: 'admin' }, params: { id: '123' }, body: {} };
      const res = mockResponse();
      ProductModel.findById.mockResolvedValue({ id: '123' });
      await UpdateProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('deleteProduct', () => {
    it('should delete product for admin', async () => {
      const req = { user: { role: 'admin' }, params: { id: '123' } };
      const res = mockResponse();
      ProductModel.findById.mockResolvedValue({ id: '123' });
      ProductModel.findByIdAndDelete.mockResolvedValue({ id: '123' });
      await deleteProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, delete_product: expect.any(Object) }));
    });

    it('should return 403 for non-admin', async () => {
      const req = { user: { role: 'user' }, params: { id: '123' } };
      const res = mockResponse();
      await deleteProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should return 404 when product not found', async () => {
      const req = { user: { role: 'admin' }, params: { id: '123' } };
      const res = mockResponse();
      ProductModel.findById.mockResolvedValue(null);
      await deleteProduct(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});