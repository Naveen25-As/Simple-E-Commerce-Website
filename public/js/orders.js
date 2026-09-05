// Orders History Page Logic
const OrdersPage = {
  orders: [],

  init() {
    Auth.init();
    Cart.init();

    this.checkAndLoadOrders();

    window.addEventListener('auth:change', () => {
      this.checkAndLoadOrders();
    });
  },

  async checkAndLoadOrders() {
    const container = document.getElementById('ordersContainer');
    if (!container) return;

    if (!Auth.currentUser) {
      container.innerHTML = `
        <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 4.5rem 1.5rem; text-align: center; max-width: 540px; margin: 2rem auto 4rem;">
          <svg style="width: 64px; height: 64px; color: var(--primary); margin: 0 auto 1.25rem;" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
          <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem;">Sign In to View Orders</h2>
          <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.95rem;">
            Please log in with your CodeAlpha account to view your past purchases, shipment statuses, and official receipts.
          </p>
          <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
            <button class="btn btn-primary" onclick="Auth.openModal('login')">Sign In</button>
            <button class="btn btn-secondary" onclick="Auth.openModal('login'); Auth.fillDemoCredentials();">Use Demo Account</button>
          </div>
        </div>
      `;
      return;
    }

    try {
      container.innerHTML = `
        <div style="text-align: center; padding: 4rem 1rem;">
          <div style="display: inline-block; width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
          <p style="margin-top: 1rem; color: var(--text-muted);">Fetching your orders...</p>
        </div>
      `;

      const res = await API.getMyOrders();
      this.orders = res.orders || [];
      this.renderOrders();
    } catch (err) {
      console.error('Failed to load orders:', err);
      container.innerHTML = `
        <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 3rem 1.5rem; text-align: center; max-width: 500px; margin: 2rem auto;">
          <h3 style="color: var(--danger); font-size: 1.2rem; margin-bottom: 0.5rem;">Failed to Load Orders</h3>
          <p style="color: var(--text-secondary); margin-bottom: 1rem;">${err.message}</p>
          <button class="btn btn-secondary btn-sm" onclick="OrdersPage.checkAndLoadOrders()">Try Again</button>
        </div>
      `;
    }
  },

  renderOrders() {
    const container = document.getElementById('ordersContainer');
    if (!container) return;

    if (this.orders.length === 0) {
      container.innerHTML = `
        <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 4.5rem 1.5rem; text-align: center; max-width: 540px; margin: 2rem auto 4rem;">
          <svg style="width: 64px; height: 64px; color: var(--text-muted); margin: 0 auto 1rem;" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          <h2 style="font-size: 1.4rem; font-weight: 700; margin-bottom: 0.5rem;">No Orders Found</h2>
          <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">You have not placed any orders yet. Check out our latest products!</p>
          <a href="/index.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; margin-bottom: 4rem;">
        ${this.orders.map(ord => {
          const dateStr = ord.created_at ? new Date(ord.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          }) : 'Recently';

          return `
            <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm);">
              <!-- Order Header -->
              <div style="padding: 1.25rem 1.5rem; background: var(--bg-subtle); border-bottom: 1px solid var(--border-color); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem;">
                <div>
                  <span style="font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700; display: block;">Order Reference</span>
                  <strong style="font-size: 1.1rem; color: var(--primary);">${ord.order_number}</strong>
                </div>
                <div style="display: flex; gap: 1.5rem; align-items: center; font-size: 0.88rem;">
                  <div>
                    <span style="color: var(--text-muted); display: block; font-size: 0.78rem;">Date Placed</span>
                    <strong>${dateStr}</strong>
                  </div>
                  <div>
                    <span style="color: var(--text-muted); display: block; font-size: 0.78rem;">Total Amount</span>
                    <strong style="color: var(--text-primary);">$${Number(ord.total_amount).toFixed(2)}</strong>
                  </div>
                  <div>
                    <span class="stock-pill stock-in">● ${ord.order_status || 'Processing'}</span>
                  </div>
                </div>
              </div>

              <!-- Order Body (Items List) -->
              <div style="padding: 1.5rem;">
                <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.25rem;">
                  ${ord.items.map(item => `
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-bottom: 1px dashed var(--border-color); padding-bottom: 0.75rem;">
                      <div style="display: flex; align-items: center; gap: 0.75rem;">
                        ${item.product_image ? `<img src="${item.product_image}" alt="${item.product_name}" style="width: 50px; height: 50px; border-radius: var(--radius-md); object-fit: cover;" />` : ''}
                        <div>
                          <h4 style="font-size: 0.95rem; font-weight: 600;">${item.product_name}</h4>
                          <span style="font-size: 0.8rem; color: var(--text-secondary);">Quantity: ${item.quantity} × $${Number(item.price).toFixed(2)}</span>
                        </div>
                      </div>
                      <div style="font-weight: 700; font-size: 0.95rem;">
                        $${Number(item.total_price).toFixed(2)}
                      </div>
                    </div>
                  `).join('')}
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
                  <div style="font-size: 0.85rem; color: var(--text-secondary);">
                    Delivering to: <strong>${ord.shipping_address}</strong> • Paid via ${ord.payment_method}
                  </div>
                  <a href="/order-confirmation.html?id=${ord.id}" class="btn btn-secondary btn-sm">
                    View Full Receipt &rarr;
                  </a>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
};

document.addEventListener('DOMContentLoaded', () => OrdersPage.init());
