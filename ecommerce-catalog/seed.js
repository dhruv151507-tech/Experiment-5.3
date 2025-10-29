const mongoose = require('mongoose');
const { Category, Product } = require('./models/catalogModel');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecomcatalog';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to Mongo for seeding');

  // Clear
  await Category.deleteMany({});
  await Product.deleteMany({});

  // Create categories
  const electronics = await Category.create({ name: 'Electronics', slug: 'electronics' });
  const phones = await Category.create({ name: 'Phones', slug: 'phones', parent: electronics._id, ancestors: [electronics._id] });
  const laptops = await Category.create({ name: 'Laptops', slug: 'laptops', parent: electronics._id, ancestors: [electronics._id] });

  // Create products
  const p1 = await Product.create({
    title: 'SuperPhone X100',
    slug: 'superphone-x100',
    description: 'A flagship phone with multiple variants and colors',
    sku: 'SPX100',
    category: phones._id,
    tags: ['smartphone', 'android'],
    attributes: [{ name: 'brand', value: 'SuperCorp' }],
    variants: [
      {
        sku: 'SPX100-BLK-128',
        attributes: [{ name: 'color', value: 'black' }, { name: 'storage', value: '128GB' }],
        price: 699,
        compareAtPrice: 799,
        inventory: { qty: 50, warehouseLocation: 'WH-A' },
        images: [{ url: 'https://example.com/images/spx100-black.jpg', alt: 'SPX100 Black' }]
      },
      {
        sku: 'SPX100-WHT-256',
        attributes: [{ name: 'color', value: 'white' }, { name: 'storage', value: '256GB' }],
        price: 799,
        inventory: { qty: 30, warehouseLocation: 'WH-A' },
        images: [{ url: 'https://example.com/images/spx100-white.jpg', alt: 'SPX100 White' }]
      }
    ],
    pricingHistory: [{ price: 799, from: new Date('2025-01-01'), to: new Date('2025-03-01') }],
    images: [{ url: 'https://example.com/images/spx100-hero.jpg', alt: 'SPX100', position: 1 }],
    reviews: [{ userName: 'Alice', rating: 5, title: 'Great', body: 'Loved it!' }],
    seo: { metaTitle: 'SuperPhone X100 - SuperCorp', metaDescription: 'Flagship smartphone', keywords: ['phone', 'superphone'] }
  });

  const p2 = await Product.create({
    title: 'UltraBook Pro 14',
    slug: 'ultrabook-pro-14',
    description: 'Lightweight laptop for professionals',
    sku: 'UBP14',
    category: laptops._id,
    tags: ['laptop', 'ultrabook'],
    attributes: [{ name: 'brand', value: 'UltraTech' }],
    variants: [
      {
        sku: 'UBP14-SL-16',
        attributes: [{ name: 'color', value: 'silver' }, { name: 'ram', value: '16GB' }],
        price: 1299,
        inventory: { qty: 20, warehouseLocation: 'WH-B' },
        images: [{ url: 'https://example.com/images/ubp14-silver.jpg', alt: 'UBP14 Silver' }]
      }
    ],
    images: [{ url: 'https://example.com/images/ubp14-hero.jpg', alt: 'UBP14', position: 1 }],
    reviews: [{ userName: 'Bob', rating: 4, title: 'Solid', body: 'Very good battery.' }],
    seo: { metaTitle: 'UltraBook Pro 14', metaDescription: 'Professional laptop', keywords: ['laptop'] }
  });

  // Set related products
  p1.relatedProducts = [p2._id];
  await p1.save();

  console.log('Seeding completed');
  await mongoose.disconnect();
  console.log('Disconnected');
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
