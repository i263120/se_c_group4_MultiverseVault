/* ==========================================================================
   Multiverse Vault — Page-Scoped Common Script (Pages 4, 5, 6)
   Handles mobile navigation, cart count sync (mv_cart), toast alerts,
   and the "Join the Vault!" footer newsletter signup.
   ========================================================================== */

(function () {
  "use strict";

  var CART_KEY = "mv_cart";
  var NEWSLETTER_KEY = "mv_newsletter_subscribers";
  var toastTimer = null;

  function readStorage(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function formatPKR(amount) {
    var num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      return "Rs 0";
    }
    return "Rs " + Math.round(num).toLocaleString("en-PK");
  }

  function updateCartBadge() {
    var badge = document.getElementById("nav-cart-count");
    if (!badge) return;
    var cart = readStorage(CART_KEY, []);
    var totalQty = Array.isArray(cart)
      ? cart.reduce(function (sum, item) {
          return sum + (Number(item.qty) || 1);
        }, 0)
      : 0;
    badge.textContent = String(totalQty);
  }

  function showToast(message) {
    var toast = document.getElementById("mv-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  function addToCart(book) {
    if (!book || !book.id || !book.title) return false;
    var price = Number(book.price);
    if (!Number.isFinite(price) || price <= 0) return false;

    var cart = readStorage(CART_KEY, []);
    if (!Array.isArray(cart)) cart = [];

    var existing = cart.find(function (item) {
      return item.id === book.id && Number(item.price) === price;
    });

    if (existing) {
      existing.qty = (Number(existing.qty) || 1) + 1;
    } else {
      cart.push({
        id: book.id,
        title: book.title,
        author: book.author || "Multiverse Vault Press",
        price: price,
        currency: "PKR",
        image: book.image || "",
        qty: 1
      });
    }

    writeStorage(CART_KEY, cart);
    updateCartBadge();
    showToast(book.title + " (" + formatPKR(price) + ") added to your Cart.");
    return true;
  }

  function initMobileNav() {
    var toggle = document.getElementById("nav-toggle");
    var menu = document.getElementById("nav-menu");
    if (!toggle || !menu) return;

    function closeMenu(returnFocus) {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-open");
      if (returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      menu.classList.toggle("is-open", !expanded);
    });

    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeMenu(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (menu.classList.contains("is-open") && !menu.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu(true);
      }
    });
  }

  function initFooterNewsletter() {
    var form = document.getElementById("footer-newsletter-form");
    var input = document.getElementById("footer-newsletter-email");
    var msg = document.getElementById("footer-newsletter-msg");
    if (!form || !input || !msg) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = input.value.trim();
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        msg.textContent = "Please enter a valid email address.";
        msg.className = "footer-newsletter-msg is-error";
        input.focus();
        return;
      }

      var subscribers = readStorage(NEWSLETTER_KEY, []);
      if (!Array.isArray(subscribers)) subscribers = [];
      if (subscribers.indexOf(email.toLowerCase()) === -1) {
        subscribers.push(email.toLowerCase());
        writeStorage(NEWSLETTER_KEY, subscribers);
      }

      msg.textContent = "Welcome to the Vault! Updates will be sent to " + email + ".";
      msg.className = "footer-newsletter-msg is-success";
      form.reset();
      showToast("Joined the Vault newsletter!");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initFooterNewsletter();
    updateCartBadge();
  });

  window.MVPageCommon = {
    readStorage: readStorage,
    writeStorage: writeStorage,
    formatPKR: formatPKR,
    updateCartBadge: updateCartBadge,
    addToCart: addToCart,
    showToast: showToast
  };
})();
