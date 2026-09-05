const bcrypt = require('bcryptjs');
const db = require('./db');

function seedDatabase() {
  console.log('Seeding database...');

  // 1. Seed users
  const userCheck = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCheck.count === 0) {
    const salt = bcrypt.genSaltSync(10);
    const demoPasswordHash = bcrypt.hashSync('password123', salt);
    const adminPasswordHash = bcrypt.hashSync('adminpassword', salt);

    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, ?)
    `);

    insertUser.run('Demo Customer', 'demo@example.com', demoPasswordHash, 'customer');
    insertUser.run('CodeAlpha Admin', 'admin@codealpha.tech', adminPasswordHash, 'admin');
    console.log('Default users created (demo@example.com / password123)');
  }

  // 2. Seed products
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get();
  if (productCount.count === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        name, slug, category, price, original_price, image_url, description, features, stock, rating, reviews_count, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const products = [
      {
        name: 'AeroSound Pro Wireless Headphones',
        slug: 'aerosound-pro-wireless-headphones',
        category: 'Audio',
        price: 149.99,
        original_price: 199.99,
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop&q=80',
        description: 'Engineered for exceptional acoustic clarity with hybrid active noise cancellation, 40-hour battery life, and ultra-plush memory foam earcups.',
        features: JSON.stringify([
          'Active Noise Cancellation (ANC)',
          'Up to 40 hours battery life with fast USB-C charge',
          'Custom 45mm neodymium dynamic drivers',
          'Multipoint Bluetooth 5.3 connection'
        ]),
        stock: 24,
        rating: 4.8,
        reviews_count: 128,
        is_featured: 1
      },
      {
        name: 'Quantum Mechanical Keyboard',
        slug: 'quantum-mechanical-keyboard',
        category: 'Electronics',
        price: 89.99,
        original_price: 119.99,
        image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=700&auto=format&fit=crop&q=80',
        description: 'Compact 75% hot-swappable mechanical keyboard featuring tactile brown switches, per-key RGB backlighting, and solid aluminum chassis.',
        features: JSON.stringify([
          'Hot-swappable 5-pin mechanical switches',
          'PBT double-shot shine-through keycaps',
          'Sound-dampening silicon gasket mount',
          'Detachable braided Type-C cable'
        ]),
        stock: 18,
        rating: 4.7,
        reviews_count: 85,
        is_featured: 1
      },
      {
        name: 'PulseTrack GPS Smartwatch',
        slug: 'pulsetrack-gps-smartwatch',
        category: 'Electronics',
        price: 179.50,
        original_price: 229.00,
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop&q=80',
        description: 'Comprehensive health monitoring with AMOLED touch display, all-day heart rate & SpO2 tracking, standalone GPS, and 5 ATM water resistance.',
        features: JSON.stringify([
          '1.4-inch vibrant AMOLED display',
          'Built-in dual-band GPS tracker',
          '14-day battery life on standard mode',
          'Sleep, Stress & Workout analytics'
        ]),
        stock: 15,
        rating: 4.6,
        reviews_count: 94,
        is_featured: 1
      },
      {
        name: 'Classic Minimalist Leather Backpack',
        slug: 'classic-minimalist-leather-backpack',
        category: 'Fashion',
        price: 79.00,
        original_price: 99.00,
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop&q=80',
        description: 'Crafted from premium water-resistant vegan leather. Features a padded 15.6-inch laptop compartment, ergonomic straps, and hidden anti-theft pocket.',
        features: JSON.stringify([
          'Fits up to 15.6-inch laptops with fleece lining',
          'Waterproof coated zippers and material',
          'Ergonomic breathable back padding',
          'Luggage trolley strap for effortless travel'
        ]),
        stock: 32,
        rating: 4.9,
        reviews_count: 67,
        is_featured: 0
      },
      {
        name: 'Lumina Arc Ergonomic Desk Lamp',
        slug: 'lumina-arc-ergonomic-desk-lamp',
        category: 'Home & Office',
        price: 45.99,
        original_price: 59.99,
        image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700&auto=format&fit=crop&q=80',
        description: 'Eye-caring architectural LED desk lamp with 5 color temperatures, step-less touch dimming, flexible dual-pivot gooseneck, and integrated USB charger.',
        features: JSON.stringify([
          'CRI 95+ flicker-free natural light',
          '5 color modes from warm 2700K to cool 6500K',
          'Smart auto-off 45-minute timer',
          'Built-in 5V/2A USB charging port'
        ]),
        stock: 40,
        rating: 4.5,
        reviews_count: 42,
        is_featured: 0
      },
      {
        name: 'Nomad 4K Ultra-Wide Action Cam',
        slug: 'nomad-4k-ultra-wide-action-cam',
        category: 'Electronics',
        price: 219.00,
        original_price: 279.00,
        image_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=700&auto=format&fit=crop&q=80',
        description: 'Capture cinematic adventures in 4K at 60fps with 6-axis gyro stabilization, dual screens, and 30-meter waterproof casing included.',
        features: JSON.stringify([
          'Native 4K 60FPS video & 20MP stills',
          'EIS 3.0 advanced image stabilization',
          'Waterproof up to 30m with case',
          'Dual color LCD screens (front and back)'
        ]),
        stock: 12,
        rating: 4.7,
        reviews_count: 53,
        is_featured: 1
      },
      {
        name: 'Veloce Performance Running Shoes',
        slug: 'veloce-performance-running-shoes',
        category: 'Fashion',
        price: 115.00,
        original_price: 140.00,
        image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop&q=80',
        description: 'Lightweight, responsive road runners featuring energy-return foam soles, breathable engineered mesh upper, and high-traction rubber outsole.',
        features: JSON.stringify([
          'Supercritical nitrogen-infused midsole',
          'Seamless breathable jacquard mesh',
          'Reflective heel accents for night visibility',
          'Weight: only 230g (size 9)'
        ]),
        stock: 28,
        rating: 4.8,
        reviews_count: 110,
        is_featured: 1
      },
      {
        name: 'Apex Precision Wireless Mouse',
        slug: 'apex-precision-wireless-mouse',
        category: 'Accessories',
        price: 49.99,
        original_price: 69.99,
        image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=700&auto=format&fit=crop&q=80',
        description: 'Ergonomic precision mouse with 4000 DPI optical tracking on any surface, hyper-fast scroll wheel, and whisper-quiet acoustic clicks.',
        features: JSON.stringify([
          'MagSpeed electromagnetic scroll wheel',
          'Pairs with up to 3 devices simultaneously',
          'Rechargeable 70-day battery life',
          'Quiet click technology reduces 90% sound'
        ]),
        stock: 35,
        rating: 4.6,
        reviews_count: 77,
        is_featured: 0
      },
      {
        name: 'Ceramic Pour-Over Coffee Kit',
        slug: 'ceramic-pour-over-coffee-kit',
        category: 'Home & Office',
        price: 38.50,
        original_price: 48.00,
        image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700&auto=format&fit=crop&q=80',
        description: 'Handcrafted artisan ceramic dripper paired with a heat-resistant borosilicate glass carafe and 40 natural unbleached paper filters.',
        features: JSON.stringify([
          'Double-glazed matte ceramic body',
          '600ml borosilicate carafe with measurement marks',
          'Interior spiral ribs for balanced extraction',
          'Dishwasher safe and BPA-free'
        ]),
        stock: 22,
        rating: 4.9,
        reviews_count: 36,
        is_featured: 0
      },
      {
        name: 'SoundSphere 360 Portable Speaker',
        slug: 'soundsphere-360-portable-speaker',
        category: 'Audio',
        price: 64.99,
        original_price: 84.99,
        image_url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700&auto=format&fit=crop&q=80',
        description: 'Deep 360-degree omnidirectional sound with punchy bass radiators, IP67 dust/waterproof rating, and 20 hours of continuous playback.',
        features: JSON.stringify([
          '360-degree room-filling acoustic profile',
          'IP67 floatable and dustproof construction',
          'PartyLink mode to sync 2+ speakers',
          'Includes durable carry carabiner strap'
        ]),
        stock: 25,
        rating: 4.7,
        reviews_count: 89,
        is_featured: 1
      },
      {
        name: 'Horizon UV400 Polarized Sunglasses',
        slug: 'horizon-uv400-polarized-sunglasses',
        category: 'Accessories',
        price: 34.99,
        original_price: 49.99,
        image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700&auto=format&fit=crop&q=80',
        description: 'Timeless acetate frames featuring 9-layer TAC polarized lenses providing 100% UVA/UVB protection and crisp glare reduction.',
        features: JSON.stringify([
          '100% UV400 protective polarized lenses',
          'Reinforced stainless steel barrel hinges',
          'Hand-polished plant-based acetate frame',
          'Includes magnetic hard case and cleaning cloth'
        ]),
        stock: 50,
        rating: 4.5,
        reviews_count: 48,
        is_featured: 0
      },
      {
        name: 'ThermoFlask Smart Thermal Tumbler',
        slug: 'thermoflask-smart-thermal-tumbler',
        category: 'Home & Office',
        price: 29.99,
        original_price: 39.99,
        image_url: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=700&auto=format&fit=crop&q=80',
        description: 'Double-walled vacuum insulated stainless steel water bottle with LED touch temperature display on lid. Keeps drinks cold 24h, hot 12h.',
        features: JSON.stringify([
          'Real-time temperature touch indicator cap',
          '18/8 food-grade pro stainless steel',
          'Sweat-proof powder coated exterior',
          '100% leak-proof twist lid'
        ]),
        stock: 45,
        rating: 4.6,
        reviews_count: 61,
        is_featured: 0
      }
    ];

    for (const p of products) {
      insertProduct.run(
        p.name,
        p.slug,
        p.category,
        p.price,
        p.original_price,
        p.image_url,
        p.description,
        p.features,
        p.stock,
        p.rating,
        p.reviews_count,
        p.is_featured
      );
    }
    console.log(`Seeded ${products.length} products successfully.`);
  }

  console.log('Database seeding complete.');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
