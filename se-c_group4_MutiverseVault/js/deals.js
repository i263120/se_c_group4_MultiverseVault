/* ==========================================================================
   Multiverse Vault — Deals Page Script (Page 6)
   Handles:
     - Discount code clipboard copy with visual "Copied!" feedback
     - "Buy Print" add-to-cart with toast notification
     - Cart counter sync via localStorage (mv_cart key, shared with main.js)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     CONSTANTS
  ------------------------------------------------------------------ */
  const CART_KEY    = 'mv_cart';
  const TOAST_EL_ID = 'deals-toast';
  const TOAST_DURATION_MS = 2800;

  /* ------------------------------------------------------------------
     UTILITY: get the toast element
  ------------------------------------------------------------------ */
  function getToast() {
    return document.getElementById(TOAST_EL_ID);
  }

  /* ------------------------------------------------------------------
     TOAST — show a brief status message in the bottom-right corner
  ------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    const toast = getToast();
    if (!toast) return;

    // Clear any running dismiss timer
    if (toastTimer) clearTimeout(toastTimer);

    toast.textContent = message;
    toast.classList.add('is-visible');

    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
      toastTimer = null;
    }, TOAST_DURATION_MS);
  }

  /* ------------------------------------------------------------------
     CART — read / write helpers (shared localStorage key with main.js)
  ------------------------------------------------------------------ */
  function readCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (_) {
      return [];
    }
  }

  function writeCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (_) { /* storage unavailable, degrade gracefully */ }
  }

  /* ------------------------------------------------------------------
     CART COUNTER — update the navbar cart count badge
  ------------------------------------------------------------------ */
  function refreshCartCounter() {
    const cart    = readCart();
    const total   = cart.reduce(function (sum, item) {
      return sum + (item.quantity || 1);
    }, 0);

    // Update every element with id="nav-cart-count" on the page
    var badges = document.querySelectorAll('#nav-cart-count');
    badges.forEach(function (badge) {
      badge.textContent = total;
    });
  }

  /* ------------------------------------------------------------------
     ADD TO CART — triggered by "Buy Print" buttons
  ------------------------------------------------------------------ */
  function addToCart(title, priceRaw, coverSrc) {
    var cart      = readCart();
    var priceNum  = parseFloat(priceRaw) || 0;

    // Build a simple slug id from the title
    var id = 'deals-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    var catalogBook = window.MultiverseProducts && window.MultiverseProducts.getBookById(id);
    if (catalogBook && typeof catalogBook.price === 'number') {
      priceNum = catalogBook.price;
    }

    // Check if item already in cart — if so, increment quantity
    var existing = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) {
        existing = cart[i];
        break;
      }
    }

    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      cart.push({
        id:       id,
        title:    title,
        price:    priceNum,
        image:    coverSrc,
        quantity: 1,
        format:   'Print Edition',
        category: 'Deals'
      });
    }

    writeCart(cart);
    refreshCartCounter();
    showToast('\u2714 "' + title + '" added to cart!');
  }

  /* ------------------------------------------------------------------
     COPY CODE — clipboard copy with "Copied!" button feedback
  ------------------------------------------------------------------ */
  function copyCode(btn, code) {
    // Fallback for older browsers without navigator.clipboard
    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
    }

    var originalText = btn.textContent;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () {
        onCopied(btn, originalText, code);
      }, function () {
        fallbackCopy(code);
        onCopied(btn, originalText, code);
      });
    } else {
      fallbackCopy(code);
      onCopied(btn, originalText, code);
    }
  }

  function onCopied(btn, originalText, code) {
    btn.textContent = 'Copied!';
    btn.classList.add('is-copied');
    btn.setAttribute('aria-label', 'Code ' + code + ' copied to clipboard');
    showToast('\u2714 Code "' + code + '" copied to clipboard!');

    setTimeout(function () {
      btn.textContent = originalText;
      btn.classList.remove('is-copied');
      btn.setAttribute('aria-label', 'Copy discount code ' + code);
    }, 2500);
  }

  /* ------------------------------------------------------------------
     EVENT DELEGATION — single listener on <main> for all buttons
  ------------------------------------------------------------------ */
  function onButtonClick(e) {
    var btn = e.target.closest('button');
    if (!btn) return;

    // Handle Copy Code buttons
    if (btn.classList.contains('deals-copy-btn')) {
      var code = btn.dataset.code;
      if (code) copyCode(btn, code);
      return;
    }

    // Handle Buy Print buttons
    if (btn.classList.contains('deals-buy-btn')) {
      var title = btn.dataset.title || 'Comic';
      var price = btn.dataset.price || '0';
      var cover = btn.dataset.cover || '';
      addToCart(title, price, cover);
      return;
    }
  }

  /* ------------------------------------------------------------------
     FOOTER YEAR — keep the copyright year current
  ------------------------------------------------------------------ */
  function setFooterYear() {
    var el = document.getElementById('footer-year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------
     INIT
  ------------------------------------------------------------------ */
  function init() {
    // Attach single delegated click listener
    var main = document.querySelector('main');
    if (main) main.addEventListener('click', onButtonClick);

    // Sync cart counter on page load
    refreshCartCounter();

    // Update footer year
    setFooterYear();
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
