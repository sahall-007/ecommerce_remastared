const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String },
  variantName: { type: String },
  price: { type: Number },
  quantity: { type: Number },
  image: { type: String },
});

const shippingAddressSchema = new mongoose.Schema({
  label: { type: String },
  street: { type: String },
  city: { type: String },
  state: { type: String },
  pincode: { type: String },
});

const returnRequestSchema = new mongoose.Schema({
  reason: { type: String },
  photos: [{ type: String }],
  rejectionReason: { type: String },
  requestedAt: { type: Date },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderNumber: { type: String, unique: true },
    items: [orderItemSchema],
    subtotal: { type: Number },
    deliveryCharge: { type: Number, default: 50 },
    grandTotal: { type: Number },
    shippingAddress: shippingAddressSchema,
    paymentMethod: { type: String, enum: ['cod', 'wallet'], required: true },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    orderStatus: {
      type: String,
      enum: [
        'placed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'return_requested',
        'return_approved',
        'return_rejected',
      ],
      default: 'placed',
    },
    cancellationReason: { type: String },
    returnRequest: returnRequestSchema,
  },
  { timestamps: true }
);

orderSchema.pre('save', function (next) {
  if (!this.orderNumber) {
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    this.orderNumber = `ORD-${Date.now()}-${random}`;
  }
  if (typeof next === 'function') {
    next();
  }
});

module.exports = mongoose.model('Order', orderSchema);
