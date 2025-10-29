const mongoose = require('mongoose');
const { Schema } = mongoose;

/*
 Category Schema
 - name
 - slug
 - parent (ref to Category)
 - ancestors (array of ancestor ids for fast hierarchical queries)
*/
const CategorySchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, index: true },
  parent: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  ancestors: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
}, { timestamps: true });

/*
 Product Schema (complex, nested)
 - title, description, sku
 - category (ref)
 - tags
 - attributes: array of key/value pairs (color, size etc.)
 - variants: each variant has sku, attributes, price, inventory
 - pricingHistory: records of {price, from, to}
 - images: array of {url, alt, position}
 - reviews: embedded small subdocs for fast retrieval
 - relatedProducts: array of ObjectId refs (for recommendations)
 - seo: meta title/description/keywords
*/
const AttributeSchema = new Schema({
  name: String,
  value: String
}, { _id: false });

const VariantSchema = new Schema({
  sku: { type: String, required: true },
  attributes: [AttributeSchema],
  price: { type: Number, required: true },
  compareAtPrice: Number,
  inventory: {
    qty: { type: Number, default: 0 },
    warehouseLocation: String
  },
  images: [{ url: String, alt: String }]
}, { timestamps: true });

const PricingHistorySchema = new Schema({
  price: Number,
  from: Date,
  to: Date
}, { _id: false });

const ImageSchema = new Schema({
  url: String,
  alt: String,
  position: Number
}, { _id: false });

const ReviewSchema = new Schema({
  userName: String,
  rating: { type: Number, min: 1, max: 5 },
  title: String,
  body: String,
  createdAt: { type: Date, default: Date.now }
}, { timestamps: false });

const ProductSchema = new Schema({
  title: { type: String, required: true, index: true },
  slug: { type: String, required: true, index: true },
  description: { type: String },
  sku: { type: String, unique: true, sparse: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category' },
  tags: [String],
  attributes: [AttributeSchema], // global attributes for the product
  variants: [VariantSchema],
  pricingHistory: [PricingHistorySchema],
  images: [ImageSchema],
  reviews: [ReviewSchema],
  relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  published: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Add a text index for searching
ProductSchema.index({ title: 'text', description: 'text', tags: 'text' }, { name: 'ProductTextIndex' });

const Category = mongoose.model('Category', CategorySchema);
const Product = mongoose.model('Product', ProductSchema);

module.exports = { Category, Product };
