const {
  getProducts, getProductById, createProduct, updateProduct,
  deleteProduct, addProductImage, getDistinctBrands,
} = require('../db/queries/product.queries');
const { AppError } = require('../utils/helpers');

const listProducts = async (query) => {
  const { page = 1, limit = 12, ...filters } = query;
  const parsedLimit = Math.min(parseInt(limit), 50);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { products, total } = await getProducts({ ...filters, limit: parsedLimit, offset });
  return {
    products,
    pagination: {
      total,
      page: parseInt(page),
      limit: parsedLimit,
      totalPages: Math.ceil(total / parsedLimit),
    },
  };
};

const getProduct = async (id) => {
  const product = await getProductById(id);
  if (!product) throw new AppError('Product not found.', 404);
  return product;
};

const createNewProduct = async (data, file) => {
  if (data.quantity_available !== undefined) {
    const qa = parseInt(data.quantity_available);
    const qt = parseInt(data.quantity_total);
    if (qa > qt) throw new AppError('quantity_available cannot exceed quantity_total.', 400);
  }
  const imageUrl = file ? file.path : data.image_url;
  const product = await createProduct({ ...data, image_url: imageUrl });

  if (file) {
    await addProductImage(product.id, file.path, file.filename);
  }
  return product;
};

const updateExistingProduct = async (id, data, file) => {
  const existing = await getProductById(id);
  if (!existing) throw new AppError('Product not found.', 404);

  if (data.quantity_available !== undefined && data.quantity_total !== undefined) {
    if (parseInt(data.quantity_available) > parseInt(data.quantity_total)) {
      throw new AppError('quantity_available cannot exceed quantity_total.', 400);
    }
  }

  const updateData = { ...data };
  if (file) {
    updateData.image_url = file.path;
    await addProductImage(id, file.path, file.filename);
  }

  const product = await updateProduct(id, updateData);
  return product;
};

const removeProduct = async (id) => {
  const product = await deleteProduct(id);
  if (!product) throw new AppError('Product not found.', 404);
  return product;
};

const getBrands = async () => getDistinctBrands();

module.exports = { listProducts, getProduct, createNewProduct, updateExistingProduct, removeProduct, getBrands };
