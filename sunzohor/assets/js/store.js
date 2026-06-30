/**
 * SUNZOHOR — Global State Store (Layer 3: Deterministic)
 * Manages cart, wishlist, and user preferences via localStorage
 */

(function() {
  'use strict';

  const CART_KEY     = 'sunzohor_cart';
  const WISHLIST_KEY = 'sunzohor_wishlist';

  /* ─── Internal Helpers ─── */
  function load(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch { return []; }
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch(e) { console.warn('Storage error:', e); }
  }

  function emit(name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail }));
  }

  /* ─── Cart ─── */
  const cart = {
    getItems() { return load(CART_KEY); },

    add(productId, qty = 1) {
      const items = this.getItems();
      const idx   = items.findIndex(i => i.id === productId);
      if (idx > -1) {
        items[idx].qty = Math.min(items[idx].qty + qty, 99);
      } else {
        items.push({ id: productId, qty });
      }
      save(CART_KEY, items);
      emit('cart:updated', { items, action: 'add', productId });
    },

    remove(productId) {
      const items = this.getItems().filter(i => i.id !== productId);
      save(CART_KEY, items);
      emit('cart:updated', { items, action: 'remove', productId });
    },

    updateQty(productId, qty) {
      if (qty < 1) { this.remove(productId); return; }
      const items = this.getItems();
      const item  = items.find(i => i.id === productId);
      if (item) {
        item.qty = Math.min(qty, 99);
        save(CART_KEY, items);
        emit('cart:updated', { items, action: 'update', productId });
      }
    },

    clear() {
      save(CART_KEY, []);
      emit('cart:updated', { items: [], action: 'clear' });
    },

    count() {
      return this.getItems().reduce((sum, i) => sum + i.qty, 0);
    },

    total() {
      const { PRODUCTS } = window.SUNZOHOR.products;
      return this.getItems().reduce((sum, item) => {
        const p = PRODUCTS.find(p => p.id === item.id);
        return sum + (p ? p.price * item.qty : 0);
      }, 0);
    },

    getEnrichedItems() {
      const { PRODUCTS } = window.SUNZOHOR.products;
      return this.getItems().map(item => {
        const product = PRODUCTS.find(p => p.id === item.id);
        return product ? { ...product, cartQty: item.qty, lineTotal: product.price * item.qty } : null;
      }).filter(Boolean);
    },
  };

  /* ─── Wishlist ─── */
  const wishlist = {
    getItems() { return load(WISHLIST_KEY); },

    has(productId) { return this.getItems().includes(productId); },

    toggle(productId) {
      const items = this.getItems();
      const idx   = items.indexOf(productId);
      if (idx > -1) {
        items.splice(idx, 1);
        save(WISHLIST_KEY, items);
        emit('wishlist:updated', { items, action: 'remove', productId });
        return false;
      } else {
        items.push(productId);
        save(WISHLIST_KEY, items);
        emit('wishlist:updated', { items, action: 'add', productId });
        return true;
      }
    },

    count() { return this.getItems().length; },
  };

  /* Export */
  window.SUNZOHOR        = window.SUNZOHOR || {};
  window.SUNZOHOR.cart   = cart;
  window.SUNZOHOR.wishlist = wishlist;
})();
