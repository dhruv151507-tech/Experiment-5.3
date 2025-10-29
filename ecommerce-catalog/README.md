# E-commerce Catalog (Nested Document Design)

This project demonstrates a **hard-level** e-commerce catalog design using **MongoDB + Mongoose** with nested documents. It includes:

- Products with nested variants, attributes, pricing history, images, inventory, and reviews (embedded/subdocuments).
- Categories with nested subcategories.
- API endpoints for CRUD and advanced queries (filter by category, attributes, price range, full-text search).
- A seed script with sample data.

## Quick start

1. Install dependencies:
```bash
npm install
```

2. Start MongoDB locally (default URI used: mongodb://127.0.0.1:27017/ecomcatalog).

3. Seed sample data (optional):
```bash
npm run seed
```

4. Start server:
```bash
npm start
```

Server runs on http://localhost:3000

## Notable files
- models/catalogModel.js — Mongoose schemas and models (Category + Product with nested subdocs)
- controllers/catalogController.js — Controller logic for CRUD and queries
- routes/catalogRoutes.js — REST routes
- seed.js — Inserts sample categories and products

## Design notes
- Products embed `variants`, `attributes`, `pricingHistory`, and `reviews` as arrays of subdocuments to make reads of full product details efficient.
- Categories reference parent/children to allow hierarchical queries while storing minimal duplication.
- Text indexes added for search on product title and description.
