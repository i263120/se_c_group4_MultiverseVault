/* ==========================================================================
   Multiverse Vault — Page 5: Deals of the Week (js/deals.js)
   Handles promo code copy-to-clipboard with fallback and discounted PKR
   "Buy Print" cart integration (mv_cart).
   ========================================================================== */

(function () {
  "use strict";

  var PROMO_KEY = "mv_active_promo";

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function renderActivePromoBanner(code) {
    var banner = document.getElementById("active-promo-banner");
    if (!banner) return;
    if (!code) {
      banner.hidden = true;
      banner.textContent = "";
      return;
    }
    banner.textContent = "Saved Vault voucher ready for checkout: " + code;
    banner.hidden = false;
  }

  function copyCode(code, button) {
    if (!code) return;

    var markCopied = function () {
      window.MVPageCommon.writeStorage(PROMO_KEY, code);
      renderActivePromoBanner(code);
      var originalText = button.getAttribute("data-default-label") || "Copy code";
      if (button._resetTimer) {
        clearTimeout(button._resetTimer);
      }
      button.classList.add("is-copied");
      button.textContent = "Copied!";
      window.MVPageCommon.showToast("Discount code " + code + " copied to clipboard!");

      button._resetTimer = setTimeout(function () {
        button.classList.remove("is-copied");
        button.textContent = originalText;
      }, 1800);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard
        .writeText(code)
        .then(markCopied)
        .catch(function () {
          fallbackCopy(code);
          markCopied();
        });
    } else {
      fallbackCopy(code);
      markCopied();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var savedPromo = window.MVPageCommon.readStorage(PROMO_KEY, "");
    if (typeof savedPromo === "string" && savedPromo) {
      renderActivePromoBanner(savedPromo);
    }

    var copyButtons = document.querySelectorAll(".js-copy-code");
    copyButtons.forEach(function (btn) {
      btn.setAttribute("data-default-label", btn.textContent.trim());
      btn.addEventListener("click", function () {
        copyCode(btn.getAttribute("data-code"), btn);
      });
    });

    var buyButtons = document.querySelectorAll(".js-deal-buy");
    buyButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var book = {
          id: btn.getAttribute("data-id"),
          title: btn.getAttribute("data-title"),
          author: btn.getAttribute("data-author"),
          price: Number(btn.getAttribute("data-price")),
          image: btn.getAttribute("data-image")
        };

        if (window.MVPageCommon.addToCart(book)) {
          if (btn._resetTimer) {
            clearTimeout(btn._resetTimer);
          }
          btn.classList.add("is-added");
          btn.textContent = "Added to Cart ✓";
          btn._resetTimer = setTimeout(function () {
            btn.classList.remove("is-added");
            btn.textContent = "Buy Print";
          }, 1600);
        }
      });
    });
  });
})();
