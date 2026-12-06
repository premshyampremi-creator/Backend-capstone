import 'dotenv/config';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Address from '../models/Address.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

const CATEGORIES = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Wireless audio, wearables, and everyday tech essentials.',
  },
  {
    name: 'Apparel',
    slug: 'apparel',
    description: 'Modern everyday wardrobe staples crafted from breathable fabrics.',
  },
  {
    name: 'Footwear',
    slug: 'footwear',
    description: 'Performance running shoes, casual sneakers, and boots.',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Travel backpacks, watches, sunglasses, and daily carry gear.',
  },
];

const buildProducts = (categoryBySlug) => [
  {
    name: 'AeroSound Wireless ANC Headphones',
    description:
      'Over-ear studio headphones featuring active noise cancellation, 40-hour battery life, and multipoint Bluetooth 5.3 connectivity.',
    price: 199.99,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.electronics._id,
    stock: 25,
    variants: [
      { size: 'Standard', color: 'Matte Black', stock: 15 },
      { size: 'Standard', color: 'Silver Mist', stock: 10 },
    ],
    status: 'active',
  },
  {
    name: 'PulseFit Pro Smartwatch',
    description:
      'AMOLED fitness and health smartwatch with GPS tracking, heart-rate monitoring, and 7-day battery endurance.',
    price: 249.0,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.electronics._id,
    stock: 18,
    variants: [
      { size: '42mm', color: 'Graphite', stock: 10 },
      { size: '46mm', color: 'Midnight Blue', stock: 8 },
    ],
    status: 'active',
  },
  {
    name: 'KeyCraft Mechanical 75% Keyboard',
    description:
      'Hot-swappable wireless mechanical keyboard with tactile switches, aluminum frame, and customizable RGB backlighting.',
    price: 139.5,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.electronics._id,
    stock: 0,
    variants: [
      { size: '75% Layout', color: 'Space Gray', stock: 0 },
      { size: '75% Layout', color: 'Chalk White', stock: 0 },
    ],
    status: 'active',
  },
  {
    name: 'Essential Organic Cotton Crewneck Tee',
    description:
      'Midweight 220gsm combed organic cotton t-shirt with a relaxed tailored fit and pre-shrunk finish.',
    price: 34.0,
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.apparel._id,
    stock: 60,
    variants: [
      { size: 'S', color: 'Off White', stock: 15 },
      { size: 'M', color: 'Charcoal', stock: 25 },
      { size: 'L', color: 'Forest Green', stock: 20 },
    ],
    status: 'active',
  },
  {
    name: 'Summit Fleece Pullover Hoodie',
    description:
      'Heavyweight brushed French terry hoodie designed for cool mornings, featuring a double-lined hood and kangaroo pocket.',
    price: 78.0,
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.apparel._id,
    stock: 32,
    variants: [
      { size: 'M', color: 'Heather Gray', stock: 12 },
      { size: 'L', color: 'Navy', stock: 12 },
      { size: 'XL', color: 'Black', stock: 8 },
    ],
    status: 'active',
  },
  {
    name: 'Metro Tailored Chino Trousers',
    description:
      'Four-way stretch cotton-twill chinos engineered for all-day comfort from desk to weekend.',
    price: 89.0,
    images: [
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.apparel._id,
    stock: 22,
    variants: [
      { size: '30', color: 'Sandstone', stock: 10 },
      { size: '32', color: 'Olive', stock: 12 },
    ],
    status: 'active',
  },
  {
    name: 'StrideX Carbon Knit Running Shoes',
    description:
      'Responsive foam midsole and engineered mesh upper built for daily road miles and tempo workouts.',
    price: 145.0,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.footwear._id,
    stock: 28,
    variants: [
      { size: 'US 9', color: 'Crimson Red', stock: 10 },
      { size: 'US 10', color: 'Obsidian', stock: 10 },
      { size: 'US 11', color: 'Cloud White', stock: 8 },
    ],
    status: 'active',
  },
  {
    name: 'CourtClassic Low Leather Sneakers',
    description:
      'Minimalist full-grain leather court sneakers with cushioned OrthoLite insoles and durable rubber cupsoles.',
    price: 115.0,
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.footwear._id,
    stock: 19,
    variants: [
      { size: 'US 8', color: 'White/Gum', stock: 9 },
      { size: 'US 10', color: 'Triple White', stock: 10 },
    ],
    status: 'active',
  },
  {
    name: 'TrailRidge Waterproof Hiking Boots',
    description:
      'All-weather suede and ripstop trail boots with lugged Vibram-style traction outsoles.',
    price: 168.0,
    images: [
      'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.footwear._id,
    stock: 14,
    variants: [
      { size: 'US 9', color: 'Chestnut', stock: 7 },
      { size: 'US 11', color: 'Slate Brown', stock: 7 },
    ],
    status: 'active',
  },
  {
    name: 'Nomad 28L Weatherproof Backpack',
    description:
      'Carry-on friendly commuter backpack with padded 16-inch laptop sleeve, hidden passport pocket, and recycled ballistic nylon shell.',
    price: 129.0,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.accessories._id,
    stock: 30,
    variants: [
      { size: '28L', color: 'Jet Black', stock: 20 },
      { size: '28L', color: 'Olive Drab', stock: 10 },
    ],
    status: 'active',
  },
  {
    name: 'Solstice Polarized Acetate Sunglasses',
    description:
      'Hand-finished Italian acetate frames paired with UV400 polarized CR-39 lenses for crisp glare reduction.',
    price: 95.0,
    images: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.accessories._id,
    stock: 40,
    variants: [
      { size: 'One Size', color: 'Tortoise Shell', stock: 22 },
      { size: 'One Size', color: 'Matte Black', stock: 18 },
    ],
    status: 'active',
  },
  {
    name: 'Chrono Minimalist Steel Watch',
    description:
      'Japanese quartz timepiece with sapphire crystal glass, 50m water resistance, and quick-release Italian leather strap.',
    price: 175.0,
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=80',
    ],
    categoryId: categoryBySlug.accessories._id,
    stock: 16,
    variants: [
      { size: '40mm', color: 'Silver/Tan', stock: 8 },
      { size: '40mm', color: 'Black/Black', stock: 8 },
    ],
    status: 'active',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Address.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
    ]);

    const [adminHash, customerHash] = await Promise.all([
      bcrypt.hash('Admin@123', 10),
      bcrypt.hash('Customer@123', 10),
    ]);

    const [adminUser, customerUser] = await User.create([
      {
        name: 'Store Admin',
        email: 'admin@demo.com',
        passwordHash: adminHash,
        role: 'admin',
      },
      {
        name: 'Demo Customer',
        email: 'customer@demo.com',
        passwordHash: customerHash,
        role: 'customer',
      },
    ]);

    await Address.create({
      userId: customerUser._id,
      fullName: 'Demo Customer',
      phone: '555-0199',
      street: '742 Evergreen Terrace',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
      country: 'United States',
      isDefault: true,
    });

    const createdCategories = await Category.insertMany(CATEGORIES);
    const categoryBySlug = createdCategories.reduce((acc, category) => {
      acc[category.slug] = category;
      return acc;
    }, {});

    const createdProducts = await Product.insertMany(buildProducts(categoryBySlug));

    console.log('Seed completed successfully:');
    console.log(`- Users: 2 (${adminUser.email}, ${customerUser.email})`);
    console.log('- Addresses: 1');
    console.log(`- Categories: ${createdCategories.length}`);
    console.log(`- Products: ${createdProducts.length}`);

    process.exit(0);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
