/**
 * SUNZOHOR — UI Utilities (Layer 2: Orchestration)
 * Handles toasts, animations, product card rendering, navbar, etc.
 */

(function() {
  'use strict';

  /* ─── Toast Notification System ─── */
  let toastContainer;

  function getToastContainer() {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'toast-container';
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function showToast({ title, message, type = 'info', duration = 3500 }) {
    const icons = { success: '✅', error: '❌', info: '🛒', warning: '⚠️' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <span class="toast-icon">${icons[type] || '💬'}</span>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-msg">${message}</div>` : ''}
      </div>
      <span class="toast-close" aria-label="Close">✕</span>
    `;

    el.querySelector('.toast-close').addEventListener('click', () => removeToast(el));
    getToastContainer().prepend(el);

    setTimeout(() => removeToast(el), duration);
    return el;
  }

  function removeToast(el) {
    el.style.opacity = '0';
    el.style.transform = 'translateX(110%)';
    el.style.transition = 'all 0.3s ease';
    setTimeout(() => el.remove(), 300);
  }

  /* ─── Product Card Renderer ─── */
  function renderProductCard(product, options = {}) {
    const {
      formatCurrency, getDiscountPercent, renderStars, formatReviews
    } = window.SUNZOHOR.products;

    const discount  = getDiscountPercent(product);
    const inWishlist = window.SUNZOHOR.wishlist.has(product.id);

    const badgeHtml = product.badge ? `
      <div class="product-card-badge">
        <span class="badge badge-${product.badge}">${product.badgeText}</span>
      </div>` : '';

    const originalPriceHtml = product.originalPrice ? `
      <span class="original-price">${formatCurrency(product.originalPrice)}</span>
      <span class="discount-tag">-${discount}%</span>` : '';

    return `
      <article class="product-card" data-id="${product.id}" onclick="window.location.href='product.html?id=${product.id}'">
        <div class="product-card-img">
          <div class="product-card-emoji" style="background: linear-gradient(135deg, ${product.color}15 0%, ${product.color}05 100%);">
            <span style="filter: drop-shadow(0 8px 24px ${product.color}66); animation: float 4s ease-in-out infinite;">${product.emoji}</span>
          </div>
          ${badgeHtml}
          <button
            class="product-card-wishlist ${inWishlist ? 'active' : ''}"
            data-wish-id="${product.id}"
            onclick="event.stopPropagation(); window.SUNZOHOR.ui.toggleWishlist('${product.id}', this)"
            aria-label="${inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}"
          >${inWishlist ? '❤️' : '🤍'}</button>
        </div>

        <div class="product-card-body">
          <span class="product-card-category ${product.category}">${product.category === 'car' ? '🚗 Car' : '👶 Baby'}</span>
          <h3 class="product-card-name">${product.name}</h3>
          <div class="product-card-rating">
            <span class="stars">${renderStars(product.rating)}</span>
            <span class="rating-num">${product.rating}</span>
            <span class="review-count">(${formatReviews(product.reviews)})</span>
          </div>
          <div class="product-card-price">
            <span class="current-price">${formatCurrency(product.price)}</span>
            ${originalPriceHtml}
          </div>
        </div>

        <div class="product-card-actions">
          <button
            class="btn btn-primary btn-cart"
            onclick="event.stopPropagation(); window.SUNZOHOR.ui.addToCart('${product.id}')"
            id="atc-${product.id}"
          >
            <span>🛒</span> Add to Cart
          </button>
        </div>
      </article>
    `;
  }

  /* ─── Cart Actions ─── */
  function addToCart(productId) {
    const { getProductById, formatCurrency } = window.SUNZOHOR.products;
    const product = getProductById(productId);
    if (!product) return;

    window.SUNZOHOR.cart.add(productId);
    showToast({
      title: 'Added to cart! 🛒',
      message: `${product.shortName} — ${formatCurrency(product.price)}`,
      type: 'success',
    });
    updateCartBadge();
  }

  function toggleWishlist(productId, btn) {
    const added = window.SUNZOHOR.wishlist.toggle(productId);
    const { getProductById } = window.SUNZOHOR.products;
    const product = getProductById(productId);

    btn.textContent = added ? '❤️' : '🤍';
    btn.classList.toggle('active', added);

    showToast({
      title: added ? 'Added to wishlist ❤️' : 'Removed from wishlist',
      message: product?.shortName || '',
      type: added ? 'success' : 'info',
    });
    updateWishlistBadge();
  }

  /* ─── Badge Updaters ─── */
  function updateCartBadge() {
    const count = window.SUNZOHOR.cart.count();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  function updateWishlistBadge() {
    const count = window.SUNZOHOR.wishlist.count();
    document.querySelectorAll('.wishlist-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  function updateAllBadges() {
    updateCartBadge();
    updateWishlistBadge();
  }

  /* ─── Navbar ─── */
  function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    // Scroll behavior
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    // Mobile hamburger
    const hamburger = document.getElementById('navHamburger');
    const mobileNav = document.getElementById('mobileNav');
    if (hamburger && mobileNav) {
      hamburger.addEventListener('click', () => {
        mobileNav.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', mobileNav.classList.contains('open'));
      });
    }

    // Active link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-links a, .mobile-nav-links a').forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });

    // Search
    const searchInput = document.getElementById('navSearch');
    if (searchInput) {
      searchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          const q = encodeURIComponent(searchInput.value.trim());
          if (q) window.location.href = `shop.html?q=${q}`;
        }
      });
    }
  }

  /* ─── Intersection Observer for animations ─── */
  function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('[data-animate]').forEach(el => {
      el.style.animationPlayState = 'paused';
      observer.observe(el);
    });
  }

  /* ─── Counter Animation ─── */
  function animateCounter(el, target, duration = 2000, suffix = '') {
    let start = 0;
    const startTime = performance.now();
    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.floor(eased * target);
      el.textContent = start.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ─── Promo Code Input ─── */
  function handlePromoCode(code) {
    const CODES = {
      'JUBA10': { discount: 10, type: 'percent', label: '10% off' },
      'WELCOME': { discount: 5, type: 'flat', label: '$5 off' },
      'BABY20': { discount: 20, type: 'percent', label: '20% off baby items' },
    };
    return CODES[code.toUpperCase()] || null;
  }

  /* ─── Product Grid Renderer ─── */
  function renderProductGrid(containerId, products, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!products || products.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1; text-align:center; padding: 4rem 2rem;">
          <div style="font-size:4rem; margin-bottom:1rem;">🔍</div>
          <h3 style="font-family:var(--font-display); margin-bottom:.5rem;">No products found</h3>
          <p style="color:var(--clr-text-2);">Try adjusting your filters or search terms</p>
        </div>`;
      return;
    }

    container.innerHTML = products.map(renderProductCard).join('');
  }

  /* Export */
  window.SUNZOHOR = window.SUNZOHOR || {};
  window.SUNZOHOR.ui = {
    showToast,
    renderProductCard,
    renderProductGrid,
    addToCart,
    toggleWishlist,
    updateAllBadges,
    updateCartBadge,
    updateWishlistBadge,
    initNavbar,
    initScrollAnimations,
    animateCounter,
    handlePromoCode,
  };
})();
