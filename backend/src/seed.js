require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Brand = require('./models/Brand');
const User = require('./models/User');

const products = [
  // ─── Mobiles ───────────────────────────────────────────────────────────────
  {
    name: 'iPhone 15',
    description: 'Apple iPhone 15 with A16 Bionic chip, 48 MP camera, and Dynamic Island.',
    category: 'mobile',
    brand: 'Apple',
    images: ['https://placehold.co/400x400?text=iPhone+15'],
    variants: [
      { name: '128GB', price: 79999, stock: 50, sku: 'APL-IP15-128' },
      { name: '256GB', price: 89999, stock: 30, sku: 'APL-IP15-256' },
      { name: '512GB', price: 109999, stock: 15, sku: 'APL-IP15-512' },
    ],
    tags: ['apple', '5g', 'flagship'],
  },
  {
    name: 'iPhone 15 Pro',
    description: 'Apple iPhone 15 Pro with A17 Pro chip, titanium frame, and USB-C.',
    category: 'mobile',
    brand: 'Apple',
    images: ['https://placehold.co/400x400?text=iPhone+15+Pro'],
    variants: [
      { name: '256GB', price: 134999, stock: 20, sku: 'APL-IP15P-256' },
      { name: '512GB', price: 154999, stock: 10, sku: 'APL-IP15P-512' },
      { name: '1TB', price: 174999, stock: 5, sku: 'APL-IP15P-1TB' },
    ],
    tags: ['apple', 'pro', '5g', 'titanium'],
  },
  {
    name: 'Samsung Galaxy S24',
    description: 'Samsung Galaxy S24 with Snapdragon 8 Gen 3, 50 MP camera, and AI features.',
    category: 'mobile',
    brand: 'Samsung',
    images: ['https://placehold.co/400x400?text=Galaxy+S24'],
    variants: [
      { name: '8GB/128GB', price: 74999, stock: 40, sku: 'SAM-S24-128' },
      { name: '8GB/256GB', price: 84999, stock: 25, sku: 'SAM-S24-256' },
    ],
    tags: ['samsung', '5g', 'android', 'flagship'],
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Samsung Galaxy S24 Ultra with S Pen, 200 MP camera, and titanium frame.',
    category: 'mobile',
    brand: 'Samsung',
    images: ['https://placehold.co/400x400?text=Galaxy+S24+Ultra'],
    variants: [
      { name: '12GB/256GB', price: 129999, stock: 15, sku: 'SAM-S24U-256' },
      { name: '12GB/512GB', price: 149999, stock: 10, sku: 'SAM-S24U-512' },
      { name: '12GB/1TB', price: 169999, stock: 5, sku: 'SAM-S24U-1TB' },
    ],
    tags: ['samsung', 'ultra', 's-pen', '5g'],
  },
  {
    name: 'Samsung Galaxy A55',
    description: 'Samsung Galaxy A55 with 50 MP OIS camera and 5000 mAh battery.',
    category: 'mobile',
    brand: 'Samsung',
    images: ['https://placehold.co/400x400?text=Galaxy+A55'],
    variants: [
      { name: '8GB/128GB', price: 34999, stock: 60, sku: 'SAM-A55-128' },
      { name: '8GB/256GB', price: 39999, stock: 40, sku: 'SAM-A55-256' },
    ],
    tags: ['samsung', 'mid-range', '5g'],
  },
  {
    name: 'OnePlus 12',
    description: 'OnePlus 12 with Snapdragon 8 Gen 3, Hasselblad camera, and 100W charging.',
    category: 'mobile',
    brand: 'OnePlus',
    images: ['https://placehold.co/400x400?text=OnePlus+12'],
    variants: [
      { name: '12GB/256GB', price: 64999, stock: 30, sku: 'OP-12-256' },
      { name: '16GB/512GB', price: 74999, stock: 15, sku: 'OP-12-512' },
    ],
    tags: ['oneplus', '5g', 'fast-charging'],
  },
  {
    name: 'OnePlus Nord 3',
    description: 'OnePlus Nord 3 with Dimensity 9000, 50 MP Sony camera, and 80W charging.',
    category: 'mobile',
    brand: 'OnePlus',
    images: ['https://placehold.co/400x400?text=OnePlus+Nord+3'],
    variants: [
      { name: '8GB/128GB', price: 33999, stock: 50, sku: 'OP-N3-128' },
      { name: '16GB/256GB', price: 37999, stock: 30, sku: 'OP-N3-256' },
    ],
    tags: ['oneplus', 'mid-range', '5g'],
  },
  {
    name: 'Xiaomi 14',
    description: 'Xiaomi 14 with Snapdragon 8 Gen 3, Leica camera, and HyperOS.',
    category: 'mobile',
    brand: 'Xiaomi',
    images: ['https://placehold.co/400x400?text=Xiaomi+14'],
    variants: [
      { name: '12GB/256GB', price: 59999, stock: 20, sku: 'XMI-14-256' },
      { name: '16GB/512GB', price: 69999, stock: 10, sku: 'XMI-14-512' },
    ],
    tags: ['xiaomi', '5g', 'leica', 'flagship'],
  },
  {
    name: 'Google Pixel 8',
    description: 'Google Pixel 8 with Tensor G3 chip, Magic Eraser, and 7 years of updates.',
    category: 'mobile',
    brand: 'Google',
    images: ['https://placehold.co/400x400?text=Pixel+8'],
    variants: [
      { name: '8GB/128GB', price: 69999, stock: 25, sku: 'GOG-P8-128' },
      { name: '8GB/256GB', price: 79999, stock: 15, sku: 'GOG-P8-256' },
    ],
    tags: ['google', 'pixel', '5g', 'ai'],
  },
  {
    name: 'Realme GT 6',
    description: 'Realme GT 6 with Snapdragon 8s Gen 3 and 120W ultra charging.',
    category: 'mobile',
    brand: 'Realme',
    images: ['https://placehold.co/400x400?text=Realme+GT+6'],
    variants: [
      { name: '12GB/256GB', price: 44999, stock: 35, sku: 'RL-GT6-256' },
      { name: '16GB/512GB', price: 54999, stock: 20, sku: 'RL-GT6-512' },
    ],
    tags: ['realme', '5g', 'fast-charging'],
  },

  // ─── Laptops ───────────────────────────────────────────────────────────────
  {
    name: 'MacBook Air M3',
    description: 'Apple MacBook Air with M3 chip, 15.3-inch Liquid Retina display, and up to 18h battery.',
    category: 'laptop',
    brand: 'Apple',
    images: ['https://placehold.co/400x400?text=MacBook+Air+M3'],
    variants: [
      { name: '8GB/256GB', price: 114900, stock: 20, sku: 'APL-MBA-M3-256' },
      { name: '16GB/512GB', price: 144900, stock: 15, sku: 'APL-MBA-M3-512' },
      { name: '24GB/1TB', price: 174900, stock: 8, sku: 'APL-MBA-M3-1TB' },
    ],
    tags: ['apple', 'macbook', 'm3', 'ultrabook'],
  },
  {
    name: 'MacBook Pro 14 M3 Pro',
    description: 'Apple MacBook Pro 14-inch with M3 Pro chip, Liquid Retina XDR display, and 18h battery.',
    category: 'laptop',
    brand: 'Apple',
    images: ['https://placehold.co/400x400?text=MacBook+Pro+14'],
    variants: [
      { name: '18GB/512GB', price: 199900, stock: 10, sku: 'APL-MBP-14-512' },
      { name: '36GB/1TB', price: 239900, stock: 5, sku: 'APL-MBP-14-1TB' },
    ],
    tags: ['apple', 'macbook', 'pro', 'm3-pro'],
  },
  {
    name: 'HP Pavilion 15',
    description: 'HP Pavilion 15 with Intel Core i5-13th Gen, FHD IPS display, and 8h battery.',
    category: 'laptop',
    brand: 'HP',
    images: ['https://placehold.co/400x400?text=HP+Pavilion+15'],
    variants: [
      { name: '8GB/512GB SSD', price: 54999, stock: 30, sku: 'HP-PAV15-512' },
      { name: '16GB/512GB SSD', price: 64999, stock: 20, sku: 'HP-PAV15-16-512' },
    ],
    tags: ['hp', 'pavilion', 'intel', 'everyday'],
  },
  {
    name: 'HP Envy x360',
    description: 'HP Envy x360 2-in-1 laptop with AMD Ryzen 7, OLED display, and stylus support.',
    category: 'laptop',
    brand: 'HP',
    images: ['https://placehold.co/400x400?text=HP+Envy+x360'],
    variants: [
      { name: '16GB/512GB', price: 84999, stock: 15, sku: 'HP-ENVx360-512' },
      { name: '16GB/1TB', price: 94999, stock: 10, sku: 'HP-ENVx360-1TB' },
    ],
    tags: ['hp', 'envy', '2-in-1', 'oled'],
  },
  {
    name: 'Dell XPS 15',
    description: 'Dell XPS 15 with Intel Core i7-13th Gen, 15.6-inch 4K OLED, and NVIDIA RTX 4060.',
    category: 'laptop',
    brand: 'Dell',
    images: ['https://placehold.co/400x400?text=Dell+XPS+15'],
    variants: [
      { name: '16GB/512GB RTX4060', price: 149999, stock: 10, sku: 'DELL-XPS15-512' },
      { name: '32GB/1TB RTX4060', price: 179999, stock: 5, sku: 'DELL-XPS15-1TB' },
    ],
    tags: ['dell', 'xps', 'oled', 'nvidia', 'creator'],
  },
  {
    name: 'Dell Inspiron 15',
    description: 'Dell Inspiron 15 with Intel Core i5, FHD display, and Windows 11 Home.',
    category: 'laptop',
    brand: 'Dell',
    images: ['https://placehold.co/400x400?text=Dell+Inspiron+15'],
    variants: [
      { name: '8GB/512GB', price: 49999, stock: 25, sku: 'DELL-INS15-512' },
      { name: '16GB/512GB', price: 59999, stock: 15, sku: 'DELL-INS15-16-512' },
    ],
    tags: ['dell', 'inspiron', 'budget', 'everyday'],
  },
  {
    name: 'Lenovo ThinkPad X1 Carbon',
    description: 'Lenovo ThinkPad X1 Carbon Gen 11 — business ultrabook with Intel vPro, MIL-SPEC durability.',
    category: 'laptop',
    brand: 'Lenovo',
    images: ['https://placehold.co/400x400?text=ThinkPad+X1+Carbon'],
    variants: [
      { name: '16GB/512GB', price: 134999, stock: 12, sku: 'LEN-X1C-512' },
      { name: '32GB/1TB', price: 164999, stock: 8, sku: 'LEN-X1C-1TB' },
    ],
    tags: ['lenovo', 'thinkpad', 'business', 'ultrabook'],
  },
  {
    name: 'Lenovo IdeaPad Slim 5',
    description: 'Lenovo IdeaPad Slim 5 with AMD Ryzen 5, 14-inch FHD display, and long battery life.',
    category: 'laptop',
    brand: 'Lenovo',
    images: ['https://placehold.co/400x400?text=IdeaPad+Slim+5'],
    variants: [
      { name: '8GB/512GB', price: 44999, stock: 35, sku: 'LEN-IPS5-512' },
      { name: '16GB/512GB', price: 54999, stock: 20, sku: 'LEN-IPS5-16-512' },
    ],
    tags: ['lenovo', 'ideapad', 'budget', 'amd'],
  },
  {
    name: 'Asus ROG Strix G16',
    description: 'Asus ROG Strix G16 gaming laptop with Intel Core i9, RTX 4070, 165Hz QHD display.',
    category: 'laptop',
    brand: 'Asus',
    images: ['https://placehold.co/400x400?text=ROG+Strix+G16'],
    variants: [
      { name: '16GB/1TB RTX4070', price: 169999, stock: 8, sku: 'ASUS-ROG-G16-1TB' },
      { name: '32GB/2TB RTX4070', price: 199999, stock: 4, sku: 'ASUS-ROG-G16-2TB' },
    ],
    tags: ['asus', 'rog', 'gaming', 'nvidia'],
  },
  {
    name: 'Acer Swift 3',
    description: 'Acer Swift 3 with AMD Ryzen 7, 14-inch FHD IPS display, slim and light design.',
    category: 'laptop',
    brand: 'Acer',
    images: ['https://placehold.co/400x400?text=Acer+Swift+3'],
    variants: [
      { name: '8GB/512GB', price: 46999, stock: 25, sku: 'ACR-SW3-512' },
      { name: '16GB/512GB', price: 54999, stock: 15, sku: 'ACR-SW3-16-512' },
    ],
    tags: ['acer', 'swift', 'ultrabook', 'amd'],
  },
  {
    name: 'Microsoft Surface Laptop 5',
    description: 'Microsoft Surface Laptop 5 with Intel Core i7, PixelSense 13.5-inch display, and Windows 11.',
    category: 'laptop',
    brand: 'Microsoft',
    images: ['https://placehold.co/400x400?text=Surface+Laptop+5'],
    variants: [
      { name: '16GB/512GB', price: 109999, stock: 10, sku: 'MS-SL5-512' },
      { name: '32GB/1TB', price: 139999, stock: 5, sku: 'MS-SL5-1TB' },
    ],
    tags: ['microsoft', 'surface', 'windows', 'ultrabook'],
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTION_STRING);
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    console.log('Cleared existing products');

    const created = await Product.insertMany(
      products.map((p) => ({
        ...p,
        basePrice: p.variants[0].price,
        stock: p.variants.reduce((acc, v) => acc + (v.stock || 0), 0),
        soldCount: Math.floor(Math.random() * 20),
        isActive: true,
      }))
    );
    console.log(`Seeded ${created.length} products successfully`);

    // Seed Categories
    await Category.deleteMany({});
    const categoriesData = [
      { name: 'Mobile', description: 'Smartphones and accessories', isActive: true },
      { name: 'Laptop', description: 'Laptops, notebooks, and ultrabooks', isActive: true },
    ];
    await Category.insertMany(categoriesData);
    console.log('Seeded initial categories');

    // Seed Brands
    await Brand.deleteMany({});
    const brandsData = [
      { name: 'Apple', description: 'Apple Inc. devices and ecosystem', isActive: true },
      { name: 'Samsung', description: 'Samsung electronics and Galaxy devices', isActive: true },
      { name: 'OnePlus', description: 'Never Settle flagship devices', isActive: true },
      { name: 'Xiaomi', description: 'Smart innovations for everyone', isActive: true },
      { name: 'Google', description: 'Pixel devices powered by Google AI', isActive: true },
      { name: 'Realme', description: 'Dare to leap smartphones', isActive: true },
      { name: 'HP', description: 'HP laptops and personal computing', isActive: true },
      { name: 'Dell', description: 'Dell XPS, Inspiron, and Alienware', isActive: true },
      { name: 'Lenovo', description: 'ThinkPad and IdeaPad series', isActive: true },
      { name: 'Asus', description: 'ROG and ZenBook series', isActive: true },
      { name: 'Acer', description: 'Predator and Swift series', isActive: true },
      { name: 'Microsoft', description: 'Surface laptop line', isActive: true },
    ];
    await Brand.insertMany(brandsData);
    console.log('Seeded initial brands');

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
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
