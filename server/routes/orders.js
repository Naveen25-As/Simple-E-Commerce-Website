const express = require('express');
const db = require('../db');
const { optionalAuth, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Generate unique order number (e.g., CA-ORD-849201)
function generateOrderNumber() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `CA-ORD-${rand}`;
}

// POST /api/orders - Process a new order
router.post('/', optionalAuth, (req, res) => {
  try {
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      payment_method,
      items,
      coupon_code
    } = req.body;

    // Basic validations
    if (!customer_name || !customer_email || !shipping_address || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, email, shipping address, and at least one item are required'
      });
    }

    // Address stringification if object
    const formattedAddress = typeof shipping_address === 'object'
      ? `${shipping_address.street || ''}, ${shipping_address.city || ''}, ${shipping_address.state || ''} ${shipping_address.zip || ''}, ${shipping_address.country || 'USA'}`.replace(/^, |, $/g, '')
      : String(shipping_address);

    // Verify each item and check inventory
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const prodId = Number(item.product_id);
      const qty = parseInt(item.quantity, 10);

      if (!prodId || isNaN(qty) || qty <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item product ID or quantity'
        });
      }

      const product = db.prepare('SELECT id, name, price, stock, image_url FROM products WHERE id = ?').get(prodId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product with ID ${prodId} not found`
        });
      }

      if (product.stock < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left in stock.`
        });
      }

      const lineTotal = product.price * qty;
      subtotal += lineTotal;

      validatedItems.push({
        product_id: product.id,
        product_name: product.name,
        product_image: product.image_url,
        price: product.price,
        quantity: qty,
        total_price: lineTotal
      });
    }

    // Coupon calculation
    let discount = 0;
    if (coupon_code && coupon_code.trim().toUpperCase() === 'CODEALPHA10') {
      discount = Math.round((subtotal * 0.10) * 100) / 100; // 10% discount
    }

    // Tax calculation (approx 8%)
    const tax = Math.round((subtotal * 0.08) * 100) / 100;

    // Shipping fee (Free over $50, else $5.99)
    const shipping_fee = subtotal >= 50 ? 0.00 : 5.99;

    const total_amount = Math.round((subtotal - discount + tax + shipping_fee) * 100) / 100;

    const order_number = generateOrderNumber();
    const user_id = req.user ? req.user.id : null;

    // Execute SQLite transaction
    db.exec('BEGIN TRANSACTION;');

    try {
      const insertOrder = db.prepare(`
        INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_address, payment_method, payment_status, subtotal, tax,
          shipping_fee, discount, total_amount, order_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const orderResult = insertOrder.run(
        order_number,
        user_id,
        customer_name.trim(),
        customer_email.trim().toLowerCase(),
        customer_phone || '',
        formattedAddress,
        payment_method || 'Credit Card',
        'Completed',
        subtotal,
        tax,
        shipping_fee,
        discount,
        total_amount,
        'Processing'
      );

      const orderId = Number(orderResult.lastInsertRowid);

      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, product_image, price, quantity, total_price
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const updateStock = db.prepare(`
        UPDATE products SET stock = stock - ? WHERE id = ?
      `);

      for (const item of validatedItems) {
        insertOrderItem.run(
          orderId,
          item.product_id,
          item.product_name,
          item.product_image,
          item.price,
          item.quantity,
          item.total_price
        );

        updateStock.run(item.quantity, item.product_id);
      }

      db.exec('COMMIT;');

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        order_id: orderId,
        order_number,
        order: {
          id: orderId,
          order_number,
          customer_name: customer_name.trim(),
          customer_email: customer_email.trim(),
          shipping_address: formattedAddress,
          payment_method: payment_method || 'Credit Card',
          subtotal,
          discount,
          tax,
          shipping_fee,
          total_amount,
          items: validatedItems
        }
      });
    } catch (txErr) {
      db.exec('ROLLBACK;');
      throw txErr;
    }
  } catch (err) {
    console.error('Order processing error:', err);
    res.status(500).json({ success: false, message: 'Failed to process order' });
  }
});

// GET /api/orders/user/my-orders - User order history
router.get('/user/my-orders', authenticateToken, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT * FROM orders 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `).all(req.user.id);

    const getItems = db.prepare(`
      SELECT * FROM order_items WHERE order_id = ?
    `);

    const detailedOrders = orders.map(ord => {
      const items = getItems.all(ord.id);
      return {
        ...ord,
        items
      };
    });

    res.json({
      success: true,
      orders: detailedOrders
    });
  } catch (err) {
    console.error('Error fetching user orders:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch order history' });
  }
});

// GET /api/orders/:id - Order details by ID or order_number
router.get('/:id', (req, res) => {
  try {
    const param = req.params.id;
    let order;

    if (/^\d+$/.test(param)) {
      order = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(param));
    } else {
      order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(param);
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);

    res.json({
      success: true,
      order: {
        ...order,
        items
      }
    });
  } catch (err) {
    console.error('Error fetching order receipt:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch order details' });
  }
});

module.exports = router;
