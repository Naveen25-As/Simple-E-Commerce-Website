// Cart Module
const Cart = {
  items: [],
  coupon: null,

  init() {
    this.loadCart();
    this.renderDrawerMarkup();
    this.updateBadges();
    this.renderDrawerItems();
  },

  loadCart() {
    try {
      const stored = localStorage.getItem('codealpha_cart');
      this.items = stored ? JSON.parse(stored) : [];
      const storedCoupon = localStorage.getItem('codealpha_coupon');
      this.coupon = storedCoupon ? JSON.parse(storedCoupon) : null;
    } catch (e) {
      this.items = [];
      this.coupon = null;
    }
  },

  saveCart() {
    localStorage.setItem('codealpha_cart', JSON.stringify(this.items));
    if (this.coupon) {
      localStorage.setItem('codealpha_coupon', JSON.stringify(this.coupon));
    } else {
      localStorage.removeItem('codealpha_coupon');
    }
    this.updateBadges();
    this.renderDrawerItems();
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { items: this.items, totals: this.getTotals() } }));
  },

  addToCart(product, quantity = 1, shouldOpenDrawer = true) {
    const qty = parseInt(quantity, 10) || 1;
    const existing = this.items.find(item => item.id === product.id);

    if (existing) {
      const newQty = existing.quantity + qty;
      if (product.stock && newQty > product.stock) {
        this.showToast(`Only ${product.stock} units available in stock!`, 'error');
        existing.quantity = product.stock;
      } else {
        existing.quantity = newQty;
        this.showToast(`Updated "${product.name}" in cart (${existing.quantity})`, 'success');
      }
    } else {
      const addQty = product.stock ? Math.min(qty, product.stock) : qty;
      this.items.push({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        original_price: product.original_price ? Number(product.original_price) : null,
        image_url: product.image_url,
        stock: product.stock || 99,
        quantity: addQty
      });
      this.showToast(`Added "${product.name}" to cart!`, 'success');
    }

    this.saveCart();

    if (shouldOpenDrawer) {
      this.openDrawer();
    }
  },

  updateQuantity(productId, quantity) {
    const qty = parseInt(quantity, 10);
    const itemIndex = this.items.findIndex(item => item.id === productId);

    if (itemIndex > -1) {
      if (qty <= 0) {
        this.removeFromCart(productId);
        return;
      }

      const item = this.items[itemIndex];
      if (item.stock && qty > item.stock) {
        this.showToast(`Maximum ${item.stock} items available in stock.`, 'error');
        item.quantity = item.stock;
      } else {
        item.quantity = qty;
      }
      this.saveCart();
    }
  },

  removeFromCart(productId) {
    const item = this.items.find(i => i.id === productId);
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
    if (item) {
      this.showToast(`Removed "${item.name}" from cart`, 'info');
    }
  },

  clearCart() {
    this.items = [];
    this.coupon = null;
    this.saveCart();
  },

  applyCoupon(code) {
    const normalized = (code || '').trim().toUpperCase();
    if (normalized === 'CODEALPHA10') {
      this.coupon = { code: 'CODEALPHA10', percent: 10, label: '10% Off Sitewide' };
      this.saveCart();
      this.showToast('Promo code CODEALPHA10 applied (-10%)!', 'success');
      return { success: true, message: 'Coupon applied successfully' };
    } else {
      this.showToast('Invalid promo code. Try "CODEALPHA10"', 'error');
      return { success: false, message: 'Invalid coupon code' };
    }
  },

  removeCoupon() {
    this.coupon = null;
    this.saveCart();
    this.showToast('Promo code removed', 'info');
  },

  getTotals() {
    const subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemsCount = this.items.reduce((sum, item) => sum + item.quantity, 0);

    let discount = 0;
    if (this.coupon && this.coupon.percent) {
      discount = Math.round((subtotal * (this.coupon.percent / 100)) * 100) / 100;
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const tax = Math.round((discountedSubtotal * 0.08) * 100) / 100;
    const shipping = subtotal === 0 ? 0 : (subtotal >= 50 ? 0.00 : 5.99);
    const total = Math.round((discountedSubtotal + tax + shipping) * 100) / 100;

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      discount,
      tax,
      shipping,
      total,
      itemsCount,
      freeShippingThreshold: 50,
      amountToFreeShipping: Math.max(0, Math.round((50 - subtotal) * 100) / 100)
    };
  },

  updateBadges() {
    const totals = this.getTotals();
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
      badge.textContent = totals.itemsCount;
      badge.style.display = totals.itemsCount > 0 ? 'flex' : 'none';
    });
  },

  renderDrawerMarkup() {
    if (document.getElementById('cartDrawerOverlay')) return;

    const drawerHtml = `
      <div class="cart-drawer-overlay" id="cartDrawerOverlay" onclick="Cart.closeDrawerOnOverlay(event)">
        <div class="cart-drawer" onclick="event.stopPropagation()">
          <div class="drawer-header">
            <div class="drawer-title">
              Your Shopping Cart (<span id="drawerItemsCount">0</span>)
            </div>
            <button class="modal-close" style="position: static;" onclick="Cart.closeDrawer()" aria-label="Close cart">&times;</button>
          </div>

          <div class="drawer-body" id="drawerBody">
            <!-- Items rendered via JS -->
          </div>

          <div class="drawer-footer" id="drawerFooter">
            <!-- Footer rendered via JS -->
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', drawerHtml);
  },

  renderDrawerItems() {
    const body = document.getElementById('drawerBody');
    const footer = document.getElementById('drawerFooter');
    const countEl = document.getElementById('drawerItemsCount');

    if (!body || !footer) return;

    const totals = this.getTotals();
    if (countEl) countEl.textContent = totals.itemsCount;

    if (this.items.length === 0) {
      body.innerHTML = `
        <div class="empty-cart-state">
          <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
          <h3 style="font-size: 1.1rem; font-weight: 700;">Your cart is empty</h3>
          <p style="font-size: 0.88rem; color: var(--text-secondary);">Browse our catalog and add items to your cart!</p>
          <button class="btn btn-primary btn-sm" onclick="Cart.closeDrawer(); window.location.href='/index.html'">
            Start Shopping
          </button>
        </div>
      `;
      footer.style.display = 'none';
      return;
    }

    footer.style.display = 'flex';

    body.innerHTML = this.items.map(item => `
      <div class="cart-item-row">
        <img src="${item.image_url}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)}</div>
          <div class="cart-item-actions">
            <div class="quantity-stepper">
              <button onclick="Cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
              <input type="text" value="${item.quantity}" readonly />
              <button onclick="Cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
            <button class="btn-remove-item" onclick="Cart.removeFromCart(${item.id})">Remove</button>
          </div>
        </div>
      </div>
    `).join('');

    const freeShippingMsg = totals.amountToFreeShipping > 0
      ? `Add <strong>$${totals.amountToFreeShipping.toFixed(2)}</strong> more for <strong>FREE shipping</strong>!`
      : `🎉 You unlocked <strong>FREE Shipping</strong>!`;

    footer.innerHTML = `
      <div class="shipping-progress-wrap">
        ${freeShippingMsg}
      </div>
      <div class="summary-line">
        <span>Subtotal</span>
        <span style="font-weight: 700;">$${totals.subtotal.toFixed(2)}</span>
      </div>
      ${totals.discount > 0 ? `
        <div class="summary-line" style="color: var(--accent);">
          <span>Discount (CODEALPHA10)</span>
          <span>-$${totals.discount.toFixed(2)}</span>
        </div>
      ` : ''}
      <div class="summary-line total">
        <span>Estimated Total</span>
        <span>$${totals.total.toFixed(2)}</span>
      </div>
      <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
        <a href="/cart.html" class="btn btn-secondary btn-full btn-sm" onclick="Cart.closeDrawer()">View Cart</a>
        <a href="/checkout.html" class="btn btn-primary btn-full btn-sm" onclick="Cart.closeDrawer()">Checkout</a>
      </div>
    `;
  },

  openDrawer() {
    this.renderDrawerItems();
    const overlay = document.getElementById('cartDrawerOverlay');
    if (overlay) overlay.classList.add('open');
  },

  closeDrawer() {
    const overlay = document.getElementById('cartDrawerOverlay');
    if (overlay) overlay.classList.remove('open');
  },

  closeDrawerOnOverlay(e) {
    if (e.target === e.currentTarget) {
      this.closeDrawer();
    }
  },

  showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
};

window.Cart = Cart;
