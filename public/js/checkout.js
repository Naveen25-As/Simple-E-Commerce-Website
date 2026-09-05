// Checkout Page Logic
const Checkout = {
  selectedPayment: 'Credit Card',

  init() {
    Auth.init();
    Cart.init();

    this.checkCart();
    this.populateUserData();
    this.renderSummary();

    window.addEventListener('auth:change', () => this.populateUserData());
    window.addEventListener('cart:updated', () => {
      this.checkCart();
      this.renderSummary();
    });
  },

  checkCart() {
    const emptyState = document.getElementById('checkoutEmptyState');
    const form = document.getElementById('checkoutForm');

    if (Cart.items.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      if (form) form.style.display = 'none';
    } else {
      if (emptyState) emptyState.style.display = 'none';
      if (form) form.style.display = 'block';
    }
  },

  populateUserData() {
    const banner = document.getElementById('authPromptBanner');
    const nameInput = document.getElementById('custName');
    const emailInput = document.getElementById('custEmail');

    if (Auth.currentUser) {
      if (banner) banner.style.display = 'none';
      if (nameInput && !nameInput.value) nameInput.value = Auth.currentUser.name;
      if (emailInput && !emailInput.value) emailInput.value = Auth.currentUser.email;
    } else {
      if (banner) banner.style.display = 'flex';
    }
  },

  selectPaymentMethod(method) {
    const cardPanel = document.getElementById('cardFieldsPanel');
    const cardOption = document.getElementById('payMethodCard');
    const codOption = document.getElementById('payMethodCod');
    const paypalOption = document.getElementById('payMethodPaypal');

    [cardOption, codOption, paypalOption].forEach(opt => opt?.classList.remove('active'));

    if (method === 'card') {
      this.selectedPayment = 'Credit Card';
      if (cardPanel) cardPanel.style.display = 'block';
      if (cardOption) cardOption.classList.add('active');
    } else if (method === 'cod') {
      this.selectedPayment = 'Cash on Delivery';
      if (cardPanel) cardPanel.style.display = 'none';
      if (codOption) codOption.classList.add('active');
    } else if (method === 'paypal') {
      this.selectedPayment = 'PayPal';
      if (cardPanel) cardPanel.style.display = 'none';
      if (paypalOption) paypalOption.classList.add('active');
    }
  },

  renderSummary() {
    const totals = Cart.getTotals();
    const items = Cart.items;

    const countEl = document.getElementById('summaryCount');
    const miniItems = document.getElementById('checkoutMiniItems');
    const subtotalEl = document.getElementById('coSubtotal');
    const discountRow = document.getElementById('coDiscountRow');
    const discountLabel = document.getElementById('coDiscountLabel');
    const discountVal = document.getElementById('coDiscountVal');
    const taxEl = document.getElementById('coTax');
    const shippingEl = document.getElementById('coShipping');
    const totalEl = document.getElementById('coTotal');

    if (countEl) countEl.textContent = totals.itemsCount;

    if (miniItems) {
      miniItems.innerHTML = items.map(item => `
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <img src="${item.image_url}" alt="${item.name}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover; flex-shrink: 0;" />
          <div style="flex: 1; font-size: 0.85rem; line-height: 1.2;">
            <div style="font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 170px;">${item.name}</div>
            <div style="color: var(--text-muted); font-size: 0.78rem;">Qty: ${item.quantity} × $${item.price.toFixed(2)}</div>
          </div>
          <div style="font-weight: 700; font-size: 0.88rem;">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
      `).join('');
    }

    if (subtotalEl) subtotalEl.textContent = `$${totals.subtotal.toFixed(2)}`;

    if (totals.discount > 0 && discountRow && discountVal) {
      discountRow.style.display = 'flex';
      if (discountLabel && Cart.coupon) discountLabel.textContent = Cart.coupon.code;
      discountVal.textContent = `-$${totals.discount.toFixed(2)}`;
    } else if (discountRow) {
      discountRow.style.display = 'none';
    }

    if (taxEl) taxEl.textContent = `$${totals.tax.toFixed(2)}`;
    if (shippingEl) {
      shippingEl.innerHTML = totals.shipping === 0
        ? '<strong style="color: var(--accent);">FREE</strong>'
        : `$${totals.shipping.toFixed(2)}`;
    }
    if (totalEl) totalEl.textContent = `$${totals.total.toFixed(2)}`;
  },

  async handleSubmit(e) {
    e.preventDefault();

    if (Cart.items.length === 0) {
      Cart.showToast('Your cart is empty!', 'error');
      return;
    }

    const name = document.getElementById('custName').value.trim();
    const email = document.getElementById('custEmail').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const street = document.getElementById('streetAddress').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const zip = document.getElementById('zip').value.trim();
    const submitBtn = document.getElementById('placeOrderBtn');

    if (!name || !email || !street || !city || !state || !zip) {
      Cart.showToast('Please fill out all required shipping fields', 'error');
      return;
    }

    const orderPayload = {
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      shipping_address: {
        street,
        city,
        state,
        zip,
        country: 'United States'
      },
      payment_method: this.selectedPayment,
      coupon_code: Cart.coupon ? Cart.coupon.code : undefined,
      items: Cart.items.map(i => ({
        product_id: i.id,
        quantity: i.quantity
      }))
    };

    try {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span style="display: inline-block; width: 18px; height: 18px; border: 2px solid #fff; border-top-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite; vertical-align: middle; margin-right: 0.5rem;"></span>
        Processing Order...
      `;

      const result = await API.createOrder(orderPayload);

      // Order created successfully!
      Cart.clearCart();
      Cart.showToast('Order placed successfully!', 'success');

      setTimeout(() => {
        window.location.href = `/order-confirmation.html?id=${result.order_id}`;
      }, 400);

    } catch (err) {
      console.error('Order checkout failed:', err);
      Cart.showToast(err.message || 'Failed to place order. Please try again.', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = '🔒 Place Order Now';
    }
  }
};

document.addEventListener('DOMContentLoaded', () => Checkout.init());
