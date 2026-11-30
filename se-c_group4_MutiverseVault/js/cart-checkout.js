/* ============================================================
   MULTIVERSE VAULT — CART & CHECKOUT CONTROLLER
   Handles Cart persistence, quantity validation (1..10),
   inline remove confirmation, discount codes, and Checkout
   validation & order creation in localStorage.
   Author: Rayyan Rashid (26i-3292)
   ============================================================ */

(function () {
  'use strict';

  const KEYS = {
    primaryCart: 'multiverseVaultCart',
    legacyCart: 'mv_cart',
    initialized: 'mv_cart_initialized',
    discount: 'mv_cart_discount',
    activePromo: 'mv_active_promo',
    lastOrder: 'mv_last_order',
    orders: 'mv_orders',
    orderSeq: 'mv_order_seq'
  };

  const MIN_QTY = 1;
  const MAX_QTY = 10;

  const PROMO_CODES = {
    MANGA10: { code: 'MANGA10', type: 'percent', value: 10, label: '10% off your order' },
    NOVEL15: { code: 'NOVEL15', type: 'percent', value: 15, label: '15% off your order' },
    VAULT10: { code: 'VAULT10', type: 'percent', value: 10, label: '10% Vault member discount' },
    VAULT20: { code: 'VAULT20', type: 'percent', value: 20, label: '20% collector bundle discount' },
    FREESHIP: { code: 'FREESHIP', type: 'shipping', value: 0, label: 'Free delivery applied' }
  };

  const DEFAULT_CART_ITEMS = [
    {
      key: 'neon-samurai-vol-1-physical',
      id: 'neon-samurai-vol-1',
      title: 'Neon Samurai Vol. 1',
      author: 'Kenji Takahashi',
      cover: '../images/manga/manga-01.jpg',
      type: 'physical',
      price: 1450,
      qty: 1,
      category: 'Manga',
      aiGenerated: true
    },
    {
      key: 'starbound-academy-vol-3-physical',
      id: 'starbound-academy-vol-3',
      title: 'Starbound Academy Vol. 3',
      author: 'Hana Watanabe',
      cover: '../images/manga/manga-02.jpg',
      type: 'physical',
      price: 980,
      qty: 1,
      category: 'Manga',
      aiGenerated: true
    }
  ];

  /* ---- Storage Helpers ---- */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* ignore quota errors */
    }
  }

  function formatRs(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    return 'Rs ' + num.toLocaleString('en-PK');
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeItem(raw, idx) {
    const id = raw.id || 'book-' + idx;
    const type = raw.type || 'physical';
    const key = raw.key || (id + '-' + type);
    let cover = raw.cover || raw.image || '../images/manga/manga-01.jpg';
    if (cover && !cover.startsWith('..') && !cover.startsWith('http') && !cover.startsWith('/')) {
      cover = '../' + cover.replace(/^\.\//, '');
    }
    const parsedQty = parseInt(raw.qty !== undefined ? raw.qty : raw.quantity, 10);
    const qty = Number.isFinite(parsedQty)
      ? Math.min(MAX_QTY, Math.max(MIN_QTY, parsedQty))
      : 1;

    return {
      key: key,
      id: id,
      title: raw.title || 'Multiverse Vault Edition',
      author: raw.author || 'Multiverse Vault Press',
      cover: cover,
      type: type,
      price: Math.max(0, Number(raw.price) || 0),
      qty: qty,
      category: raw.category || 'Print Edition',
      aiGenerated: raw.aiGenerated !== undefined ? Boolean(raw.aiGenerated) : /\.jpg$/i.test(cover)
    };
  }

  function loadCartItems() {
    const primaryRaw = localStorage.getItem(KEYS.primaryCart);
    const legacyRaw = localStorage.getItem(KEYS.legacyCart);
    const wasInitialized = localStorage.getItem(KEYS.initialized) === '1';

    let items = null;
    if (primaryRaw !== null) {
      const parsed = readJSON(KEYS.primaryCart, []);
      if (Array.isArray(parsed)) items = parsed;
    }

    if ((!items || items.length === 0) && legacyRaw !== null) {
      const legacyParsed = readJSON(KEYS.legacyCart, []);
      if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
        items = legacyParsed;
      }
    }

    if (items === null && !wasInitialized) {
      items = DEFAULT_CART_ITEMS.map((item) => Object.assign({}, item));
      localStorage.setItem(KEYS.initialized, '1');
      persistCartItems(items);
    }

    if (!Array.isArray(items)) items = [];
    localStorage.setItem(KEYS.initialized, '1');
    return items.map(normalizeItem);
  }

  function persistCartItems(items) {
    const normalized = items.map(normalizeItem);
    writeJSON(KEYS.primaryCart, normalized);
    writeJSON(KEYS.legacyCart, normalized);
    localStorage.setItem(KEYS.initialized, '1');
    syncCartBadge(normalized);
  }

  function syncCartBadge(items) {
    const list = Array.isArray(items) ? items : loadCartItems();
    const count = list.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    const badge = document.getElementById('cart-badge');
    if (badge) {
      badge.textContent = String(count);
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
    if (typeof window.updateCartUI === 'function') {
      window.updateCartUI();
    }
  }

  function getSavedDiscount() {
    const saved = readJSON(KEYS.discount, null);
    if (saved && saved.code && PROMO_CODES[saved.code]) {
      return PROMO_CODES[saved.code];
    }
    return null;
  }

  function saveDiscount(promoObj) {
    if (!promoObj) {
      localStorage.removeItem(KEYS.discount);
      return;
    }
    writeJSON(KEYS.discount, promoObj);
  }

  function calculateTotals(items, promo) {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    let discountAmount = 0;
    if (promo && subtotal > 0) {
      if (promo.type === 'percent') {
        discountAmount = Math.round((subtotal * promo.value) / 100);
      }
    }
    const shipping = 0;
    const tax = 0;
    const total = Math.max(0, subtotal - discountAmount + shipping + tax);
    return { subtotal, discountAmount, shipping, tax, total };
  }

  /* ============================================================
     CART PAGE CONTROLLER
     ============================================================ */
  function initCartPage() {
    const listEl = document.getElementById('cartItemsList');
    if (!listEl) return;

    const emptyBox = document.getElementById('emptyCartBox');
    const summaryPanel = document.getElementById('cartSummaryPanel');
    const itemCountBadge = document.getElementById('cartItemCountLabel');
    const clearCartBtn = document.getElementById('clearCartBtn');
    const clearConfirmBar = document.getElementById('clearConfirmBar');
    const clearConfirmYes = document.getElementById('clearConfirmYes');
    const clearConfirmCancel = document.getElementById('clearConfirmCancel');
    const restoreSampleBtn = document.getElementById('restoreSampleCartBtn');

    const promoForm = document.getElementById('promoForm');
    const promoInput = document.getElementById('promoCodeInput');
    const promoFeedback = document.getElementById('promoFeedback');

    const subtotalEl = document.getElementById('summarySubtotal');
    const discountRowEl = document.getElementById('summaryDiscountRow');
    const discountLabelEl = document.getElementById('summaryDiscountLabel');
    const discountAmountEl = document.getElementById('summaryDiscount');
    const shippingEl = document.getElementById('summaryShipping');
    const taxEl = document.getElementById('summaryTax');
    const totalEl = document.getElementById('summaryTotal');
    const proceedBtn = document.getElementById('proceedCheckoutBtn');
    const checkoutAlert = document.getElementById('cartCheckoutAlert');

    let pendingRemoveKey = null;
    const invalidInputs = new Set();

    function renderSummary() {
      const items = loadCartItems();
      const promo = items.length > 0 ? getSavedDiscount() : null;
      if (items.length === 0) saveDiscount(null);

      const totals = calculateTotals(items, promo);
      subtotalEl.textContent = formatRs(totals.subtotal);
      shippingEl.textContent = 'Free';
      taxEl.textContent = formatRs(totals.tax);
      totalEl.textContent = formatRs(totals.total);

      if (promo && totals.discountAmount > 0) {
        discountRowEl.hidden = false;
        discountLabelEl.textContent = 'Discount (' + promo.code + ')';
        discountAmountEl.textContent = '- ' + formatRs(totals.discountAmount);
      } else {
        discountRowEl.hidden = true;
      }

      if (promo && promoInput && !promoInput.value) {
        promoInput.value = promo.code;
        setPromoFeedback('valid', promo.code + ' applied: ' + promo.label + '.', true);
      }

      const hasItems = items.length > 0;
      if (proceedBtn) {
        proceedBtn.disabled = !hasItems;
      }
    }

    function setPromoFeedback(type, message, showRemoveLink) {
      if (!promoFeedback) return;
      promoFeedback.className = 'promo-feedback ' + (type === 'valid' ? 'is-valid' : type === 'invalid' ? 'is-invalid' : '');
      promoFeedback.textContent = message;
      if (showRemoveLink) {
        const removeLink = document.createElement('button');
        removeLink.type = 'button';
        removeLink.className = 'promo-remove-link';
        removeLink.textContent = 'Remove';
        removeLink.addEventListener('click', function () {
          saveDiscount(null);
          if (promoInput) promoInput.value = '';
          setPromoFeedback('', '', false);
          renderSummary();
        });
        promoFeedback.appendChild(removeLink);
      }
    }

    function renderCart() {
      const items = loadCartItems();
      const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
      invalidInputs.clear();
      if (checkoutAlert) {
        checkoutAlert.classList.remove('is-visible');
        checkoutAlert.textContent = '';
      }

      if (itemCountBadge) {
        itemCountBadge.textContent = '[' + totalQty + '] ' + (totalQty === 1 ? 'item' : 'items');
      }

      if (clearCartBtn) {
        clearCartBtn.hidden = items.length === 0;
      }

      if (items.length === 0) {
        listEl.innerHTML = '';
        emptyBox.classList.add('is-visible');
        if (clearConfirmBar) clearConfirmBar.classList.remove('is-open');
        if (summaryPanel) summaryPanel.hidden = false;
      } else {
        emptyBox.classList.remove('is-visible');
        listEl.innerHTML = items.map(function (item) {
          const isConfirming = pendingRemoveKey === item.key;
          const lineTotal = item.price * item.qty;
          const editionText = item.type === 'digital' ? 'Digital Edition' : 'Collector Print';
          return (
            '<article class="cart-item" data-key="' + escapeHtml(item.key) + '">' +
              '<div class="cart-item-media">' +
                '<img src="' + escapeHtml(item.cover) + '" alt="Cover art for ' + escapeHtml(item.title) + '" class="cart-item-cover" />' +
                (item.aiGenerated ? '<span class="ai-disclaimer">This image has been generated by Google Gemini.</span>' : '') +
              '</div>' +
              '<div class="cart-item-info">' +
                '<div>' +
                  '<div class="cart-item-badges">' +
                    '<span class="badge-tag">' + escapeHtml(item.category) + '</span>' +
                    '<span class="badge-tag">' + escapeHtml(editionText) + '</span>' +
                  '</div>' +
                  '<h3 class="cart-item-title">' + escapeHtml(item.title) + '</h3>' +
                  '<p class="cart-item-meta">By ' + escapeHtml(item.author) + '</p>' +
                  '<p class="cart-item-unit-price">Unit Price: ' + formatRs(item.price) + '</p>' +
                '</div>' +
                '<div class="cart-item-controls-row">' +
                  '<div class="qty-control-group">' +
                    '<div class="qty-stepper">' +
                      '<button type="button" class="qty-btn js-qty-dec" data-key="' + escapeHtml(item.key) + '" aria-label="Decrease quantity of ' + escapeHtml(item.title) + '">-</button>' +
                      '<input type="number" class="qty-input js-qty-input" data-key="' + escapeHtml(item.key) + '" min="' + MIN_QTY + '" max="' + MAX_QTY + '" step="1" value="' + item.qty + '" aria-label="Quantity for ' + escapeHtml(item.title) + '" />' +
                      '<button type="button" class="qty-btn js-qty-inc" data-key="' + escapeHtml(item.key) + '" aria-label="Increase quantity of ' + escapeHtml(item.title) + '">+</button>' +
                    '</div>' +
                    '<div class="qty-error" role="alert" aria-live="polite"></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="cart-item-side">' +
                '<div class="cart-line-total">' + formatRs(lineTotal) + '</div>' +
                '<button type="button" class="remove-btn js-remove-ask" data-key="' + escapeHtml(item.key) + '" aria-label="Remove ' + escapeHtml(item.title) + '">Remove</button>' +
              '</div>' +
              (isConfirming
                ? '<div class="remove-confirm-box" role="alert">' +
                    '<span>Remove this book?</span>' +
                    '<div class="confirm-actions">' +
                      '<button type="button" class="btn-confirm-yes js-remove-yes" data-key="' + escapeHtml(item.key) + '">Yes</button>' +
                      '<button type="button" class="btn-confirm-cancel js-remove-cancel" data-key="' + escapeHtml(item.key) + '">Cancel</button>' +
                    '</div>' +
                  '</div>'
                : '') +
            '</article>'
          );
        }).join('');
      }

      syncCartBadge(items);
      renderSummary();
    }

    function updateItemQuantity(key, nextQty) {
      const items = loadCartItems();
      const target = items.find((i) => i.key === key);
      if (!target) return;
      target.qty = nextQty;
      persistCartItems(items);
      renderCart();
    }

    /* Delegated click handlers on cart items */
    listEl.addEventListener('click', function (e) {
      const decBtn = e.target.closest('.js-qty-dec');
      const incBtn = e.target.closest('.js-qty-inc');
      const askRemoveBtn = e.target.closest('.js-remove-ask');
      const yesRemoveBtn = e.target.closest('.js-remove-yes');
      const cancelRemoveBtn = e.target.closest('.js-remove-cancel');

      if (decBtn) {
        const key = decBtn.dataset.key;
        const card = decBtn.closest('.cart-item');
        const input = card.querySelector('.js-qty-input');
        const errorEl = card.querySelector('.qty-error');
        const current = parseInt(input.value, 10);
        if (!Number.isFinite(current) || current <= MIN_QTY) {
          errorEl.textContent = 'Enter between 1 and 10';
          input.classList.add('is-invalid');
          return;
        }
        updateItemQuantity(key, Math.min(MAX_QTY, current - 1));
      }

      if (incBtn) {
        const key = incBtn.dataset.key;
        const card = incBtn.closest('.cart-item');
        const input = card.querySelector('.js-qty-input');
        const errorEl = card.querySelector('.qty-error');
        const current = parseInt(input.value, 10);
        if (Number.isFinite(current) && current >= MAX_QTY) {
          errorEl.textContent = 'Enter between 1 and 10';
          input.classList.add('is-invalid');
          return;
        }
        const safeNext = Number.isFinite(current) ? Math.max(MIN_QTY, current + 1) : 1;
        updateItemQuantity(key, Math.min(MAX_QTY, safeNext));
      }

      if (askRemoveBtn) {
        pendingRemoveKey = askRemoveBtn.dataset.key;
        renderCart();
      }

      if (yesRemoveBtn) {
        const key = yesRemoveBtn.dataset.key;
        const nextItems = loadCartItems().filter((i) => i.key !== key);
        pendingRemoveKey = null;
        persistCartItems(nextItems);
        renderCart();
        if (typeof window.showToast === 'function') {
          window.showToast('Book removed from your cart.', 'info');
        }
      }

      if (cancelRemoveBtn) {
        pendingRemoveKey = null;
        renderCart();
      }
    });

    /* Numeric quantity input validation (1 to 10) */
    listEl.addEventListener('input', function (e) {
      const input = e.target.closest('.js-qty-input');
      if (!input) return;

      const key = input.dataset.key;
      const card = input.closest('.cart-item');
      const errorEl = card.querySelector('.qty-error');
      const lineTotalEl = card.querySelector('.cart-line-total');
      const rawVal = input.value.trim();
      const numVal = Number(rawVal);

      const isValidInt =
        rawVal !== '' &&
        /^\d+$/.test(rawVal) &&
        Number.isInteger(numVal) &&
        numVal >= MIN_QTY &&
        numVal <= MAX_QTY;

      if (!isValidInt) {
        invalidInputs.add(key);
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        errorEl.textContent = 'Enter between 1 and 10';
        return;
      }

      invalidInputs.delete(key);
      input.classList.remove('is-invalid');
      input.setAttribute('aria-invalid', 'false');
      errorEl.textContent = '';

      const items = loadCartItems();
      const target = items.find((i) => i.key === key);
      if (target) {
        target.qty = numVal;
        persistCartItems(items);
        if (lineTotalEl) {
          lineTotalEl.textContent = formatRs(target.price * target.qty);
        }
        const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
        if (itemCountBadge) {
          itemCountBadge.textContent = '[' + totalQty + '] ' + (totalQty === 1 ? 'item' : 'items');
        }
        renderSummary();
      }
    });

    /* Clear Cart confirmation */
    if (clearCartBtn && clearConfirmBar) {
      clearCartBtn.addEventListener('click', function () {
        clearConfirmBar.classList.toggle('is-open');
      });
    }

    if (clearConfirmYes) {
      clearConfirmYes.addEventListener('click', function () {
        persistCartItems([]);
        saveDiscount(null);
        if (promoInput) promoInput.value = '';
        setPromoFeedback('', '', false);
        pendingRemoveKey = null;
        if (clearConfirmBar) clearConfirmBar.classList.remove('is-open');
        renderCart();
      });
    }

    if (clearConfirmCancel) {
      clearConfirmCancel.addEventListener('click', function () {
        if (clearConfirmBar) clearConfirmBar.classList.remove('is-open');
      });
    }

    if (restoreSampleBtn) {
      restoreSampleBtn.addEventListener('click', function () {
        persistCartItems(DEFAULT_CART_ITEMS);
        renderCart();
        if (typeof window.showToast === 'function') {
          window.showToast('Sample books added back to your Vault cart.', 'success');
        }
      });
    }

    /* Discount Code Form */
    if (promoForm) {
      promoForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const items = loadCartItems();
        if (items.length === 0) {
          setPromoFeedback('invalid', 'Add at least one book before applying a discount code.', false);
          return;
        }
        const code = (promoInput.value || '').trim().toUpperCase();
        if (!code) {
          setPromoFeedback('invalid', 'Please enter a discount code.', false);
          promoInput.focus();
          return;
        }
        const promo = PROMO_CODES[code];
        if (!promo) {
          saveDiscount(null);
          setPromoFeedback('invalid', 'Invalid discount code "' + code + '". Try MANGA10, NOVEL15, or VAULT10.', false);
          renderSummary();
          return;
        }
        saveDiscount(promo);
        setPromoFeedback('valid', promo.code + ' applied: ' + promo.label + '.', true);
        renderSummary();
        if (typeof window.showToast === 'function') {
          window.showToast('Discount code ' + promo.code + ' applied!', 'success');
        }
      });
    }

    /* Pre-fill copied promo from Deals page if present and no discount set yet */
    if (!getSavedDiscount() && promoInput) {
      const copiedPromo = readJSON(KEYS.activePromo, '');
      if (typeof copiedPromo === 'string' && PROMO_CODES[copiedPromo.toUpperCase()]) {
        promoInput.value = copiedPromo.toUpperCase();
      }
    }

    /* Proceed to Checkout */
    if (proceedBtn) {
      proceedBtn.addEventListener('click', function () {
        const items = loadCartItems();
        if (items.length === 0) {
          checkoutAlert.textContent = 'Your cart is empty. Add a book before proceeding to checkout.';
          checkoutAlert.classList.add('is-visible');
          return;
        }
        if (invalidInputs.size > 0) {
          checkoutAlert.textContent = 'Please fix invalid book quantities (enter between 1 and 10) before proceeding.';
          checkoutAlert.classList.add('is-visible');
          return;
        }
        persistCartItems(items);
        window.location.href = 'checkout.html';
      });
    }

    renderCart();
  }

  /* ============================================================
     CHECKOUT PAGE CONTROLLER
     ============================================================ */
  function initCheckoutPage() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;

    const orderItemsEl = document.getElementById('checkoutOrderItems');
    const subtotalEl = document.getElementById('checkoutSubtotal');
    const discountRowEl = document.getElementById('checkoutDiscountRow');
    const discountLabelEl = document.getElementById('checkoutDiscountLabel');
    const discountEl = document.getElementById('checkoutDiscount');
    const shippingEl = document.getElementById('checkoutShipping');
    const taxEl = document.getElementById('checkoutTax');
    const totalEl = document.getElementById('checkoutTotal');
    const emptyNoticeEl = document.getElementById('checkoutEmptyNotice');
    const placeOrderBtn = document.getElementById('placeOrderBtn');

    const fullNameInput = document.getElementById('fullName');
    const phoneInput = document.getElementById('phone');
    const addressInput = document.getElementById('address');
    const cityInput = document.getElementById('city');
    const paymentRadios = form.querySelectorAll('input[name="paymentMethod"]');
    const paymentCards = form.querySelectorAll('.payment-option');

    function syncPaymentCardStyles() {
      paymentCards.forEach(function (card) {
        const radio = card.querySelector('input[type="radio"]');
        card.classList.toggle('is-selected', Boolean(radio && radio.checked));
      });
    }

    paymentRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        syncPaymentCardStyles();
        const errEl = document.getElementById('paymentError');
        if (errEl) errEl.textContent = '';
      });
    });

    function renderOrderSummary() {
      const items = loadCartItems();
      const promo = items.length > 0 ? getSavedDiscount() : null;
      const totals = calculateTotals(items, promo);

      syncCartBadge(items);

      if (items.length === 0) {
        orderItemsEl.innerHTML = '';
        if (emptyNoticeEl) emptyNoticeEl.hidden = false;
        if (placeOrderBtn) placeOrderBtn.disabled = true;
      } else {
        if (emptyNoticeEl) emptyNoticeEl.hidden = true;
        if (placeOrderBtn) placeOrderBtn.disabled = false;

        orderItemsEl.innerHTML = items.map(function (item) {
          return (
            '<div class="order-mini-item">' +
              '<div class="order-mini-thumb-wrap">' +
                '<img src="' + escapeHtml(item.cover) + '" alt="Cover art for ' + escapeHtml(item.title) + '" class="order-mini-thumb" />' +
                (item.aiGenerated ? '<span class="ai-disclaimer">This image has been generated by Google Gemini.</span>' : '') +
              '</div>' +
              '<div>' +
                '<div class="order-mini-title">' + escapeHtml(item.title) + '</div>' +
                '<div class="order-mini-meta">Qty: ' + item.qty + ' &times; ' + formatRs(item.price) + '</div>' +
              '</div>' +
              '<div class="order-mini-price">' + formatRs(item.price * item.qty) + '</div>' +
            '</div>'
          );
        }).join('');
      }

      subtotalEl.textContent = formatRs(totals.subtotal);
      shippingEl.textContent = 'Free';
      taxEl.textContent = formatRs(totals.tax);
      totalEl.textContent = formatRs(totals.total);

      if (promo && totals.discountAmount > 0) {
        discountRowEl.hidden = false;
        discountLabelEl.textContent = 'Discount (' + promo.code + ')';
        discountEl.textContent = '- ' + formatRs(totals.discountAmount);
      } else {
        discountRowEl.hidden = true;
      }
    }

    function setFieldError(inputEl, errorId, message) {
      const errEl = document.getElementById(errorId);
      if (inputEl) {
        inputEl.classList.toggle('is-invalid', Boolean(message));
        inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (errEl) errEl.textContent = message || '';
    }

    function validateField(name) {
      if (name === 'fullName') {
        const val = fullNameInput.value.trim();
        if (!val) {
          setFieldError(fullNameInput, 'fullNameError', 'Full name is required');
          return false;
        }
        if (val.length < 2 || !/[a-zA-Z]{2,}/.test(val)) {
          setFieldError(fullNameInput, 'fullNameError', 'Enter a valid full name');
          return false;
        }
        setFieldError(fullNameInput, 'fullNameError', '');
        return true;
      }

      if (name === 'phone') {
        const val = phoneInput.value.trim();
        const cleaned = val.replace(/[\s\-().]/g, '');
        if (!val) {
          setFieldError(phoneInput, 'phoneError', 'Phone number is required');
          return false;
        }
        if (!/^(?:\+?92|0)?3\d{9}$/.test(cleaned) && !/^\+?\d{10,13}$/.test(cleaned)) {
          setFieldError(phoneInput, 'phoneError', 'Enter a valid Phone number');
          return false;
        }
        setFieldError(phoneInput, 'phoneError', '');
        return true;
      }

      if (name === 'address') {
        const val = addressInput.value.trim();
        if (!val) {
          setFieldError(addressInput, 'addressError', 'Address is required');
          return false;
        }
        if (val.length < 6) {
          setFieldError(addressInput, 'addressError', 'Enter a complete delivery address');
          return false;
        }
        setFieldError(addressInput, 'addressError', '');
        return true;
      }

      if (name === 'city') {
        const val = cityInput.value.trim();
        if (!val) {
          setFieldError(cityInput, 'cityError', 'City is required');
          return false;
        }
        if (val.length < 2 || !/[a-zA-Z]{2,}/.test(val)) {
          setFieldError(cityInput, 'cityError', 'Enter a valid city name');
          return false;
        }
        setFieldError(cityInput, 'cityError', '');
        return true;
      }

      return true;
    }

    [
      { el: fullNameInput, key: 'fullName' },
      { el: phoneInput, key: 'phone' },
      { el: addressInput, key: 'address' },
      { el: cityInput, key: 'city' }
    ].forEach(function (pair) {
      if (!pair.el) return;
      pair.el.addEventListener('blur', function () {
        validateField(pair.key);
      });
      pair.el.addEventListener('input', function () {
        if (pair.el.classList.contains('is-invalid')) {
          validateField(pair.key);
        }
      });
    });

    function generateOrderNumber() {
      const currentSeq = parseInt(localStorage.getItem(KEYS.orderSeq) || '1043', 10);
      const seq = Number.isFinite(currentSeq) && currentSeq >= 1000 ? currentSeq : 1043;
      localStorage.setItem(KEYS.orderSeq, String(seq + 1));
      return 'MV-' + seq;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const items = loadCartItems();
      if (items.length === 0) {
        if (emptyNoticeEl) emptyNoticeEl.hidden = false;
        return;
      }

      const vName = validateField('fullName');
      const vPhone = validateField('phone');
      const vAddress = validateField('address');
      const vCity = validateField('city');
      const selectedPayment = form.querySelector('input[name="paymentMethod"]:checked');
      const paymentErrEl = document.getElementById('paymentError');

      if (!selectedPayment && paymentErrEl) {
        paymentErrEl.textContent = 'Please select a payment method';
      } else if (paymentErrEl) {
        paymentErrEl.textContent = '';
      }

      if (!vName || !vPhone || !vAddress || !vCity || !selectedPayment) {
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const promo = getSavedDiscount();
      const totals = calculateTotals(items, promo);
      const orderRecord = {
        orderNumber: generateOrderNumber(),
        items: items,
        itemCount: items.reduce((sum, i) => sum + i.qty, 0),
        subtotal: totals.subtotal,
        discountCode: promo ? promo.code : null,
        discountAmount: totals.discountAmount,
        shipping: 'Free',
        tax: totals.tax,
        total: totals.total,
        currency: 'Rs',
        delivery: {
          fullName: fullNameInput.value.trim(),
          phone: phoneInput.value.trim(),
          address: addressInput.value.trim(),
          city: cityInput.value.trim()
        },
        paymentMethod: selectedPayment.value,
        expectedDelivery: '3 to 5 business days',
        placedAt: new Date().toISOString()
      };

      writeJSON(KEYS.lastOrder, orderRecord);
      const history = readJSON(KEYS.orders, []);
      const ordersList = Array.isArray(history) ? history : [];
      ordersList.unshift(orderRecord);
      writeJSON(KEYS.orders, ordersList);

      /* Clear active cart & discount while keeping initialized flag so empty cart is preserved */
      persistCartItems([]);
      saveDiscount(null);

      window.location.href = 'confirmed.html';
    });

    syncPaymentCardStyles();
    renderOrderSummary();
  }

  document.addEventListener('DOMContentLoaded', function () {
    syncCartBadge();
    initCartPage();
    initCheckoutPage();
  });
})();
