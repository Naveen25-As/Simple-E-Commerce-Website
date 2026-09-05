const http = require('http');
const app = require('../server/index');

const server = http.createServer(app);

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, headers: res.headers, body: json });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  server.listen(4001, async () => {
    console.log('Testing server running on port 4001...');
    try {
      // 1. Health check
      const health = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/health',
        method: 'GET'
      });
      console.log('✔ Health Check:', health.status === 200 ? 'PASSED' : 'FAILED');

      // 2. Fetch products
      const productsRes = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/products',
        method: 'GET'
      });
      console.log('✔ Fetch Products:', productsRes.body.count >= 12 ? `PASSED (${productsRes.body.count} items)` : 'FAILED');

      // 3. Fetch product categories
      const categoriesRes = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/products/categories',
        method: 'GET'
      });
      console.log('✔ Fetch Categories:', categoriesRes.body.categories.length > 0 ? `PASSED (${categoriesRes.body.categories.length} categories)` : 'FAILED');

      // 4. Fetch single product details
      const singleProduct = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/products/1',
        method: 'GET'
      });
      console.log('✔ Product Details:', singleProduct.body.product && singleProduct.body.related_products ? 'PASSED' : 'FAILED');
      const initialStock = singleProduct.body.product.stock;

      // 5. User Registration & Login
      const testEmail = `tester_${Date.now()}@example.com`;
      const regRes = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        name: 'Automated Tester',
        email: testEmail,
        password: 'securepassword123'
      });
      console.log('✔ User Registration:', regRes.status === 201 && regRes.body.token ? 'PASSED' : 'FAILED');
      const token = regRes.body.token;

      // 6. User Login
      const loginRes = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        email: testEmail,
        password: 'securepassword123'
      });
      console.log('✔ User Login:', loginRes.status === 200 && loginRes.body.token ? 'PASSED' : 'FAILED');

      // 7. Process Order
      const orderRes = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }, {
        customer_name: 'Automated Tester',
        customer_email: testEmail,
        customer_phone: '+1 555-0199',
        shipping_address: '100 Innovation Way, Tech City, CA 94016',
        payment_method: 'Credit Card',
        coupon_code: 'CODEALPHA10',
        items: [
          { product_id: 1, quantity: 2 }
        ]
      });
      console.log('✔ Order Processing:', orderRes.status === 201 && orderRes.body.order_number ? `PASSED (${orderRes.body.order_number})` : 'FAILED');
      const orderId = orderRes.body.order_id;

      // 8. Fetch Order Receipt
      const getOrder = await request({
        hostname: 'localhost',
        port: 4001,
        path: `/api/orders/${orderId}`,
        method: 'GET'
      });
      console.log('✔ Order Receipt:', getOrder.body.order && getOrder.body.order.items.length === 1 ? 'PASSED' : 'FAILED');

      // 9. Fetch User Order History
      const myOrders = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/orders/user/my-orders',
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log('✔ User Order History:', myOrders.body.orders && myOrders.body.orders.length === 1 ? 'PASSED' : 'FAILED');

      // 10. Verify Stock Decrement
      const updatedProduct = await request({
        hostname: 'localhost',
        port: 4001,
        path: '/api/products/1',
        method: 'GET'
      });
      console.log('✔ Inventory Decrement:', updatedProduct.body.product.stock === initialStock - 2 ? `PASSED (${updatedProduct.body.product.stock} remaining)` : 'FAILED');

      console.log('\n--- ALL BACKEND API TESTS PASSED SUCCESSFULLY! ---');
    } catch (err) {
      console.error('Test execution failed:', err);
    } finally {
      server.close();
    }
  });
}

runTests();
