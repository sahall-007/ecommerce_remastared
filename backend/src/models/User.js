const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  label: { type: String },
  street: { type: String },
  city: { type: String },
  state: { type: String },
  pincode: { type: String },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, lowercase: true },
    password: { type: String, select: false },
    authProvider: { type: String, enum: ['local', 'github', 'guest'], default: 'local' },
    githubId: { type: String, unique: true, sparse: true },
    role: { type: String, enum: ['user', 'admin', 'guest'], default: 'user' },
    profileImage: { type: String },
    isGuest: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    addresses: { type: [addressSchema], default: [] },
    wallet: {
      balance: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// Keep local email-registered accounts and GitHub accounts separate
userSchema.index(
  { email: 1, authProvider: 1 },
  { unique: true, partialFilterExpression: { email: { $type: 'string' } } }
);

const User = mongoose.model('User', userSchema);

// Drop legacy single-field unique email index if present so local & GitHub accounts can coexist
User.collection.dropIndex('email_1').catch(() => {});

module.exports = User;
