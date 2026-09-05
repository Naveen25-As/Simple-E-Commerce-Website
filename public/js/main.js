// Home / Catalog Application Logic
const App = {
  activeCategory: 'all',
  activeSort: 'featured',
  searchQuery: '',
  onlyFeatured: false,
  products: [],
  categories: [],

  async init() {
    Auth.init();
    Cart.init();

    // Read URL search params
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('category')) {
      this.activeCategory = urlParams.get('category');
    }
    if (urlParams.get('search')) {
      this.searchQuery = urlParams.get('search');
      const searchInput = document.getElementById('headerSearchInput');
      if (searchInput) searchInput.value = this.searchQuery;
    }

    this.setupSearch();
    await this.loadCategories();
    await this.loadProducts();
  },

  setupSearch() {
    const searchInput = document.getElementById('headerSearchInput');
    if (!searchInput) return;

    let timeout = null;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        this.searchQuery = e.target.value.trim();
        this.loadProducts();
      }, 300);
    });
  },

  async loadCategories() {
    try {
      const res = await API.getCategories();
      this.categories = res.categories || [];
      this.renderCategoryPills();
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  },

  renderCategoryPills() {
    const pillsContainer = document.getElementById('categoryPills');
    if (!pillsContainer) return;

    let html = `
      <button class="pill-btn ${this.activeCategory === 'all' ? 'active' : ''}" 
        onclick="App.selectCategory('all')">
        All Products
      </button>
    `;

    this.categories.forEach(cat => {
      const isActive = this.activeCategory.toLowerCase() === cat.category.toLowerCase();
      html += `
        <button class="pill-btn ${isActive ? 'active' : ''}" 
          onclick="App.selectCategory('${cat.category}')">
          ${cat.category} (${cat.count})
        </button>
      `;
    });

    pillsContainer.innerHTML = html;
  },

  selectCategory(category) {
    this.activeCategory = category;
    this.onlyFeatured = false;
    this.renderCategoryPills();
    this.loadProducts();

    // Update browser URL without reloading
    const url = new URL(window.location);
    if (category === 'all') {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', category);
    }
    window.history.pushState({}, '', url);
  },

  filterFeatured() {
    this.onlyFeatured = true;
    this.activeCategory = 'all';
    this.renderCategoryPills();
    this.loadProducts();

    const el = document.getElementById('catalogSection');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  },

  handleSortChange(sortValue) {
    this.activeSort = sortValue;
    this.loadProducts();
  },

  async loadProducts() {
    const grid = document.getElementById('productsGrid');
    const subtitle = document.getElementById('productsSubtitle');

    if (!grid) return;

    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem;">
        <div style="display: inline-block; width: 36px; height: 36px; border: 3px solid var(--border-color); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
        <p style="margin-top: 0.8rem; color: var(--text-muted); font-size: 0.9rem;">Fetching items...</p>
      </div>
    `;

    try {
      const params = {
        category: this.activeCategory,
        sort: this.activeSort,
        search: this.searchQuery,
        featured: this.onlyFeatured ? '1' : ''
      };

      const res = await API.getProducts(params);
      this.products = res.products || [];

      if (subtitle) {
        if (this.searchQuery) {
          subtitle.textContent = `Found ${this.products.length} products matching "${this.searchQuery}"`;
        } else if (this.activeCategory !== 'all') {
          subtitle.textContent = `Showing ${this.products.length} items in ${this.activeCategory}`;
        } else {
          subtitle.textContent = `Showing all ${this.products.length} available tech gear and accessories`;
        }
      }

      this.renderProducts();
    } catch (err) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem;">
          <p style="color: var(--danger); font-weight: 600;">Failed to load products</p>
          <p style="color: var(--text-secondary); font-size: 0.88rem; margin-top: 0.5rem;">${err.message}</p>
          <button class="btn btn-secondary btn-sm" style="margin-top: 1rem;" onclick="App.loadProducts()">Try Again</button>
        </div>
      `;
    }
  },

  renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    if (this.products.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem;">
          <svg style="width: 56px; height: 56px; color: var(--text-muted); margin: 0 auto 1rem;" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.4rem;">No products found</h3>
          <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 400px; margin: 0 auto 1.25rem;">
            We couldn't find any products matching your current category or search criteria.
          </p>
          <button class="btn btn-primary btn-sm" onclick="App.resetFilters()">Reset All Filters</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = this.products.map(p => {
      let discountPct = 0;
      if (p.original_price && p.original_price > p.price) {
        discountPct = Math.round(((p.original_price - p.price) / p.original_price) * 100);
      }

      return `
        <div class="product-card" onclick="window.location.href='/product.html?id=${p.id}'" style="cursor: pointer;">
          <div class="card-img-wrap">
            <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
            ${discountPct > 0 ? `<div class="discount-tag">-${discountPct}%</div>` : ''}
            <div class="category-tag">${p.category}</div>
          </div>
          
          <div class="card-body">
            <div class="product-rating">
              <span>★</span>
              <strong>${p.rating.toFixed(1)}</strong>
              <span class="rating-count">(${p.reviews_count})</span>
              ${p.stock < 5 ? `<span style="margin-left: auto; color: var(--danger); font-size: 0.75rem; font-weight: 600;">Only ${p.stock} left</span>` : ''}
            </div>

            <h3 class="product-name">
              <a href="/product.html?id=${p.id}" onclick="event.stopPropagation()">${p.name}</a>
            </h3>

            <p class="product-desc-snippet">${p.description}</p>

            <div class="card-footer-row">
              <div class="product-prices">
                <span class="current-price">$${p.price.toFixed(2)}</span>
                ${p.original_price ? `<span class="original-price">$${p.original_price.toFixed(2)}</span>` : ''}
              </div>

              <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); App.quickAddToCart(${p.id})">
                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"/></svg>
                Add
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  quickAddToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (product) {
      Cart.addToCart(product, 1, true);
    }
  },

  resetFilters() {
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.onlyFeatured = false;
    const searchInput = document.getElementById('headerSearchInput');
    if (searchInput) searchInput.value = '';
    this.renderCategoryPills();
    this.loadProducts();

    const url = new URL(window.location);
    url.search = '';
    window.history.pushState({}, '', url);
  }
};

window.App = App;
document.addEventListener('DOMContentLoaded', () => App.init());
