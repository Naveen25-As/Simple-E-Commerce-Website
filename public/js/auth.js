// Auth Module
const Auth = {
  currentUser: null,

  init() {
    this.loadUser();
    this.renderModal();
    this.updateNavUI();
  },

  loadUser() {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        this.currentUser = JSON.parse(stored);
      }
    } catch (e) {
      this.currentUser = null;
    }

    if (API.getToken()) {
      API.getProfile()
        .then(res => {
          if (res.user) {
            this.currentUser = res.user;
            localStorage.setItem('user', JSON.stringify(res.user));
            this.updateNavUI();
          }
        })
        .catch(() => {
          this.logout(false);
        });
    }
  },

  updateNavUI() {
    const authContainers = document.querySelectorAll('.auth-nav-slot');
    authContainers.forEach(container => {
      if (this.currentUser) {
        container.innerHTML = `
          <div class="user-menu">
            <button class="btn btn-secondary btn-sm" id="userMenuBtn" onclick="Auth.toggleDropdown(event)">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
              </svg>
              <span>${this.escapeHtml(this.currentUser.name)}</span>
              <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
            <div class="user-dropdown" id="userDropdown">
              <div style="padding: 0.5rem 1rem; font-size: 0.78rem; color: var(--text-muted);">
                Signed in as<br><strong>${this.escapeHtml(this.currentUser.email)}</strong>
              </div>
              <div class="user-dropdown-divider"></div>
              <a href="/orders.html">
                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                My Orders
              </a>
              <a href="/index.html">
                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                Browse Store
              </a>
              <div class="user-dropdown-divider"></div>
              <button onclick="Auth.logout()">
                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                Sign Out
              </button>
            </div>
          </div>
        `;
      } else {
        container.innerHTML = `
          <button class="btn btn-primary btn-sm" onclick="Auth.openModal('login')">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
            </svg>
            <span>Sign In</span>
          </button>
        `;
      }
    });
  },

  toggleDropdown(e) {
    if (e) e.stopPropagation();
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
      dropdown.classList.toggle('show');
    }
  },

  renderModal() {
    if (document.getElementById('authModalOverlay')) return;

    const modalHtml = `
      <div class="modal-overlay" id="authModalOverlay" onclick="Auth.closeModalOnOverlay(event)">
        <div class="modal-content" onclick="event.stopPropagation()">
          <button class="modal-close" onclick="Auth.closeModal()" aria-label="Close modal">&times;</button>
          
          <div class="modal-tabs">
            <button class="modal-tab active" id="tabLoginBtn" onclick="Auth.switchTab('login')">Sign In</button>
            <button class="modal-tab" id="tabRegisterBtn" onclick="Auth.switchTab('register')">Create Account</button>
          </div>

          <!-- Sign In Form -->
          <form id="loginForm" onsubmit="Auth.handleLogin(event)">
            <div class="form-group" style="margin-bottom: 1rem;">
              <label for="loginEmail">Email Address</label>
              <input type="email" id="loginEmail" placeholder="your@email.com" required autocomplete="email" />
            </div>
            <div class="form-group" style="margin-bottom: 1.25rem;">
              <label for="loginPassword">Password</label>
              <input type="password" id="loginPassword" placeholder="••••••••" required autocomplete="current-password" />
            </div>
            <button type="submit" class="btn btn-primary btn-full" id="loginSubmitBtn">Sign In</button>

            <div style="margin-top: 1rem; text-align: center;">
              <button type="button" class="btn btn-secondary btn-sm" style="font-size: 0.78rem;" onclick="Auth.fillDemoCredentials()">
                ⚡ Fill Demo Account (demo@example.com)
              </button>
            </div>
          </form>

          <!-- Register Form -->
          <form id="registerForm" style="display: none;" onsubmit="Auth.handleRegister(event)">
            <div class="form-group" style="margin-bottom: 1rem;">
              <label for="regName">Full Name</label>
              <input type="text" id="regName" placeholder="John Doe" required autocomplete="name" />
            </div>
            <div class="form-group" style="margin-bottom: 1rem;">
              <label for="regEmail">Email Address</label>
              <input type="email" id="regEmail" placeholder="your@email.com" required autocomplete="email" />
            </div>
            <div class="form-group" style="margin-bottom: 1.25rem;">
              <label for="regPassword">Password (6+ chars)</label>
              <input type="password" id="regPassword" placeholder="••••••••" minlength="6" required autocomplete="new-password" />
            </div>
            <button type="submit" class="btn btn-primary btn-full" id="regSubmitBtn">Create Account</button>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // Close dropdown on click outside
    document.addEventListener('click', (e) => {
      const dropdown = document.getElementById('userDropdown');
      const btn = document.getElementById('userMenuBtn');
      if (dropdown && !dropdown.contains(e.target) && !btn?.contains(e.target)) {
        dropdown.classList.remove('show');
      }
    });
  },

  openModal(tab = 'login') {
    this.switchTab(tab);
    const modal = document.getElementById('authModalOverlay');
    if (modal) modal.classList.add('open');
  },

  closeModal() {
    const modal = document.getElementById('authModalOverlay');
    if (modal) modal.classList.remove('open');
  },

  closeModalOnOverlay(e) {
    if (e.target === e.currentTarget) {
      this.closeModal();
    }
  },

  switchTab(tab) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabLoginBtn = document.getElementById('tabLoginBtn');
    const tabRegisterBtn = document.getElementById('tabRegisterBtn');

    if (!loginForm || !registerForm) return;

    if (tab === 'login') {
      loginForm.style.display = 'block';
      registerForm.style.display = 'none';
      tabLoginBtn.classList.add('active');
      tabRegisterBtn.classList.remove('active');
    } else {
      loginForm.style.display = 'none';
      registerForm.style.display = 'block';
      tabLoginBtn.classList.remove('active');
      tabRegisterBtn.classList.add('active');
    }
  },

  fillDemoCredentials() {
    const emailInput = document.getElementById('loginEmail');
    const passInput = document.getElementById('loginPassword');
    if (emailInput && passInput) {
      emailInput.value = 'demo@example.com';
      passInput.value = 'password123';
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginSubmitBtn');

    try {
      btn.disabled = true;
      btn.textContent = 'Signing in...';

      const res = await API.login(email, password);
      API.setToken(res.token);
      this.currentUser = res.user;
      localStorage.setItem('user', JSON.stringify(res.user));

      Cart.showToast(`Welcome back, ${res.user.name}!`, 'success');
      this.closeModal();
      this.updateNavUI();

      // Trigger custom auth event
      window.dispatchEvent(new CustomEvent('auth:change', { detail: res.user }));
    } catch (err) {
      Cart.showToast(err.message || 'Failed to sign in', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const btn = document.getElementById('regSubmitBtn');

    try {
      btn.disabled = true;
      btn.textContent = 'Creating account...';

      const res = await API.register(name, email, password);
      API.setToken(res.token);
      this.currentUser = res.user;
      localStorage.setItem('user', JSON.stringify(res.user));

      Cart.showToast(`Account created! Welcome, ${res.user.name}!`, 'success');
      this.closeModal();
      this.updateNavUI();

      window.dispatchEvent(new CustomEvent('auth:change', { detail: res.user }));
    } catch (err) {
      Cart.showToast(err.message || 'Failed to register', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Create Account';
    }
  },

  logout(showToastMsg = true) {
    API.setToken(null);
    localStorage.removeItem('user');
    this.currentUser = null;
    this.updateNavUI();
    if (showToastMsg) {
      Cart.showToast('You have been signed out', 'info');
    }
    window.dispatchEvent(new CustomEvent('auth:change', { detail: null }));
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
};

window.Auth = Auth;
