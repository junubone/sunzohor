/**
 * SUNZOHOR — Main Bootstrap (Layer 2: Orchestration)
 * Initializes all UI systems on every page load
 */

document.addEventListener('DOMContentLoaded', function() {
  'use strict';

  const { ui, cart, wishlist } = window.SUNZOHOR || {};
  if (!ui) { console.error('SUNZOHOR UI not loaded'); return; }

  /* 1. Init Navbar */
  ui.initNavbar();

  /* 2. Update Badges */
  ui.updateAllBadges();

  /* 3. Scroll Animations */
  ui.initScrollAnimations();

  /* 4. Listen for cart/wishlist changes to update badges */
  document.addEventListener('cart:updated',     () => ui.updateCartBadge());
  document.addEventListener('wishlist:updated', () => ui.updateWishlistBadge());

  /* 5. Back to Top Button */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.style.opacity  = window.scrollY > 400 ? '1' : '0';
      backToTop.style.pointerEvents = window.scrollY > 400 ? 'auto' : 'none';
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* 6. Newsletter Form */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const email = this.querySelector('input[type="email"]')?.value;
      if (email) {
        ui.showToast({
          title: '🎉 You\'re subscribed!',
          message: 'Welcome to Sunzohor. Exclusive deals incoming.',
          type: 'success',
        });
        this.reset();
      }
    });
  }

  /* 7. Smooth anchor navigation */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  console.log('✅ Sunzohor initialized — Juba, South Sudan 🇸🇸');
});
