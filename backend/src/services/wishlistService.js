const wishlistRepo = require('../repositories/wishlistRepository');
const cartRepo = require('../repositories/cartRepository');
const productRepo = require('../repositories/productRepository');
const errorMessages = require('../constants/errorMessages');

const getWishlist = async (userId) => {
  const wishlist = await wishlistRepo.findByUser(userId);
  return wishlist || { user: userId, items: [] };
};

const toggleWishlist = async (userId, { productId }) => {
  let wishlist = await wishlistRepo.findByUserRaw(userId);
  if (!wishlist) {
    wishlist = await wishlistRepo.upsertWishlist(userId);
  }

  const index = wishlist.items.findIndex((i) => i.product.toString() === productId);
  if (index > -1) {
    wishlist.items.splice(index, 1);
    await wishlistRepo.save(wishlist);
    return { added: false };
  } else {
    wishlist.items.push({ product: productId, addedAt: new Date() });
    await wishlistRepo.save(wishlist);
    return { added: true };
  }
};

const removeWishlistItem = async (userId, { productId }) => {
  const wishlist = await wishlistRepo.findByUserRaw(userId);
  if (!wishlist) {
    const err = new Error(errorMessages.WISHLIST_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  wishlist.items = wishlist.items.filter((i) => i.product.toString() !== productId);
  await wishlistRepo.save(wishlist);
  return wishlistRepo.findByUser(userId);
};

const clearWishlist = async (userId) => {
  return wishlistRepo.clearWishlist(userId);
};

const moveToCart = async (userId, { productId }) => {
  const product = await productRepo.findById(productId);
  if (!product || product.isActive === false) {
    const err = new Error(errorMessages.PRODUCT_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  // Remove from wishlist
  const wishlist = await wishlistRepo.findByUserRaw(userId);
  if (wishlist) {
    wishlist.items = wishlist.items.filter((i) => i.product.toString() !== productId);
    await wishlistRepo.save(wishlist);
  }

  // Add to cart
  let cart = await cartRepo.findByUserRaw(userId);
  if (!cart) cart = await cartRepo.upsertCart(userId);

  const defaultVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null;
  const variantName = defaultVariant ? defaultVariant.name : 'Standard';
  const variantPrice = defaultVariant ? defaultVariant.price : (product.basePrice || 0);

  const existing = cart.items.find(
    (i) => i.product.toString() === productId && i.variantName === variantName
  );
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.items.push({ product: productId, variantName, variantPrice, quantity: 1 });
  }
  await cartRepo.save(cart);
  return { message: 'Moved to cart' };
};

const moveAllToCart = async (userId) => {
  const wishlist = await wishlistRepo.findByUser(userId);
  if (!wishlist || !wishlist.items || wishlist.items.length === 0) return { moved: 0 };

  let cart = await cartRepo.findByUserRaw(userId);
  if (!cart) cart = await cartRepo.upsertCart(userId);

  let moved = 0;
  for (const item of wishlist.items) {
    const product = item.product;
    if (!product || product.isActive === false) continue;

    const defaultVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null;
    const variantName = defaultVariant ? defaultVariant.name : 'Standard';
    const variantPrice = defaultVariant ? defaultVariant.price : (product.basePrice || 0);

    const existing = cart.items.find(
      (i) => i.product.toString() === product._id.toString() && i.variantName === variantName
    );
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.items.push({ product: product._id, variantName, variantPrice, quantity: 1 });
    }
    moved += 1;
  }

  await cartRepo.save(cart);
  await wishlistRepo.clearWishlist(userId);
  return { moved };
};

module.exports = { getWishlist, toggleWishlist, removeWishlistItem, clearWishlist, moveToCart, moveAllToCart };
