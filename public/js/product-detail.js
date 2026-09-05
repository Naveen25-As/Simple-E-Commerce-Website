// Product Details Page Logic
const ProductDetail = {
  product: null,
  relatedProducts: [],
  selectedQuantity: 1,

  async init() {
    Auth.init();
    Cart.init();

    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');

    if (!productId) {
      this.renderError('No product specified. Please select a product from the store.');
      return;
    }

    await this.loadProduct(productId);
  },

  async loadProduct(id) {
    const container = document.getElementById('productDetailContainer');
    try {
      const res = await API.getProductById(id);
      this.product = res.product;
      this.relatedProducts = res.related_products || [];

      // Update page title & breadcrumbs
      document.title = `${this.product.name} - CodeAlpha Store`;
      const bcCat = document.getElementById('bcCategory');
      const bcName = document.getElementById('bcName');
      if (bcCat) bcCat.innerHTML = `<a href="/index.html?category=${encodeURIComponent(this.product.category)}">${this.product.category}</a>`;
      if (bcName) bcName.textContent = this.product.name;

      this.renderDetails();
      this.renderRelated();
    } catch (err) {
      console.error('Failed to load product details:', err);
      this.renderError(err.message || 'Product not found or unavailable');
    }
  },

  renderDetails() {
    const container = document.getElementById('productDetailContainer');
    const p = this.product;

    let discountPct = 0;
    if (p.original_price && p.original_price > p.price) {
      discountPct = Math.round(((p.original_price - p.price) / p.original_price) * 100);
    }

    const inStock = p.stock > 0;
    const featuresList = Array.isArray(p.features) && p.features.length > 0
      ? p.features.map(f => `
          <li>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
            <span>${f}</span>
          </li>
        `).join('')
      : '<li><span>High quality genuine product warranty</span></li>';

    container.innerHTML = `
      <div class="product-detail-grid">
        <!-- Image Column -->
        <div class="product-gallery">
          <div class="main-image-wrap">
            <img src="${p.image_url}" alt="${p.name}" id="mainProductImage" />
          </div>
        </div>

        <!-- Info Column -->
        <div class="detail-info">
          <span class="detail-category-badge">${p.category}</span>
          <h1 class="detail-title">${p.name}</h1>

          <div class="detail-meta-row">
            <div class="product-rating" style="font-size: 0.95rem;">
              <span>★</span>
              <strong>${p.rating.toFixed(1)}</strong>
              <span class="rating-count">(${p.reviews_count} customer reviews)</span>
            </div>
            <span>•</span>
            <div class="stock-pill ${inStock ? 'stock-in' : 'stock-out'}">
              ${inStock ? `✔ In Stock (${p.stock} units available)` : '✖ Currently Out of Stock'}
            </div>
          </div>

          <!-- Price Box -->
          <div class="detail-price-box">
            <span class="detail-price">$${p.price.toFixed(2)}</span>
            ${p.original_price ? `
              <span class="original-price" style="font-size: 1.1rem;">$${p.original_price.toFixed(2)}</span>
              <span class="discount-tag" style="position: static; font-size: 0.8rem;">Save ${discountPct}%</span>
            ` : ''}
          </div>

          <!-- Description -->
          <div class="detail-description">
            ${p.description}
          </div>

          <!-- Features -->
          <div class="detail-features">
            <h4>Highlights & Key Specifications:</h4>
            <ul>
              ${featuresList}
            </ul>
          </div>

          <!-- Action Controls -->
          ${inStock ? `
            <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem;">
              <div style="display: flex; align-items: center; gap: 1rem;">
                <label style="font-size: 0.9rem; font-weight: 600; color: var(--text-secondary);">Quantity:</label>
                <div class="quantity-stepper">
                  <button onclick="ProductDetail.changeQty(-1)">-</button>
                  <input type="text" id="detailQtyInput" value="1" readonly />
                  <button onclick="ProductDetail.changeQty(1)">+</button>
                </div>
              </div>

              <div class="detail-cta-row">
                <button class="btn btn-primary btn-lg" style="flex: 1;" onclick="ProductDetail.handleAddToCart()">
                  <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                  Add to Cart
                </button>
                <button class="btn btn-secondary btn-lg" style="flex: 1; background: #0f172a; color: #fff;" onclick="ProductDetail.handleBuyNow()">
                  ⚡ Buy Now
                </button>
              </div>
            </div>
          ` : `
            <div style="padding: 1rem; background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: var(--radius-md); color: var(--danger); font-weight: 600;">
              This item is currently sold out. Please check back later or browse related items below.
            </div>
          `}

          <!-- Trust Badges -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color); font-size: 0.8rem; color: var(--text-secondary);">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
              1-Year Manufacturer Warranty
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              30-Day Money-Back Guarantee
            </div>
          </div>
        </div>
      </div>
    `;
  },

  changeQty(delta) {
    const max = this.product.stock || 99;
    const newQty = this.selectedQuantity + delta;
    if (newQty >= 1 && newQty <= max) {
      this.selectedQuantity = newQty;
      const input = document.getElementById('detailQtyInput');
      if (input) input.value = this.selectedQuantity;
    } else if (newQty > max) {
      Cart.showToast(`Only ${max} items available in stock.`, 'error');
    }
  },

  handleAddToCart() {
    if (!this.product) return;
    Cart.addToCart(this.product, this.selectedQuantity, true);
  },

  handleBuyNow() {
    if (!this.product) return;
    Cart.addToCart(this.product, this.selectedQuantity, false);
    window.location.href = '/checkout.html';
  },

  renderRelated() {
    const grid = document.getElementById('relatedProductsGrid');
    const sec = document.getElementById('relatedSection');
    if (!grid) return;

    if (this.relatedProducts.length === 0) {
      if (sec) sec.style.display = 'none';
      return;
    }

    grid.innerHTML = this.relatedProducts.map(p => `
      <div class="product-card" onclick="window.location.href='/product.html?id=${p.id}'" style="cursor: pointer;">
        <div class="card-img-wrap">
          <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
          <div class="category-tag">${p.category}</div>
        </div>
        
        <div class="card-body">
          <div class="product-rating">
            <span>★</span>
            <strong>${p.rating.toFixed(1)}</strong>
            <span class="rating-count">(${p.reviews_count})</span>
          </div>

          <h3 class="product-name">
            <a href="/product.html?id=${p.id}" onclick="event.stopPropagation()">${p.name}</a>
          </h3>

          <div class="card-footer-row">
            <div class="product-prices">
              <span class="current-price">$${p.price.toFixed(2)}</span>
            </div>
            <button class="btn btn-outline btn-sm" onclick="event.stopPropagation(); Cart.addToCart({ id: ${p.id}, name: '${p.name.replace(/'/g, "\\'")}', price: ${p.price}, image_url: '${p.image_url}', stock: ${p.stock} }, 1, true);">
              + Add
            </button>
          </div>
        </div>
      </div>
    `).join('');
  },

  renderError(msg) {
    const container = document.getElementById('productDetailContainer');
    if (!container) return;

    container.innerHTML = `
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 4rem 1.5rem; text-align: center;">
        <svg style="width: 64px; height: 64px; color: var(--danger); margin: 0 auto 1rem;" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <h2 style="font-size: 1.4rem; font-weight: 700; margin-bottom: 0.5rem;">Product Not Found</h2>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">${msg}</p>
        <a href="/index.html" class="btn btn-primary">Browse All Products</a>
      </div>
    `;

    const sec = document.getElementById('relatedSection');
    if (sec) sec.style.display = 'none';
  }
};

document.addEventListener('DOMContentLoaded', () => ProductDetail.init());
