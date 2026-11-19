const orderRepo = require('../repositories/orderRepository');
const cartRepo = require('../repositories/cartRepository');
const walletRepo = require('../repositories/walletRepository');
const userRepo = require('../repositories/userRepository');
const productRepo = require('../repositories/productRepository');
const errorMessages = require('../constants/errorMessages');
const { getPagination } = require('../utils/pagination');

const placeOrder = async (userId, { addressIndex, shippingAddress, paymentMethod }) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  const cart = await cartRepo.findByUser(userId);
  if (!cart || cart.items.length === 0) {
    const err = new Error(errorMessages.CART_EMPTY);
    err.statusCode = 400;
    throw err;
  }

  let address = null;
  if (addressIndex !== undefined && addressIndex !== null && addressIndex !== '') {
    const idx = parseInt(addressIndex, 10);
    if (!isNaN(idx) && user.addresses && user.addresses[idx]) {
      address = user.addresses[idx];
    }
  }

  if (!address && shippingAddress && shippingAddress.street && shippingAddress.city) {
    address = shippingAddress;
  }

  if (!address && user.addresses && user.addresses.length > 0) {
    address = user.addresses[0];
  }

  if (!address) {
    const err = new Error(errorMessages.ADDRESS_INDEX_INVALID);
    err.statusCode = 400;
    throw err;
  }

  let subtotal = 0;
  const orderItems = cart.items.map((item) => {
    const product = item.product;
    const lineTotal = item.variantPrice * item.quantity;
    subtotal += lineTotal;
    return {
      product: product._id,
      productName: product.name,
      variantName: item.variantName,
      price: item.variantPrice,
      quantity: item.quantity,
      image: product.images && product.images[0] ? product.images[0] : '',
    };
  });

  const deliveryCharge = 50;
  const grandTotal = subtotal + deliveryCharge;

  let paymentStatus = 'pending';

  if (paymentMethod === 'wallet') {
    if (user.wallet.balance < grandTotal) {
      const err = new Error(errorMessages.INSUFFICIENT_WALLET);
      err.statusCode = 400;
      throw err;
    }
    user.wallet.balance -= grandTotal;
    await user.save();
    await walletRepo.createTransaction({
      user: userId,
      type: 'debit',
      amount: grandTotal,
      description: 'Order payment',
    });
    paymentStatus = 'paid';
  }

  const order = await orderRepo.createOrder({
    user: userId,
    items: orderItems,
    subtotal,
    deliveryCharge,
    grandTotal,
    shippingAddress: {
      label: address.label || 'Home',
      street: address.street,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
    paymentMethod,
    paymentStatus,
  });

  await cartRepo.clearCart(userId);

  // Update product soldCount and stock
  for (const item of cart.items) {
    if (item.product && item.product._id) {
      const prod = await productRepo.findById(item.product._id);
      if (prod) {
        prod.soldCount = (prod.soldCount || 0) + item.quantity;
        if (prod.stock !== undefined && prod.stock !== null) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
        }
        if (prod.variants && prod.variants.length > 0) {
          const variant = prod.variants.find((v) => v.name === item.variantName);
          if (variant && variant.stock !== undefined) {
            variant.stock = Math.max(0, variant.stock - item.quantity);
          }
        }
        await prod.save();
      }
    }
  }

  return order;
};

const getUserOrders = async (userId) => {
  return orderRepo.findByUser(userId);
};

const getOrderById = async (userId, orderId) => {
  const order = await orderRepo.findByIdAndUser(orderId, userId);
  if (!order) {
    const err = new Error(errorMessages.ORDER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  return order;
};

const cancelOrder = async (userId, orderId, { reason }) => {
  const order = await orderRepo.findByIdAndUser(orderId, userId);
  if (!order) {
    const err = new Error(errorMessages.ORDER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  if (!['placed', 'processing'].includes(order.orderStatus)) {
    const err = new Error(errorMessages.ORDER_CANNOT_CANCEL);
    err.statusCode = 400;
    throw err;
  }

  order.orderStatus = 'cancelled';
  order.cancellationReason = reason;

  if (order.paymentStatus === 'paid') {
    const user = await userRepo.findById(userId);
    user.wallet.balance += order.grandTotal;
    await user.save();
    await walletRepo.createTransaction({
      user: userId,
      type: 'credit',
      amount: order.grandTotal,
      description: 'Order cancellation refund',
      orderId: order._id,
    });
    order.paymentStatus = 'refunded';
  }

  await orderRepo.save(order);
  return order;
};

const requestReturn = async (userId, orderId, { reason, photos = [] }) => {
  const order = await orderRepo.findByIdAndUser(orderId, userId);
  if (!order) {
    const err = new Error(errorMessages.ORDER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  if (order.orderStatus !== 'delivered') {
    const err = new Error(errorMessages.ORDER_CANNOT_RETURN);
    err.statusCode = 400;
    throw err;
  }

  order.orderStatus = 'return_requested';
  order.returnRequest = { reason, photos, requestedAt: new Date() };
  await orderRepo.save(order);
  return order;
};

const getAllOrders = async (page = 1, limit = 10, status = '', search = '') => {
  const query = {};
  if (status && status !== 'all') {
    query.orderStatus = status;
  }
  if (search && search.trim()) {
    query.$or = [
      { orderNumber: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    orderRepo.findAllOrders(skip, limitNum, query),
    orderRepo.countOrders(query),
  ]);
  return { orders, pagination: getPagination(pageNum, limitNum, total) };
};

const updateOrderStatus = async (orderId, { status }) => {
  const order = await orderRepo.findById(orderId);
  if (!order) {
    const err = new Error(errorMessages.ORDER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  const prevStatus = order.orderStatus;
  order.orderStatus = status;

  if (status === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'paid';
  }

  // If newly cancelled and paid with wallet, refund wallet
  if (status === 'cancelled' && prevStatus !== 'cancelled') {
    if (order.paymentMethod === 'wallet' && order.paymentStatus === 'paid') {
      const user = await userRepo.findById(order.user);
      if (user) {
        user.wallet.balance += order.grandTotal;
        await user.save();
        await walletRepo.createTransaction({
          user: order.user,
          type: 'credit',
          amount: order.grandTotal,
          description: 'Order cancelled by admin - refund',
          orderId: order._id,
        });
        order.paymentStatus = 'refunded';
      }
    }
  }

  await orderRepo.save(order);
  return order;
};

const processReturn = async (orderId, { approved, rejectionReason }) => {
  const order = await orderRepo.findById(orderId);
  if (!order) {
    const err = new Error(errorMessages.ORDER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  if (approved) {
    order.orderStatus = 'return_approved';
    const user = await userRepo.findById(order.user);
    if (user && order.paymentStatus !== 'refunded') {
      user.wallet.balance += order.grandTotal;
      await user.save();
      await walletRepo.createTransaction({
        user: order.user,
        type: 'credit',
        amount: order.grandTotal,
        description: 'Return approved refund',
        orderId: order._id,
      });
      order.paymentStatus = 'refunded';
    }

    // Restore stock and decrement soldCount
    for (const item of order.items) {
      if (item.product) {
        const prod = await productRepo.findById(item.product);
        if (prod) {
          prod.soldCount = Math.max(0, (prod.soldCount || 0) - item.quantity);
          if (prod.stock !== undefined) prod.stock += item.quantity;
          if (prod.variants && prod.variants.length > 0) {
            const v = prod.variants.find((vr) => vr.name === item.variantName);
            if (v && v.stock !== undefined) v.stock += item.quantity;
          }
          await productRepo.save(prod);
        }
      }
    }
  } else {
    order.orderStatus = 'return_rejected';
    if (!order.returnRequest) {
      order.returnRequest = { requestedAt: new Date() };
    }
    order.returnRequest.rejectionReason = rejectionReason || 'Request did not meet return policy criteria.';
  }

  await orderRepo.save(order);
  return order;
};

module.exports = {
  placeOrder,
  getUserOrders,
  getOrderById,
  cancelOrder,
  requestReturn,
  getAllOrders,
  updateOrderStatus,
  processReturn,
};
