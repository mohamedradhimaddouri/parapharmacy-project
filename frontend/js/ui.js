/**
 * ====================================================
 * Common UI Components - Navbar, Footer, Chatbot
 * ====================================================
 */

const UI = {
  /**
   * Render the main navbar based on user authentication state
   */
  renderNavbar(activePage = '') {
    const user = API.getUser();
    const isAuth = !!user;

    const userMenu = isAuth ? `
      <div class="user-menu">
        <button class="nav-icon-btn" id="userMenuBtn" title="Account">
          <i class="fas fa-user"></i>
        </button>
        <div class="user-dropdown" id="userDropdown">
          <div class="user-info">
            <div class="user-info-name">${user.first_name} ${user.last_name}</div>
            <div class="user-info-email">${user.email}</div>
          </div>
          <a href="/pages/profile.html"><i class="fas fa-user-circle"></i> My Profile</a>
          <a href="/pages/orders.html"><i class="fas fa-box"></i> My Orders</a>
          <a href="/pages/wishlist.html"><i class="fas fa-heart"></i> Wishlist</a>
          ${user.role === 'admin' ? '<a href="/pages/admin/dashboard.html"><i class="fas fa-cog"></i> Admin Panel</a>' : ''}
          ${user.role === 'manager' ? '<a href="/pages/manager/dashboard.html"><i class="fas fa-warehouse"></i> Manager Panel</a>' : ''}
          <button onclick="UI.logout()"><i class="fas fa-sign-out-alt"></i> Logout</button>
        </div>
      </div>
    ` : `
      <a href="/pages/login.html" class="nav-icon-btn" title="Login">
        <i class="fas fa-user"></i>
      </a>
    `;

    return `
      <nav class="navbar">
        <div class="navbar-top">
          <div class="container">
            <div><i class="fas fa-phone"></i> +216 71 234 567</div>
            <div>
              <a href="/pages/contact.html"><i class="fas fa-envelope"></i> Contact</a>
              <span style="margin: 0 0.5rem">|</span>
              ${isAuth ? '' : '<a href="/pages/login.html">Login</a> | <a href="/pages/register.html">Register</a>'}
            </div>
          </div>
        </div>

        <div class="navbar-main">
          <div class="container">
            <a href="/index.html" class="logo">
              <div class="logo-icon"><i class="fas fa-prescription-bottle-medical"></i></div>
              <span>ParaPharma</span>
            </a>

            <div class="search-bar">
              <input type="text" id="searchInput" placeholder="Search products, brands, categories..." autocomplete="off">
              <button onclick="UI.handleSearch()"><i class="fas fa-search"></i></button>
              <div class="search-suggestions" id="searchSuggestions"></div>
            </div>

            <div class="nav-actions">
              <button class="nav-icon-btn theme-toggle" onclick="Theme.toggle()" title="Toggle theme">
                <i class="fas fa-moon"></i>
              </button>

              ${isAuth ? `
                <button class="nav-icon-btn" id="notifBtn" title="Notifications">
                  <i class="fas fa-bell"></i>
                  <span class="badge" id="notifBadge" style="display:none">0</span>
                </button>
              ` : ''}

              <a href="/pages/wishlist.html" class="nav-icon-btn" title="Wishlist">
                <i class="fas fa-heart"></i>
              </a>

              <a href="/pages/cart.html" class="nav-icon-btn" title="Cart">
                <i class="fas fa-shopping-cart"></i>
                <span class="badge cart-badge" style="display:none">0</span>
              </a>

              ${userMenu}
            </div>
          </div>
        </div>

        <div class="navbar-bottom">
          <div class="container">
            <ul class="nav-menu">
              <li><a href="/index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a></li>
              <li><a href="/pages/products.html" class="${activePage === 'products' ? 'active' : ''}">Products</a></li>
              <li><a href="/pages/products.html?category=vitamins-supplements">Vitamins</a></li>
              <li><a href="/pages/products.html?category=skincare">Skincare</a></li>
              <li><a href="/pages/products.html?category=baby-care">Baby Care</a></li>
              <li><a href="/pages/products.html?category=medical-devices">Medical</a></li>
              <li><a href="/pages/contact.html" class="${activePage === 'contact' ? 'active' : ''}">Contact</a></li>
            </ul>
          </div>
        </div>
      </nav>
    `;
  },

  /**
   * Render footer
   */
  renderFooter() {
    return `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:1rem;">
                <div class="logo-icon"><i class="fas fa-prescription-bottle-medical"></i></div>
                <span style="font-size:1.5rem; font-weight:800; color:white;">ParaPharma</span>
              </div>
              <p style="color: var(--gray-400); margin-bottom: 1rem;">
                Your trusted online parapharmacy for health, wellness, and beauty products.
              </p>
              <div class="social-links">
                <a href="#"><i class="fab fa-facebook"></i></a>
                <a href="#"><i class="fab fa-instagram"></i></a>
                <a href="#"><i class="fab fa-twitter"></i></a>
                <a href="#"><i class="fab fa-linkedin"></i></a>
              </div>
            </div>

            <div>
              <h4>Shop</h4>
              <ul>
                <li><a href="/pages/products.html">All Products</a></li>
                <li><a href="/pages/products.html?category=vitamins-supplements">Vitamins</a></li>
                <li><a href="/pages/products.html?category=skincare">Skincare</a></li>
                <li><a href="/pages/products.html?featured=true">Featured</a></li>
              </ul>
            </div>

            <div>
              <h4>Customer Service</h4>
              <ul>
                <li><a href="/pages/contact.html">Contact Us</a></li>
                <li><a href="#">FAQ</a></li>
                <li><a href="#">Shipping Info</a></li>
                <li><a href="#">Returns</a></li>
              </ul>
            </div>

            <div>
              <h4>My Account</h4>
              <ul>
                <li><a href="/pages/login.html">Login</a></li>
                <li><a href="/pages/register.html">Register</a></li>
                <li><a href="/pages/orders.html">My Orders</a></li>
                <li><a href="/pages/wishlist.html">Wishlist</a></li>
              </ul>
            </div>

            <div>
              <h4>Contact Info</h4>
              <ul>
                <li><i class="fas fa-map-marker-alt"></i> Avenue Habib Bourguiba, Tunis</li>
                <li><i class="fas fa-phone"></i> +216 71 234 567</li>
                <li><i class="fas fa-envelope"></i> contact@parapharma.tn</li>
                <li><i class="fas fa-clock"></i> Mon-Sat: 8AM-8PM</li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            &copy; 2026 ParaPharma - Parapharmacy E-commerce System. All rights reserved.
          </div>
        </div>
      </footer>
    `;
  },

  /**
   * Render the chatbot widget
   */
  renderChatbot() {
    return `
      <div class="chatbot-tooltip" id="chatbotTooltip">
        <span style="font-size: 1.2rem;">👋</span>
        <span>Need help? Chat with us!</span>
      </div>

      <button class="chatbot-toggle" id="chatbotToggle" title="Chat with us">
        <i class="fas fa-comments" id="chatbotIcon"></i>
      </button>

      <div class="chatbot-window" id="chatbotWindow">
        <div class="chatbot-header">
          <div class="chatbot-avatar"><i class="fas fa-robot"></i></div>
          <div>
            <h4>ParaPharma Assistant</h4>
            <div class="status">Online · Always here for you</div>
          </div>
          <button onclick="UI.toggleChatbot()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="chatbot-messages" id="chatMessages">
          <div class="chat-message bot">
            👋 Hello! I'm your ParaPharma assistant. How can I help you today?
            <div class="chat-suggestions">
              <span class="chat-suggestion" onclick="UI.chatbotAsk('Show me popular products')">Popular products</span>
              <span class="chat-suggestion" onclick="UI.chatbotAsk('How do I track my order?')">Track order</span>
              <span class="chat-suggestion" onclick="UI.chatbotAsk('What are your shipping options?')">Shipping info</span>
            </div>
          </div>
        </div>
        <div class="chatbot-input">
          <input type="text" id="chatInput" placeholder="Type your message..." onkeydown="if(event.key==='Enter') UI.sendChatMessage()">
          <button onclick="UI.sendChatMessage()"><i class="fas fa-paper-plane"></i></button>
        </div>
      </div>
    `;
  },

  /**
   * Initialize page-level UI - inject navbar, footer, chatbot, attach handlers
   */
  init(activePage = '') {
    // Inject navbar
    const navbarMount = document.getElementById('navbar');
    if (navbarMount) navbarMount.innerHTML = this.renderNavbar(activePage);

    // Inject footer
    const footerMount = document.getElementById('footer');
    if (footerMount) footerMount.innerHTML = this.renderFooter();

    // Inject chatbot
    const chatbotMount = document.getElementById('chatbot');
    if (chatbotMount) chatbotMount.innerHTML = this.renderChatbot();

    // Bind events
    this.attachEventHandlers();
    Cart.updateBadge();
    if (API.getToken()) this.loadNotificationCount();
  },

  /**
   * Attach all event handlers for navbar interactions
   */
  attachEventHandlers() {
    // User dropdown toggle
    const userBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');
    if (userBtn) {
      userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('active');
      });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
      if (userDropdown && !e.target.closest('.user-menu')) {
        userDropdown.classList.remove('active');
      }
      const suggestions = document.getElementById('searchSuggestions');
      if (suggestions && !e.target.closest('.search-bar')) {
        suggestions.classList.remove('active');
      }
    });

    // Search with autocomplete
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        this.handleSearchSuggestions(e.target.value);
      }, 300));

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.handleSearch();
      });
    }

    // Chatbot toggle
    // Chatbot toggle
    const chatbotBtn = document.getElementById('chatbotToggle');
    if (chatbotBtn) {
      chatbotBtn.addEventListener('click', () => this.toggleChatbot());
    }

    // Auto-hide tooltip after 8 seconds
    setTimeout(() => {
      const tooltip = document.getElementById('chatbotTooltip');
      if (tooltip) tooltip.classList.add('hidden');
    }, 8000);
  },

  /**
   * Handle main search submit
   */
  handleSearch() {
    const input = document.getElementById('searchInput');
    if (input && input.value.trim()) {
      window.location.href = `/pages/products.html?search=${encodeURIComponent(input.value.trim())}`;
    }
  },

  /**
   * Show search suggestions while typing
   */
  async handleSearchSuggestions(query) {
    const container = document.getElementById('searchSuggestions');
    if (!container) return;

    if (!query || query.length < 2) {
      container.classList.remove('active');
      return;
    }

    try {
      const data = await API.get(`/products/search/suggestions?q=${encodeURIComponent(query)}`);
      if (data.suggestions.length === 0) {
        container.classList.remove('active');
        return;
      }

      container.innerHTML = data.suggestions.map(p => `
        <div class="suggestion-item" onclick="window.location.href='/pages/product-detail.html?id=${p.id}'">
          <div style="width:40px; height:40px; background:var(--gray-100); border-radius:6px; display:flex; align-items:center; justify-content:center; color:var(--primary);">
            ${p.image ? `<img src="${Utils.getImageUrl(p.image)}" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-pills\\'></i>'">` : '<i class="fas fa-pills"></i>'}
          </div>
          <div style="flex:1">
            <div style="font-weight:500">${p.name}</div>
            <div style="color:var(--primary); font-size:0.9rem; font-weight:600">${Utils.formatPrice(p.price)}</div>
          </div>
        </div>
      `).join('');

      container.classList.add('active');
    } catch (error) {
      console.error(error);
    }
  },

  /**
   * Logout user
   */
  logout() {
    API.clearAuth();
    Toast.success('Logged out successfully');
    setTimeout(() => window.location.href = '/index.html', 800);
  },

  /**
   * Toggle chatbot window
   */
  toggleChatbot() {
    const window = document.getElementById('chatbotWindow');
    const button = document.getElementById('chatbotToggle');
    const icon = document.getElementById('chatbotIcon');
    const tooltip = document.getElementById('chatbotTooltip');

    window.classList.toggle('active');
    button.classList.toggle('open');

    if (window.classList.contains('active')) {
      icon.className = 'fas fa-times';
      if (tooltip) tooltip.classList.add('hidden');
    } else {
      icon.className = 'fas fa-comments';
    }
  },

  /**
   * Send a chat message
   */
  sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    this.addChatMessage(message, 'user');
    input.value = '';

    setTimeout(() => this.botReply(message), 600);
  },

  /**
   * Trigger a suggestion click
   */
  chatbotAsk(message) {
    this.addChatMessage(message, 'user');
    setTimeout(() => this.botReply(message), 600);
  },

  /**
   * Add message to chat
   */
  addChatMessage(text, sender) {
    const messages = document.getElementById('chatMessages');
    const msg = document.createElement('div');
    msg.className = `chat-message ${sender}`;
    msg.textContent = text;
    messages.appendChild(msg);
    messages.scrollTop = messages.scrollHeight;
  },

  /**
   * Simple chatbot logic
   */
  botReply(userMessage) {
    const message = userMessage.toLowerCase();
    let reply = "I'd be happy to help! Could you provide more details?";

    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      reply = "Hello! How can I assist you with your parapharmacy needs today?";
    } else if (message.includes('product') || message.includes('popular')) {
      reply = "We have a wide range of products including vitamins, skincare, hair care, baby care and more! Browse our products page or use the search bar to find what you need.";
    } else if (message.includes('order') || message.includes('track')) {
      reply = "You can track your orders by going to your profile menu and clicking 'My Orders'. You'll find all your orders with their current status there.";
    } else if (message.includes('shipping') || message.includes('delivery')) {
      reply = "🚚 We offer fast delivery across Tunisia! Free shipping on orders above 100 TND. Standard delivery takes 2-4 business days.";
    } else if (message.includes('payment')) {
      reply = "💳 We accept Cash on Delivery, Credit/Debit Cards, and Bank Transfers. All transactions are secure!";
    } else if (message.includes('return')) {
      reply = "You can return products within 14 days of delivery if they are unopened and in original condition.";
    } else if (message.includes('vitamin')) {
      reply = "We have a great selection of vitamins! Check our vitamins category for Vitamin C, multivitamins, Omega-3, and more.";
    } else if (message.includes('skincare') || message.includes('skin')) {
      reply = "Our skincare collection includes face creams, sunscreens, and moisturizers from top brands. Check the Skincare category!";
    } else if (message.includes('thank')) {
      reply = "You're very welcome! Is there anything else I can help you with? 😊";
    } else if (message.includes('contact') || message.includes('phone')) {
      reply = "📞 You can reach us at +216 71 234 567 or email us at contact@parapharma.tn. Our hours are Mon-Sat: 8AM-8PM.";
    }

    this.addChatMessage(reply, 'bot');
  },

  /**
   * Load unread notifications count
   */
  async loadNotificationCount() {
    try {
      const data = await API.get('/notifications');
      const badge = document.getElementById('notifBadge');
      if (badge && data.unread_count > 0) {
        badge.textContent = data.unread_count;
        badge.style.display = 'flex';
      }
    } catch (e) { /* silent */ }
  }
};
