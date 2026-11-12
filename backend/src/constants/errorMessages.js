module.exports = {
  // Generic
  INTERNAL_ERROR: 'Internal server error',
  VALIDATION_ERROR: 'Validation error',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Unauthorized — please login',
  FORBIDDEN: 'Access denied',

  // Auth
  EMAIL_TAKEN: 'Email is already registered',
  INVALID_CREDENTIALS: 'Invalid email or password',
  INVALID_TOKEN: 'Invalid or expired token',
  NO_TOKEN: 'No token provided',
  NO_REFRESH_TOKEN: 'No refresh token provided',
  GUEST_RESTRICTED: 'Guests cannot perform this action — please register',
  USER_BLOCKED: 'Your account has been blocked by administrator',

  // User
  USER_NOT_FOUND: 'User not found',
  WRONG_PASSWORD: 'Current password is incorrect',
  MAX_ADDRESSES: 'Maximum of 3 addresses allowed',
  ADDRESS_NOT_FOUND: 'Address not found',

  // Category & Brand
  CATEGORY_NOT_FOUND: 'Category not found',
  CATEGORY_EXISTS: 'Category with this name already exists',
  BRAND_NOT_FOUND: 'Brand not found',
  BRAND_EXISTS: 'Brand with this name already exists',

  // Product
  PRODUCT_NOT_FOUND: 'Product not found',
  VARIANT_NOT_FOUND: 'Variant not found on this product',
  MAX_IMAGES_EXCEEDED: 'Maximum of 5 images allowed',

  // Cart
  CART_NOT_FOUND: 'Cart not found',
  CART_EMPTY: 'Cart is empty',
  CART_ITEM_NOT_FOUND: 'Item not found in cart',

  // Wishlist
  WISHLIST_NOT_FOUND: 'Wishlist not found',
  WISHLIST_ITEM_NOT_FOUND: 'Item not found in wishlist',

  // Order
  ORDER_NOT_FOUND: 'Order not found',
  ORDER_CANNOT_CANCEL: 'Order cannot be cancelled at this stage',
  ORDER_CANNOT_RETURN: 'Order is not eligible for return',
  INSUFFICIENT_WALLET: 'Insufficient wallet balance',
  ADDRESS_INDEX_INVALID: 'Invalid address index',

  // Admin
  INVALID_RETURN_DECISION: 'approved field must be a boolean',
};
