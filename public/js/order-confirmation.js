// Order Confirmation Logic
const OrderConfirmation = {
  order: null,

  async init() {
    Auth.init();
    Cart.init();

    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('id');

    if (!orderId) {
      this.renderError('No order ID provided. Please view your orders list or return to the store.');
      return;
    }

    await this.loadOrder(orderId);
  },

  async loadOrder(id) {
    const container = document.getElementById('receiptContainer');
    try {
      const res = await API.getOrderById(id);
      this.order = res.order;
      this.renderReceipt();
    } catch (err) {
      console.error('Failed to load order:', err);
      this.renderError(err.message || 'Order not found');
    }
  },

  renderReceipt() {
    const container = document.getElementById('receiptContainer');
    const ord = this.order;

    const formattedDate = ord.created_at ? new Date(ord.created_at).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : 'Just now';

    container.innerHTML = `
      <div class="receipt-wrapper">
        <div class="success-header">
          <div class="success-icon">
            <svg width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 style="font-size: 1.8rem; font-weight: 800; margin-bottom: 0.4rem;">Order Confirmed!</h1>
          <p style="color: var(--text-secondary); font-size: 0.95rem;">
            Thank you for your purchase. We have received your order and are preparing it for shipment.
          </p>
        </div>

        <div class="order-badge-row">
          <div>
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block; text-transform: uppercase; font-weight: 700;">Order Reference</span>
            <strong style="font-size: 1.15rem; color: var(--primary);">${ord.order_number}</strong>
          </div>
          <div style="text-align: right;">
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block; text-transform: uppercase; font-weight: 700;">Status</span>
            <span class="stock-pill stock-in" style="font-size: 0.85rem;">
              ● ${ord.order_status || 'Processing'}
            </span>
          </div>
        </div>

        <!-- Order Information Summary -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.75rem; font-size: 0.88rem;">
          <div>
            <h4 style="font-weight: 700; color: var(--text-primary); margin-bottom: 0.35rem;">Customer Details</h4>
            <div style="color: var(--text-secondary); line-height: 1.5;">
              <strong>${ord.customer_name}</strong><br>
              ${ord.customer_email}<br>
              ${ord.customer_phone ? ord.customer_phone + '<br>' : ''}
              Date: ${formattedDate}
            </div>
          </div>
          <div>
            <h4 style="font-weight: 700; color: var(--text-primary); margin-bottom: 0.35rem;">Shipping Address</h4>
            <div style="color: var(--text-secondary); line-height: 1.5;">
              ${ord.shipping_address}
            </div>
            <div style="margin-top: 0.5rem; font-size: 0.85rem;">
              Payment: <strong>${ord.payment_method}</strong> (${ord.payment_status || 'Paid'})
            </div>
          </div>
        </div>

        <!-- Purchased Items Table -->
        <h4 style="font-weight: 700; font-size: 1rem; margin-bottom: 0.5rem; border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">
          Purchased Items (${ord.items.length})
        </h4>

        <table class="receipt-table">
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${ord.items.map(item => `
              <tr>
                <td>
                  <div style="display: flex; align-items: center; gap: 0.75rem;">
                    ${item.product_image ? `<img src="${item.product_image}" alt="${item.product_name}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover;" class="no-print" />` : ''}
                    <div>
                      <strong style="font-size: 0.9rem;">${item.product_name}</strong>
                    </div>
                  </div>
                </td>
                <td style="text-align: center; color: var(--text-secondary);">${item.quantity}</td>
                <td style="text-align: right; color: var(--text-secondary);">$${Number(item.price).toFixed(2)}</td>
                <td style="font-weight: 700;">$${Number(item.total_price).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Total Calculation -->
        <div style="max-width: 300px; margin-left: auto; padding-top: 0.5rem;">
          <div class="summary-line">
            <span>Subtotal:</span>
            <span>$${Number(ord.subtotal).toFixed(2)}</span>
          </div>
          ${Number(ord.discount) > 0 ? `
            <div class="summary-line" style="color: var(--accent);">
              <span>Discount:</span>
              <span>-$${Number(ord.discount).toFixed(2)}</span>
            </div>
          ` : ''}
          <div class="summary-line">
            <span>Estimated Tax:</span>
            <span>$${Number(ord.tax).toFixed(2)}</span>
          </div>
          <div class="summary-line">
            <span>Shipping:</span>
            <span>${Number(ord.shipping_fee) === 0 ? 'FREE' : `$${Number(ord.shipping_fee).toFixed(2)}`}</span>
          </div>
          <div class="summary-line total">
            <span>Amount Paid:</span>
            <span style="color: var(--primary);">$${Number(ord.total_amount).toFixed(2)}</span>
          </div>
        </div>

        <!-- Receipt Action Buttons -->
        <div class="no-print" style="display: flex; flex-wrap: wrap; gap: 1rem; justify-content: center; margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
          <button class="btn btn-secondary" onclick="window.print()">
            🖨️ Print Receipt
          </button>
          <a href="/orders.html" class="btn btn-secondary">
            📋 View All Orders
          </a>
          <a href="/index.html" class="btn btn-primary">
            🛍️ Continue Shopping
          </a>
        </div>
      </div>
    `;
  },

  renderError(msg) {
    const container = document.getElementById('receiptContainer');
    if (!container) return;

    container.innerHTML = `
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 4rem 1.5rem; text-align: center; margin: 3rem auto; max-width: 500px;">
        <h2 style="font-size: 1.4rem; font-weight: 700; color: var(--danger); margin-bottom: 0.5rem;">Receipt Not Found</h2>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">${msg}</p>
        <a href="/index.html" class="btn btn-primary">Return to Store</a>
      </div>
    `;
  }
};

document.addEventListener('DOMContentLoaded', () => OrderConfirmation.init());
