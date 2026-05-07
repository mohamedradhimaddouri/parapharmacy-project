/**
 * ====================================================
 * API Client - Centralized HTTP request handling
 * ====================================================
 */

const API_URL = '/api';
const API = {
  /**
   * Get JWT token from localStorage
   */
  getToken() {
    return localStorage.getItem('token');
  },

  /**
   * Get current user from localStorage
   */
  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  /**
   * Set authentication data
   */
  setAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  /**
   * Clear authentication data
   */
  clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /**
   * Build request headers including auth token
   */
  headers(includeContent = true) {
    const headers = {};
    if (includeContent) headers['Content-Type'] = 'application/json';
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  },

  /**
   * Generic fetch wrapper with error handling
   */
  async request(endpoint, options = {}) {
    try {
      const config = {
        ...options,
        headers: { ...this.headers(!options.body || !(options.body instanceof FormData)), ...options.headers }
      };

      // Don't set Content-Type for FormData (browser handles it)
      if (options.body instanceof FormData) {
        delete config.headers['Content-Type'];
      }

      const response = await fetch(`${API_URL}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        // Handle expired tokens
        if (response.status === 401 && this.getToken()) {
          this.clearAuth();
          if (!window.location.pathname.includes('login')) {
            window.location.href = '/pages/login.html';
          }
        }
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Convenience HTTP methods
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body)
    });
  },

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};

/**
 * ====================================================
 * Toast Notifications
 * ====================================================
 */
const Toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'success', duration = 3000) {
    this.init();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
      success: 'fa-check-circle',
      error: 'fa-times-circle',
      warning: 'fa-exclamation-triangle',
      info: 'fa-info-circle'
    };

    toast.innerHTML = `
      <i class="fas ${icons[type]}"></i>
      <span>${message}</span>
    `;

    this.container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success(msg) { this.show(msg, 'success'); },
  error(msg) { this.show(msg, 'error'); },
  warning(msg) { this.show(msg, 'warning'); },
  info(msg) { this.show(msg, 'info'); }
};

/**
 * ====================================================
 * Utility Functions
 * ====================================================
 */
const Utils = {
  /**
   * Format price in Tunisian Dinar
   */
  formatPrice(amount) {
    return parseFloat(amount).toFixed(2) + ' TND';
  },

  /**
   * Format date in user-friendly way
   */
  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  /**
   * Format datetime
   */
  formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  /**
   * Get product image URL or placeholder
   */
  getImageUrl(image) {
    if (!image) return null;
    if (image.startsWith('http')) return image;
    return `/uploads/${image}`;
  },

  /**
   * Generate star rating HTML
   */
  renderStars(rating) {
    const stars = parseFloat(rating) || 0;
    const fullStars = Math.floor(stars);
    const hasHalf = stars % 1 >= 0.5;
    let html = '';
    for (let i = 0; i < fullStars; i++) html += '<i class="fas fa-star"></i>';
    if (hasHalf) html += '<i class="fas fa-star-half-alt"></i>';
    for (let i = 0; i < 5 - Math.ceil(stars); i++) html += '<i class="far fa-star"></i>';
    return html;
  },

  /**
   * Debounce function for search input
   */
  debounce(func, wait = 300) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  },

  /**
   * Get URL query parameter
   */
  getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  },

  /**
   * Truncate text
   */
  truncate(text, length = 100) {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  },

  /**
   * Check if user is authenticated
   */
  requireAuth() {
    const token = API.getToken();
    if (!token) {
      Toast.warning('Please login to continue');
      setTimeout(() => window.location.href = '/pages/login.html', 1000);
      return false;
    }
    return true;
  },

  /**
   * Check if user has required role
   */
  requireRole(...roles) {
    const user = API.getUser();
    if (!user || !roles.includes(user.role)) {
      Toast.error('Access denied');
      setTimeout(() => window.location.href = '/index.html', 1000);
      return false;
    }
    return true;
  }
};

/**
 * ====================================================
 * Theme Manager - Dark / Light mode
 * ====================================================
 */
const Theme = {
  init() {
    const saved = localStorage.getItem('theme') || 'light';
    this.set(saved);
  },

  set(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    // Update theme toggle icons
    document.querySelectorAll('.theme-toggle i').forEach(icon => {
      icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    });
  },

  toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    this.set(current === 'light' ? 'dark' : 'light');
  }
};

/**
 * ====================================================
 * Cart Manager - Local cart for non-authenticated users
 * ====================================================
 */
const Cart = {
  /**
   * Get cart from localStorage
   */
  getLocal() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  },

  /**
   * Save cart to localStorage
   */
  saveLocal(items) {
    localStorage.setItem('cart', JSON.stringify(items));
    this.updateBadge();
  },

  /**
   * Add product to cart - syncs with backend if logged in
   */
  async add(product, quantity = 1) {
    if (API.getToken()) {
      try {
        await API.post('/user/cart', { product_id: product.id, quantity });
        Toast.success(`${product.name} added to cart`);
        this.updateBadge();
      } catch (error) {
        Toast.error(error.message);
      }
    } else {
      const items = this.getLocal();
      const existing = items.find(i => i.product_id === product.id);

      if (existing) {
        existing.quantity += quantity;
      } else {
        items.push({
          product_id: product.id,
          name: product.name,
          price: product.discount_price || product.price,
          image: product.image,
          quantity
        });
      }

      this.saveLocal(items);
      Toast.success(`${product.name} added to cart`);
    }
  },

  /**
   * Remove product from cart
   */
  async remove(itemId, isLocal = false) {
    if (isLocal || !API.getToken()) {
      const items = this.getLocal().filter(i => i.product_id !== itemId);
      this.saveLocal(items);
    } else {
      await API.delete(`/user/cart/${itemId}`);
      this.updateBadge();
    }
  },

  /**
   * Update quantity
   */
  async updateQuantity(itemId, quantity, isLocal = false) {
    if (isLocal || !API.getToken()) {
      const items = this.getLocal();
      const item = items.find(i => i.product_id === itemId);
      if (item) item.quantity = quantity;
      this.saveLocal(items);
    } else {
      await API.put(`/user/cart/${itemId}`, { quantity });
    }
  },

  /**
   * Update navbar badge count
   */
  async updateBadge() {
    let count = 0;
    if (API.getToken()) {
      try {
        const data = await API.get('/user/cart');
        count = data.items.reduce((sum, item) => sum + item.quantity, 0);
      } catch (e) { /* silent fail */ }
    } else {
      count = this.getLocal().reduce((sum, item) => sum + item.quantity, 0);
    }

    document.querySelectorAll('.cart-badge').forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    });
  }
};

/**
 * Initialize on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
  Cart.updateBadge();
});
