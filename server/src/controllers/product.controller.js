const {
  listProducts, getProduct, createNewProduct,
  updateExistingProduct, removeProduct, getBrands,
} = require('../services/product.service');
const { asyncHandler, sendSuccess } = require('../utils/helpers');

const index = asyncHandler(async (req, res) => {
  const result = await listProducts(req.query);
  sendSuccess(res, result, 'Products retrieved');
});

const adminIndex = asyncHandler(async (req, res) => {
  // Only fetch products belonging to this admin
  const query = { ...req.query, admin_id: req.admin.id };
  const result = await listProducts(query);
  sendSuccess(res, result, 'Products retrieved for admin');
});

const show = asyncHandler(async (req, res) => {
  const product = await getProduct(req.params.id);
  sendSuccess(res, { product }, 'Product retrieved');
});

const create = asyncHandler(async (req, res) => {
  if (req.file && !process.env.CLOUDINARY_CLOUD_NAME) {
    req.file.path = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  }
  const productData = { ...req.body, admin_id: req.admin.id };
  const product = await createNewProduct(productData, req.file);
  sendSuccess(res, { product }, 'Product created', 201);
});

const update = asyncHandler(async (req, res) => {
  if (req.file && !process.env.CLOUDINARY_CLOUD_NAME) {
    req.file.path = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  }
  const product = await updateExistingProduct(req.params.id, req.body, req.file);
  sendSuccess(res, { product }, 'Product updated');
});

const remove = asyncHandler(async (req, res) => {
  await removeProduct(req.params.id);
  sendSuccess(res, null, 'Product deleted');
});

const brands = asyncHandler(async (req, res) => {
  const data = await getBrands();
  sendSuccess(res, { brands: data }, 'Brands retrieved');
});

module.exports = { index, adminIndex, show, create, update, remove, brands };
