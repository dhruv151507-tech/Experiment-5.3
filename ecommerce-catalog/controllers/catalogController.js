const { Category, Product } = require('../models/catalogModel');

/* CATEGORY CONTROLLERS */
exports.createCategory = async (req, res) => {
  try {
    const { name, slug, parentId } = req.body;
    const category = new Category({ name, slug, parent: parentId || null });

    // set ancestors
    if (parentId) {
      const parent = await Category.findById(parentId);
      if (!parent) return res.status(400).json({ message: 'Parent not found' });
      category.ancestors = [...(parent.ancestors || []), parent._id];
    }

    await category.save();
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* PRODUCT CONTROLLERS */

exports.createProduct = async (req, res) => {
  try {
    const payload = req.body;
    const product = new Product(payload);
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category relatedProducts');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* SEARCH / FILTER */
exports.searchProducts = async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice, tag, attributes } = req.query;
    const filter = { published: true };
    if (q) filter.$text = { $search: q };
    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    // price filter applies to variant.price. We'll use $elemMatch
    if (minPrice || maxPrice) {
      filter.variants = {};
      filter.variants.$elemMatch = {};
      if (minPrice) filter.variants.$elemMatch.price = { ...(filter.variants.$elemMatch.price || {}), $gte: Number(minPrice) };
      if (maxPrice) filter.variants.$elemMatch.price = { ...(filter.variants.$elemMatch.price || {}), $lte: Number(maxPrice) };
    }
    // attributes expected as JSON string like [{"name":"color","value":"red"}]
    if (attributes) {
      try {
        const attrs = JSON.parse(attributes);
        // match products that have ALL provided attributes in product.attributes OR in any variant.attributes
        filter.$and = attrs.map(a => ({
          $or: [
            { attributes: { $elemMatch: { name: a.name, value: a.value } } },
            { 'variants.attributes': { $elemMatch: { name: a.name, value: a.value } } }
          ]
        }));
      } catch (e) {
        // ignore parse errors
      }
    }

    const products = await Product.find(filter).populate('category').limit(100);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
