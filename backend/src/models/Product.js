const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  name: { type: String },
  color: { type: String },
  storage: { type: String },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  images: [{ type: String }],
  sku: { type: String },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    brand: { type: String, required: true },
    images: [{ type: String }],
    variants: [variantSchema],
    basePrice: { type: Number },
    stock: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
