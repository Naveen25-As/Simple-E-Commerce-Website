const express = require('express');
const db = require('../db');

const router = express.Router();

// Helper to format product
function formatProduct(p) {
  if (!p) return null;
  let parsedFeatures = [];
  try {
    parsedFeatures = p.features ? JSON.parse(p.features) : [];
  } catch (e) {
    parsedFeatures = [];
  }
  return {
    ...p,
    features: parsedFeatures
  };
}

// GET /api/products/categories - Distinct categories with counts
router.get('/categories', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT category, COUNT(*) as count 
      FROM products 
      GROUP BY category 
      ORDER BY category ASC
    `).all();

    res.json({
      success: true,
      categories
    });
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
});

// GET /api/products - List products with filter, search, sort
router.get('/', (req, res) => {
  try {
    const { category, search, sort, featured } = req.query;

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category.trim() && category.toLowerCase() !== 'all') {
      sql += ' AND LOWER(category) = LOWER(?)';
      params.push(category.trim());
    }

    if (featured === 'true' || featured === '1') {
      sql += ' AND is_featured = 1';
    }

    if (search && search.trim()) {
      sql += ' AND (LOWER(name) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?))';
      const term = `%${search.trim()}%`;
      params.push(term, term);
    }

    // Sorting
    switch (sort) {
      case 'price-asc':
        sql += ' ORDER BY price ASC';
        break;
      case 'price-desc':
        sql += ' ORDER BY price DESC';
        break;
      case 'rating':
        sql += ' ORDER BY rating DESC';
        break;
      case 'newest':
        sql += ' ORDER BY created_at DESC';
        break;
      default:
        sql += ' ORDER BY is_featured DESC, id ASC';
        break;
    }

    const statement = db.prepare(sql);
    const rows = statement.all(...params);
    const products = rows.map(formatProduct);

    res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
});

// GET /api/products/:id - Product details with related products
router.get('/:id', (req, res) => {
  try {
    const param = req.params.id;
    let product;

    if (/^\d+$/.test(param)) {
      product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(param));
    } else {
      product = db.prepare('SELECT * FROM products WHERE slug = ?').get(param);
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Get related products from the same category
    const relatedRows = db.prepare(`
      SELECT * FROM products 
      WHERE category = ? AND id != ? 
      ORDER BY rating DESC 
      LIMIT 4
    `).all(product.category, product.id);

    res.json({
      success: true,
      product: formatProduct(product),
      related_products: relatedRows.map(formatProduct)
    });
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch product details' });
  }
});

module.exports = router;
