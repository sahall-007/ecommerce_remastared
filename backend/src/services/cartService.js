const cartRepo = require('../repositories/cartRepository');
const productRepo = require('../repositories/productRepository');
const errorMessages = require('../constants/errorMessages');

const getCart = async (userId) => {
  const cart = await cartRepo.findByUser(userId);
  return cart || { user: userId, items: [] };
};

const addToCart = async (userId, { productId, variantName, quantity = 1 }) => {
  const product = await productRepo.findById(productId);
  if (!product || !product.isActive) {
    const err = new Error(errorMessages.PRODUCT_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  let variantPrice = product.basePrice;
  if (variantName) {
    const variant = product.variants.find((v) => v.name === variantName);
    if (!variant) {
      const err = new Error(errorMessages.VARIANT_NOT_FOUND);
      err.statusCode = 404;
      throw err;
    }
    variantPrice = variant.price;
  }

  let cart = await cartRepo.findByUserRaw(userId);
  if (!cart) {
    cart = await cartRepo.upsertCart(userId);
  }

  const existing = cart.items.find(
    (i) => i.product.toString() === productId && i.variantName === variantName
  );

  if (existing) {
    existing.quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, variantName, variantPrice, quantity: Number(quantity) });
  }

  await cartRepo.save(cart);
  return cartRepo.findByUser(userId);
};

const updateCartItem = async (userId, { productId, variantName, quantity }) => {
  const cart = await cartRepo.findByUserRaw(userId);
  if (!cart) {
    const err = new Error(errorMessages.CART_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  const item = cart.items.find(
    (i) => i.product.toString() === productId && i.variantName === variantName
  );
  if (!item) {
    const err = new Error(errorMessages.CART_ITEM_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  item.quantity = Number(quantity);
  await cartRepo.save(cart);
  return cartRepo.findByUser(userId);
};

const removeCartItem = async (userId, { productId, variantName }) => {
  const cart = await cartRepo.findByUserRaw(userId);
  if (!cart) {
    const err = new Error(errorMessages.CART_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  cart.items = cart.items.filter(
    (i) => !(i.product.toString() === productId && i.variantName === variantName)
  );
  await cartRepo.save(cart);
  return cartRepo.findByUser(userId);
};

const clearCart = async (userId) => {
  return cartRepo.clearCart(userId);
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
