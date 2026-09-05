const http = require('http');
const app = require('../server/index');

const server = http.createServer(app);
const PORT = 4002;

function req(options, data = null) {
  return new Promise((resolve, reject) => {
    const requestOptions = {
      hostname: 'localhost',
      port: PORT,
      ...options
    };

    const clientReq = http.request(requestOptions, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(body);
        } catch (e) {
          parsed = body;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: parsed
        });
      });
    });

    clientReq.on('error', reject);

    if (data) {
      clientReq.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    clientReq.end();
  });
}

async function verifyAll() {
  server.listen(PORT, async () => {
    console.log(`Starting comprehensive verification on port ${PORT}...`);
    let passed = 0;
    let failed = 0;

    function assert(condition, message) {
      if (condition) {
        console.log(`  ✔ PASS: ${message}`);
        passed++;
      } else {
        console.error(`  ✖ FAIL: ${message}`);
        failed++;
      }
    }

    try {
      console.log('\n--- 1. Testing Static HTML & Asset Delivery ---');
      const staticPages = [
        '/',
        '/index.html',
        '/product.html',
        '/cart.html',
        '/checkout.html',
        '/orders.html',
        '/order-confirmation.html',
        '/css/styles.css',
        '/js/api.js',
        '/js/auth.js',
        '/js/cart.js',
        '/js/main.js',
        '/js/product-detail.js',
        '/js/checkout.js',
        '/js/orders.js',
        '/js/order-confirmation.js'
      ];

      for (const page of staticPages) {
        const res = await req({ path: page, method: 'GET' });
        assert(res.status === 200, `Static resource "${page}" returns HTTP 200`);
      }

      console.log('\n--- 2. Testing Product Catalog & Filtering ---');
      const prodsRes = await req({ path: '/api/products', method: 'GET' });
      assert(prodsRes.status === 200 && prodsRes.body.products.length >= 12, `All products retrieved (${prodsRes.body.count} items)`);

      const audioRes = await req({ path: '/api/products?category=Audio', method: 'GET' });
      assert(audioRes.body.products.every(p => p.category === 'Audio'), `Category filter 'Audio' returned only audio items (${audioRes.body.count})`);

      const searchRes = await req({ path: '/api/products?search=Keyboard', method: 'GET' });
      assert(searchRes.body.products.length > 0 && searchRes.body.products[0].name.includes('Keyboard'), `Search query for 'Keyboard' returned correct match`);

      const sortAscRes = await req({ path: '/api/products?sort=price-asc', method: 'GET' });
      const prices = sortAscRes.body.products.map(p => p.price);
      const isSorted = prices.every((val, i, arr) => !i || arr[i - 1] <= val);
      assert(isSorted, `Sorting by 'price-asc' works properly`);

      const detailsRes = await req({ path: '/api/products/2', method: 'GET' });
      assert(detailsRes.status === 200 && detailsRes.body.product.id === 2 && detailsRes.body.related_products.length > 0, `Product details and related products fetched`);

      console.log('\n--- 3. Testing Authentication & User Accounts ---');
      const testUser = {
        name: 'Jane Developer',
        email: `jane_${Date.now()}@codealpha.tech`,
        password: 'securepassword99'
      };

      const regRes = await req({
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, testUser);
      assert(regRes.status === 201 && regRes.body.token, `Registration successful for ${testUser.email}`);
      const userToken = regRes.body.token;

      const profileRes = await req({
        path: '/api/auth/me',
        method: 'GET',
        headers: { 'Authorization': `Bearer ${userToken}` }
      });
      assert(profileRes.status === 200 && profileRes.body.user.email === testUser.email, `Authenticated /api/auth/me returns matching profile`);

      const demoLoginRes = await req({
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        email: 'demo@example.com',
        password: 'password123'
      });
      assert(demoLoginRes.status === 200 && demoLoginRes.body.token, `Demo account login (demo@example.com) successful`);

      console.log('\n--- 4. Testing End-to-End Order Processing ---');
      const stockBefore = detailsRes.body.product.stock;

      const orderPayload = {
        customer_name: testUser.name,
        customer_email: testUser.email,
        customer_phone: '+1 415-555-0142',
        shipping_address: '500 Market St, San Francisco, CA 94105',
        payment_method: 'Credit Card',
        coupon_code: 'CODEALPHA10',
        items: [
          { product_id: 2, quantity: 1 }
        ]
      };

      const placeOrderRes = await req({
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        }
      }, orderPayload);

      assert(placeOrderRes.status === 201 && placeOrderRes.body.order_number, `Order placed successfully with ID ${placeOrderRes.body.order_id} (#${placeOrderRes.body.order_number})`);
      assert(placeOrderRes.body.order.discount > 0, `Coupon CODEALPHA10 discount applied properly (-$${placeOrderRes.body.order.discount})`);

      const receiptRes = await req({
        path: `/api/orders/${placeOrderRes.body.order_id}`,
        method: 'GET'
      });
      assert(receiptRes.status === 200 && receiptRes.body.order.order_number === placeOrderRes.body.order_number, `Order receipt retrieved accurately`);

      const myOrdersRes = await req({
        path: '/api/orders/user/my-orders',
        method: 'GET',
        headers: { 'Authorization': `Bearer ${userToken}` }
      });
      assert(myOrdersRes.status === 200 && myOrdersRes.body.orders.length >= 1, `Order appears in user order history`);

      const stockAfterRes = await req({ path: '/api/products/2', method: 'GET' });
      assert(stockAfterRes.body.product.stock === stockBefore - 1, `Live stock reduced from ${stockBefore} to ${stockAfterRes.body.product.stock}`);

      console.log(`\n========================================`);
      console.log(`  VERIFICATION RESULT: ${passed} PASSED, ${failed} FAILED`);
      console.log(`========================================\n`);

    } catch (err) {
      console.error('Verification error:', err);
    } finally {
      server.close();
    }
  });
}

verifyAll();
