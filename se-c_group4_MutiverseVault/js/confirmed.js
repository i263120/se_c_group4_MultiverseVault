/* ============================================================
   MULTIVERSE VAULT — ORDER CONFIRMED CONTROLLER
   Reads the placed order from localStorage ('mv_last_order')
   with a clean fallback sample order if opened directly.
   Author: Rayyan Rashid (26i-3292)
   ============================================================ */

(function () {
  'use strict';

  const LAST_ORDER_KEY = 'mv_last_order';

  const FALLBACK_ORDER = {
    orderNumber: 'MV-1043',
    items: [
      {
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
    ],
    subtotal: 2430,
    discountCode: null,
    discountAmount: 0,
    shipping: 'Free',
    tax: 0,
    total: 2430,
    delivery: {
      fullName: 'Rayyan Rashid',
      phone: '0300-1234567',
      address: 'House 14, Street 7, Sector F-10/3',
      city: 'Islamabad'
    },
    paymentMethod: 'COD',
    expectedDelivery: '3 to 5 days',
    placedAt: null
  };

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

  function formatPaymentLabel(method) {
    const map = {
      COD: 'Cash on Delivery (COD)',
      Card: 'Debit / Credit Card',
      Online: 'Online Transfer (JazzCash / Easypaisa / IBFT)'
    };
    return map[method] || method || 'Cash on Delivery (COD)';
  }

  function formatDeliveryWindow(rawWindow) {
    if (!rawWindow) return '3 to 5 days';
    return String(rawWindow).replace(/3 to 5 business days/i, '3 to 5 days');
  }

  function normalizeCoverPath(cover) {
    let path = cover || '../images/manga/manga-01.jpg';
    if (!path.startsWith('..') && !path.startsWith('http') && !path.startsWith('/')) {
      path = '../' + path.replace(/^\.\//, '');
    }
    return path;
  }

  function readOrderFromStorage() {
    try {
      const raw = localStorage.getItem(LAST_ORDER_KEY);
      if (!raw) {
        return { order: FALLBACK_ORDER, isFallback: true };
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
        return { order: FALLBACK_ORDER, isFallback: true };
      }
      return { order: parsed, isFallback: false };
    } catch (err) {
      return { order: FALLBACK_ORDER, isFallback: true };
    }
  }

  function renderConfirmedOrder() {
    const { order, isFallback } = readOrderFromStorage();

    const orderNumEl = document.getElementById('confirmedOrderNumber');
    const fallbackBanner = document.getElementById('confirmedFallbackNotice');
    const itemsListEl = document.getElementById('confirmedItemsList');
    const itemCountEl = document.getElementById('confirmedItemCount');

    const subtotalEl = document.getElementById('confirmedSubtotal');
    const discountRowEl = document.getElementById('confirmedDiscountRow');
    const discountLabelEl = document.getElementById('confirmedDiscountLabel');
    const discountEl = document.getElementById('confirmedDiscount');
    const shippingEl = document.getElementById('confirmedShipping');
    const taxEl = document.getElementById('confirmedTax');
    const totalEl = document.getElementById('confirmedTotal');

    const nameEl = document.getElementById('deliveryFullName');
    const phoneEl = document.getElementById('deliveryPhone');
    const addressEl = document.getElementById('deliveryAddress');
    const paymentEl = document.getElementById('confirmedPaymentMethod');
    const expectedEl = document.getElementById('confirmedExpectedDelivery');
    const placedDateEl = document.getElementById('confirmedPlacedDate');

    if (orderNumEl) {
      orderNumEl.textContent = order.orderNumber || 'MV-1043';
    }

    if (fallbackBanner) {
      fallbackBanner.hidden = !isFallback;
    }

    const totalItems = order.items.reduce(function (sum, item) {
      return sum + (Number(item.qty) || 1);
    }, 0);

    if (itemCountEl) {
      itemCountEl.textContent = totalItems + (totalItems === 1 ? ' book' : ' books');
    }

    if (itemsListEl) {
      itemsListEl.innerHTML = order.items.map(function (item) {
        const qty = Number(item.qty) || 1;
        const unitPrice = Number(item.price) || 0;
        const lineTotal = unitPrice * qty;
        const cover = normalizeCoverPath(item.cover || item.image);
        const isAI = item.aiGenerated !== undefined ? Boolean(item.aiGenerated) : /\.jpg$/i.test(cover);

        return (
          '<article class="confirmed-item">' +
            '<div class="confirmed-item-thumb-wrap">' +
              '<img src="' + escapeHtml(cover) + '" alt="Cover art for ' + escapeHtml(item.title) + '" class="confirmed-item-thumb" />' +
              (isAI ? '<span class="ai-disclaimer">This image has been generated by Google Gemini.</span>' : '') +
            '</div>' +
            '<div>' +
              '<h3 class="confirmed-item-title">' + escapeHtml(item.title) + '</h3>' +
              '<p class="confirmed-item-meta">' + escapeHtml(item.category || 'Collector Print') + ' &bull; By ' + escapeHtml(item.author || 'Multiverse Vault Press') + '</p>' +
              '<p class="confirmed-item-meta">Quantity: <strong>' + qty + '</strong> &times; ' + formatRs(unitPrice) + '</p>' +
            '</div>' +
            '<div class="confirmed-item-price">' + formatRs(lineTotal) + '</div>' +
          '</article>'
        );
      }).join('');
    }

    const subtotal = order.subtotal !== undefined
      ? Number(order.subtotal)
      : order.items.reduce(function (sum, item) {
          return sum + (Number(item.price) || 0) * (Number(item.qty) || 1);
        }, 0);
    const discountAmount = Number(order.discountAmount) || 0;
    const total = order.total !== undefined
      ? Number(order.total)
      : Math.max(0, subtotal - discountAmount);

    if (subtotalEl) subtotalEl.textContent = formatRs(subtotal);
    if (shippingEl) shippingEl.textContent = order.shipping || 'Free';
    if (taxEl) taxEl.textContent = formatRs(order.tax || 0);
    if (totalEl) totalEl.textContent = formatRs(total);

    if (discountRowEl) {
      if (discountAmount > 0) {
        discountRowEl.hidden = false;
        if (discountLabelEl) {
          discountLabelEl.textContent = order.discountCode
            ? 'Discount (' + order.discountCode + ')'
            : 'Discount';
        }
        if (discountEl) discountEl.textContent = '- ' + formatRs(discountAmount);
      } else {
        discountRowEl.hidden = true;
      }
    }

    const delivery = order.delivery || FALLBACK_ORDER.delivery;
    if (nameEl) nameEl.textContent = delivery.fullName || FALLBACK_ORDER.delivery.fullName;
    if (phoneEl) phoneEl.textContent = delivery.phone || FALLBACK_ORDER.delivery.phone;
    if (addressEl) {
      const city = delivery.city ? ', ' + delivery.city : '';
      addressEl.textContent = (delivery.address || FALLBACK_ORDER.delivery.address) + city;
    }

    if (paymentEl) {
      paymentEl.textContent = formatPaymentLabel(order.paymentMethod);
    }

    if (expectedEl) {
      expectedEl.textContent = formatDeliveryWindow(order.expectedDelivery);
    }

    if (placedDateEl) {
      if (order.placedAt) {
        const dt = new Date(order.placedAt);
        placedDateEl.textContent = Number.isNaN(dt.getTime())
          ? 'Placed just now'
          : 'Placed on ' + dt.toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
      } else {
        placedDateEl.textContent = 'Sample Vault Receipt';
      }
    }

    if (typeof window.updateCartUI === 'function') {
      window.updateCartUI();
    }
  }

  document.addEventListener('DOMContentLoaded', renderConfirmedOrder);
})();
