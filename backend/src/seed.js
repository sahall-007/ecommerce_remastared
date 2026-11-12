require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Brand = require('./models/Brand');
const User = require('./models/User');

const PHONE_IMG_1 = 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80';
const PHONE_IMG_2 = 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80';
const PHONE_IMG_3 = 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop&q=80';
const PHONE_IMG_4 = 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80';
const PHONE_IMG_5 = 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&auto=format&fit=crop&q=80';

const LAPTOP_IMG_1 = 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80';
const LAPTOP_IMG_2 = 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&auto=format&fit=crop&q=80';
const LAPTOP_IMG_3 = 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80';
const LAPTOP_IMG_4 = 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80';
const LAPTOP_IMG_5 = 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop&q=80';

const products = [
  // ─── Mobiles ───────────────────────────────────────────────────────────────
  {
    name: 'iPhone 15 Pro',
    description: 'Apple iPhone 15 Pro with A17 Pro aerospace-grade titanium design, 48 MP triple camera system with 5x optical zoom, Action button, and USB-C.',
    category: 'Mobile',
    brand: 'Apple',
    variants: [
      {
        name: 'Natural Titanium - 256GB',
        color: 'Natural Titanium',
        storage: '256GB',
        price: 134999,
        stock: 20,
        images: [PHONE_IMG_1, PHONE_IMG_4],
        sku: 'APL-IP15P-NT-256',
      },
      {
        name: 'Blue Titanium - 512GB',
        color: 'Blue Titanium',
        storage: '512GB',
        price: 154999,
        stock: 12,
        images: [PHONE_IMG_4, PHONE_IMG_1],
        sku: 'APL-IP15P-BT-512',
      },
      {
        name: 'Black Titanium - 1TB',
        color: 'Black Titanium',
        storage: '1TB',
        price: 174999,
        stock: 5,
        images: [PHONE_IMG_1, PHONE_IMG_3],
        sku: 'APL-IP15P-BLK-1TB',
      },
    ],
    tags: ['apple', 'pro', '5g', 'flagship'],
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Samsung Galaxy S24 Ultra featuring Galaxy AI, titanium frame, 200MP quad-telephoto camera, integrated S Pen, and Snapdragon 8 Gen 3 for Galaxy.',
    category: 'Mobile',
    brand: 'Samsung',
    variants: [
      {
        name: 'Titanium Gray - 256GB',
        color: 'Titanium Gray',
        storage: '256GB',
        price: 129999,
        stock: 25,
        images: [PHONE_IMG_2, PHONE_IMG_3],
        sku: 'SAM-S24U-TG-256',
      },
      {
        name: 'Titanium Black - 512GB',
        color: 'Titanium Black',
        storage: '512GB',
        price: 149999,
        stock: 15,
        images: [PHONE_IMG_3, PHONE_IMG_2],
        sku: 'SAM-S24U-TB-512',
      },
    ],
    tags: ['samsung', 'ultra', 'galaxy-ai', '5g'],
  },
  {
    name: 'Google Pixel 8 Pro',
    description: 'Google Pixel 8 Pro engineered by Google with Google Tensor G3, immersive 6.7-inch Super Actua display, and pro-level triple camera system.',
    category: 'Mobile',
    brand: 'Google',
    variants: [
      {
        name: 'Bay Blue - 128GB',
        color: 'Bay Blue',
        storage: '128GB',
        price: 99999,
        stock: 20,
        images: [PHONE_IMG_3, PHONE_IMG_5],
        sku: 'GOOG-P8P-BLU-128',
      },
      {
        name: 'Obsidian Black - 256GB',
        color: 'Obsidian Black',
        storage: '256GB',
        price: 109999,
        stock: 14,
        images: [PHONE_IMG_4, PHONE_IMG_3],
        sku: 'GOOG-P8P-OBS-256',
      },
    ],
    tags: ['google', 'pixel', 'android', 'ai'],
  },
  {
    name: 'OnePlus 12',
    description: 'OnePlus 12 powered by Snapdragon 8 Gen 3, 4th Gen Hasselblad Camera System, 5400 mAh battery with 100W SUPERVOOC charging.',
    category: 'Mobile',
    brand: 'OnePlus',
    variants: [
      {
        name: 'Flowy Emerald - 256GB',
        color: 'Flowy Emerald',
        storage: '256GB',
        price: 64999,
        stock: 30,
        images: [PHONE_IMG_5, PHONE_IMG_2],
        sku: 'OP-12-EME-256',
      },
      {
        name: 'Silky Black - 512GB',
        color: 'Silky Black',
        storage: '512GB',
        price: 69999,
        stock: 18,
        images: [PHONE_IMG_4, PHONE_IMG_5],
        sku: 'OP-12-BLK-512',
      },
    ],
    tags: ['oneplus', 'flagship', 'hasselblad'],
  },

  // ─── Laptops ───────────────────────────────────────────────────────────────
  {
    name: 'MacBook Pro 16" M3 Max',
    description: 'Apple MacBook Pro 16-inch with M3 Max chip (16-core CPU, 40-core GPU), Liquid Retina XDR display, 22-hour battery life, and complete port array.',
    category: 'Laptop',
    brand: 'Apple',
    variants: [
      {
        name: 'Space Black - 36GB RAM / 512GB SSD',
        color: 'Space Black',
        storage: '36GB RAM / 512GB SSD',
        price: 249900,
        stock: 10,
        images: [LAPTOP_IMG_1, LAPTOP_IMG_2],
        sku: 'APL-MBP16-SB-512',
      },
      {
        name: 'Silver - 48GB RAM / 1TB SSD',
        color: 'Silver',
        storage: '48GB RAM / 1TB SSD',
        price: 349900,
        stock: 6,
        images: [LAPTOP_IMG_2, LAPTOP_IMG_1],
        sku: 'APL-MBP16-SLV-1TB',
      },
    ],
    tags: ['apple', 'macbook', 'm3-max', 'pro'],
  },
  {
    name: 'Dell XPS 15 9530',
    description: 'Dell XPS 15 laptop with 13th Gen Intel Core i9-13900H, NVIDIA GeForce RTX 4070 8GB, 3.5K OLED InfinityEdge touch display.',
    category: 'Laptop',
    brand: 'Dell',
    variants: [
      {
        name: 'Platinum Silver - 16GB / 1TB SSD',
        color: 'Platinum Silver',
        storage: '16GB / 1TB SSD',
        price: 199990,
        stock: 15,
        images: [LAPTOP_IMG_2, LAPTOP_IMG_3],
        sku: 'DELL-XPS15-1TB',
      },
      {
        name: 'Platinum Silver - 32GB / 2TB SSD',
        color: 'Platinum Silver',
        storage: '32GB / 2TB SSD',
        price: 249990,
        stock: 8,
        images: [LAPTOP_IMG_3, LAPTOP_IMG_2],
        sku: 'DELL-XPS15-2TB',
      },
    ],
    tags: ['dell', 'xps', 'oled', 'rtx4070'],
  },
  {
    name: 'Lenovo ThinkPad X1 Carbon Gen 11',
    description: 'Ultralight enterprise flagship built with carbon fiber, Intel Core i7-1365U vPro, 2.8K OLED anti-glare display, and legendary ThinkPad keyboard.',
    category: 'Laptop',
    brand: 'Lenovo',
    variants: [
      {
        name: 'Deep Black - 16GB / 512GB SSD',
        color: 'Deep Black',
        storage: '16GB / 512GB SSD',
        price: 159990,
        stock: 20,
        images: [LAPTOP_IMG_4, LAPTOP_IMG_5],
        sku: 'LEN-X1C11-512',
      },
      {
        name: 'Deep Black - 32GB / 1TB SSD',
        color: 'Deep Black',
        storage: '32GB / 1TB SSD',
        price: 189990,
        stock: 10,
        images: [LAPTOP_IMG_5, LAPTOP_IMG_4],
        sku: 'LEN-X1C11-1TB',
      },
    ],
    tags: ['lenovo', 'thinkpad', 'business', 'ultrabook'],
  },
  {
    name: 'HP Spectre x360 14',
    description: 'HP Spectre x360 2-in-1 convertible laptop powered by Intel Core Ultra 7 with built-in NPU for AI, 2.8K OLED touchscreen, and HP rechargeable tilt pen.',
    category: 'Laptop',
    brand: 'HP',
    variants: [
      {
        name: 'Nightfall Black - 16GB / 1TB SSD',
        color: 'Nightfall Black',
        storage: '16GB / 1TB SSD',
        price: 164999,
        stock: 12,
        images: [LAPTOP_IMG_3, LAPTOP_IMG_5],
        sku: 'HP-SPX360-1TB',
      },
      {
        name: 'Slate Blue - 32GB / 2TB SSD',
        color: 'Slate Blue',
        storage: '32GB / 2TB SSD',
        price: 194999,
        stock: 7,
        images: [LAPTOP_IMG_5, LAPTOP_IMG_3],
        sku: 'HP-SPX360-2TB',
      },
    ],
    tags: ['hp', 'spectre', '2-in-1', 'touchscreen'],
  },
];

const seed = async () => {
  try {
    const connStr = process.env.MONGODB_CONNECTION_STRING || 'mongodb://localhost:27017/ecommerce_remastered';
    await mongoose.connect(connStr);
    console.log('Connected to MongoDB for seeding');

    // Seed Categories
    await Category.deleteMany({});
    const categoriesData = [
      { name: 'Mobile', description: 'Smartphones and accessories', isActive: true },
      { name: 'Laptop', description: 'Laptops, notebooks, and ultrabooks', isActive: true },
    ];
    await Category.insertMany(categoriesData);
    console.log('Seeded initial categories (Mobile, Laptop)');

    // Seed Brands
    await Brand.deleteMany({});
    const brandsData = [
      { name: 'Apple', description: 'Apple Inc. devices and ecosystem', isActive: true },
      { name: 'Samsung', description: 'Samsung electronics and Galaxy devices', isActive: true },
      { name: 'Google', description: 'Pixel devices powered by Google AI', isActive: true },
      { name: 'OnePlus', description: 'Never Settle flagship devices', isActive: true },
      { name: 'Dell', description: 'Dell XPS, Inspiron, and Alienware', isActive: true },
      { name: 'HP', description: 'HP laptops and personal computing', isActive: true },
      { name: 'Lenovo', description: 'ThinkPad and IdeaPad series', isActive: true },
    ];
    await Brand.insertMany(brandsData);
    console.log('Seeded initial brands (Apple, Samsung, Google, OnePlus, Dell, HP, Lenovo)');

    // Seed Products
    await Product.deleteMany({});
    const created = await Product.insertMany(
      products.map((p) => {
        const variantImages = p.variants.flatMap((v) => v.images || []).filter(Boolean);
        const minPrice = Math.min(...p.variants.map((v) => v.price));
        const totalStock = p.variants.reduce((acc, v) => acc + (v.stock || 0), 0);

        return {
          ...p,
          basePrice: minPrice,
          stock: totalStock,
          images: variantImages,
          soldCount: Math.floor(Math.random() * 20),
          isActive: true,
        };
      })
    );
    console.log(`Seeded ${created.length} multi-variant products successfully`);

    // Seed Admin User
    const existingAdmin = await User.findOne({ email: 'admin@ecommerce.com' });
    if (!existingAdmin) {
      const hashed = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Super Admin',
        email: 'admin@ecommerce.com',
        password: hashed,
        role: 'admin',
      });
      console.log('Seeded default admin (admin@ecommerce.com / admin123)');
    }

    await mongoose.disconnect();
    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
