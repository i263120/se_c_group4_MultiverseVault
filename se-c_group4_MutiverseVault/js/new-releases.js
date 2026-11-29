/* ==========================================================================
   Multiverse Vault — Page 4: New Releases (js/new-releases.js)
   Handles rendering/filtering/sorting of weekly volumes and coming soon drops,
   "Buy Print" cart integration (mv_cart), and "Pre-order" persistence.
   ========================================================================== */

(function () {
  "use strict";

  var PREORDER_KEY = "mv_preorders";

  var WEEKLY_VOLUMES = [
    {
      id: "neon-ronin",
      title: "Neon Ronin",
      author: "Kenji Takahashi",
      category: "Comics",
      price: 1450,
      badge: "New Release",
      image: "../images/covers/nr-neon-ronin.jpg",
      imagePos: "center",
      imageAlt: "Neon Ronin cyber-fantasy samurai standing on a rain-slicked rooftop under a golden crescent moon"
    },
    {
      id: "iron-orchard",
      title: "Iron Orchard",
      author: "Soraia Lindqvist",
      category: "Illustrated",
      price: 2300,
      badge: "1st Print",
      image: "../images/covers/nr-iron-orchard.jpg",
      imagePos: "center",
      imageAlt: "Iron Orchard wrought-iron conservatory filled with glowing golden orchard fruit in a twilight forest"
    },
    {
      id: "moon-courier",
      title: "Moon Courier",
      author: "Tariq Al-Mansoor",
      category: "Manga",
      price: 1350,
      badge: "New Volume",
      image: "../images/covers/nr-moon-courier.jpg",
      imagePos: "center",
      imageAlt: "Moon Courier cloaked messenger carrying a glowing antique-gold lantern across floating mossy stones toward a crescent moon and torii shrine"
    },
    {
      id: "ember-and-ash",
      title: "Ember & Ash",
      author: "Elena Vance",
      category: "Webtoons",
      price: 1500,
      badge: "Collector",
      image: "../images/covers/nr-ember-and-ash.jpg",
      imagePos: "center",
      imageAlt: "Ember & Ash mage-scholar holding a glowing phoenix feather and illuminated botanical grimoire before an obsidian citadel"
    }
  ];

  var COMING_SOON = [
    {
      id: "blade-vol-2",
      title: "Blade Vol. 2",
      author: "Kenjiro Mori",
      category: "Manga",
      releaseDate: "12 Dec",
      price: 1600,
      badge: "12 Dec",
      image: "../images/covers/nr-blade-vol-2.jpg",
      imagePos: "center",
      imageAlt: "Blade Vol. 2 silver-haired swordsman at the steps of a mist-shrouded shrine and torii gate"
    },
    {
      id: "neon-ronin-3",
      title: "Neon Ronin 3",
      author: "Kenji Takahashi",
      category: "Comics",
      releaseDate: "19 Dec",
      price: 1550,
      badge: "19 Dec",
      image: "../images/covers/nr-neon-ronin-3.jpg",
      imagePos: "center",
      imageAlt: "Neon Ronin 3 armored samurai leaping between floating citadel spires amid golden lightning"
    },
    {
      id: "lotus-court",
      title: "Lotus Court",
      author: "Mei-Ling Zhou",
      category: "Manga",
      releaseDate: "26 Dec",
      price: 1750,
      badge: "26 Dec",
      image: "../images/covers/nr-lotus-court.jpg",
      imagePos: "center",
      imageAlt: "Lotus Court moonlit imperial courtyard with luminous golden lotus blossoms on a dark pond and silken purple banners"
    },
    {
      id: "void-tales",
      title: "Void Tales",
      author: "Julian Mercer",
      category: "Comics",
      releaseDate: "2 Jan",
      price: 1900,
      badge: "2 Jan",
      image: "../images/covers/nr-void-tales.jpg",
      imagePos: "center",
      imageAlt: "Void Tales cosmic explorers standing before colossal gilded astral gates under twin moons"
    }
  ];

  var currentView = "all";
  var currentCategory = "all";
  var currentSearch = "";
  var currentSort = "default";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getPreorders() {
    var list = window.MVPageCommon.readStorage(PREORDER_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function savePreorders(list) {
    window.MVPageCommon.writeStorage(PREORDER_KEY, list);
  }

  function filterAndSort(items) {
    var query = currentSearch.trim().toLowerCase();
    var filtered = items.filter(function (book) {
      if (currentCategory !== "all" && book.category !== currentCategory) {
        return false;
      }
      if (!query) return true;
      return (
        book.title.toLowerCase().indexOf(query) !== -1 ||
        book.author.toLowerCase().indexOf(query) !== -1 ||
        book.category.toLowerCase().indexOf(query) !== -1
      );
    });

    if (currentSort === "price-asc") {
      filtered = filtered.slice().sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (currentSort === "price-desc") {
      filtered = filtered.slice().sort(function (a, b) {
        return b.price - a.price;
      });
    }

    return filtered;
  }

  function renderWeeklyGrid() {
    var section = document.getElementById("weekly-section");
    var grid = document.getElementById("weekly-releases-grid");
    var empty = document.getElementById("weekly-empty");
    if (!section || !grid || !empty) return;

    if (currentView === "coming") {
      section.classList.add("nr-section-hidden");
      return;
    }
    section.classList.remove("nr-section-hidden");

    var items = filterAndSort(WEEKLY_VOLUMES);
    if (items.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    grid.innerHTML = items
      .map(function (book) {
        return (
          '<article class="mv-card">' +
          '<figure class="book-figure">' +
          '<div class="nr-badge-row"><span class="nr-badge-tag">' + escapeHtml(book.badge) + "</span></div>" +
          '<div class="book-cover-frame">' +
          '<img class="book-cover-img" src="' + escapeHtml(book.image) + '" alt="' + escapeHtml(book.imageAlt) + '" style="object-position: ' + escapeHtml(book.imagePos || "center") + ';">' +
          "</div>" +
          '<figcaption class="ai-credit">This image has been generated by Google Gemini.</figcaption>' +
          "</figure>" +
          '<div class="mv-card-body">' +
          '<h3 class="mv-card-title">' + escapeHtml(book.title) + "</h3>" +
          '<p class="mv-card-meta">' + escapeHtml(book.author) + " · " + escapeHtml(book.category) + "</p>" +
          '<div class="mv-card-footer">' +
          '<span class="nr-price">' + window.MVPageCommon.formatPKR(book.price) + "</span>" +
          '<button type="button" class="btn btn-gold btn-full js-buy-print" data-book-id="' +
          escapeHtml(book.id) +
          '" aria-label="Buy Print of ' +
          escapeHtml(book.title) +
          " for " +
          window.MVPageCommon.formatPKR(book.price) +
          '">Buy Print</button>' +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderComingSoonGrid() {
    var section = document.getElementById("coming-soon-section");
    var grid = document.getElementById("coming-soon-grid");
    var empty = document.getElementById("coming-empty");
    if (!section || !grid || !empty) return;

    if (currentView === "weekly") {
      section.classList.add("nr-section-hidden");
      return;
    }
    section.classList.remove("nr-section-hidden");

    var items = filterAndSort(COMING_SOON);
    if (items.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    var preorders = getPreorders();

    grid.innerHTML = items
      .map(function (book) {
        var isPreordered = preorders.indexOf(book.id) !== -1;
        return (
          '<article class="mv-card">' +
          '<figure class="book-figure">' +
          '<div class="nr-badge-row"><span class="nr-badge-tag">Coming ' + escapeHtml(book.releaseDate) + "</span></div>" +
          '<div class="book-cover-frame">' +
          '<img class="book-cover-img" src="' + escapeHtml(book.image) + '" alt="' + escapeHtml(book.imageAlt) + '" style="object-position: ' + escapeHtml(book.imagePos || "center") + ';">' +
          "</div>" +
          '<figcaption class="ai-credit">This image has been generated by Google Gemini.</figcaption>' +
          "</figure>" +
          '<div class="mv-card-body">' +
          '<h3 class="mv-card-title">' + escapeHtml(book.title) + "</h3>" +
          '<p class="mv-card-meta">' + escapeHtml(book.author) + " · " + escapeHtml(book.category) + "</p>" +
          '<div class="mv-card-footer">' +
          '<div class="nr-coming-meta">' +
          '<span class="nr-release-date">Release: ' + escapeHtml(book.releaseDate) + "</span>" +
          '<span class="nr-price">' + window.MVPageCommon.formatPKR(book.price) + "</span>" +
          "</div>" +
          '<button type="button" class="btn btn-outline btn-full js-preorder' +
          (isPreordered ? " is-preordered" : "") +
          '" data-book-id="' +
          escapeHtml(book.id) +
          '" aria-pressed="' +
          String(isPreordered) +
          '" aria-label="Pre-order ' +
          escapeHtml(book.title) +
          '">' +
          (isPreordered ? "Pre-ordered ✓" : "Pre-order") +
          "</button>" +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderAll() {
    renderWeeklyGrid();
    renderComingSoonGrid();
  }

  function handleActions(event) {
    var buyBtn = event.target.closest(".js-buy-print");
    if (buyBtn) {
      var bookId = buyBtn.getAttribute("data-book-id");
      var book = WEEKLY_VOLUMES.find(function (item) {
        return item.id === bookId;
      });
      if (book && window.MVPageCommon.addToCart(book)) {
        if (buyBtn._resetTimer) {
          clearTimeout(buyBtn._resetTimer);
        }
        buyBtn.classList.add("is-added");
        buyBtn.textContent = "Added to Cart ✓";
        buyBtn._resetTimer = setTimeout(function () {
          buyBtn.classList.remove("is-added");
          buyBtn.textContent = "Buy Print";
        }, 1600);
      }
      return;
    }

    var preBtn = event.target.closest(".js-preorder");
    if (preBtn) {
      var preId = preBtn.getAttribute("data-book-id");
      var upcoming = COMING_SOON.find(function (item) {
        return item.id === preId;
      });
      if (!upcoming) return;

      var preorders = getPreorders();
      var idx = preorders.indexOf(preId);
      if (idx === -1) {
        preorders.push(preId);
        savePreorders(preorders);
        window.MVPageCommon.showToast(
          "Pre-ordered " + upcoming.title + " (" + upcoming.releaseDate + ") — " + window.MVPageCommon.formatPKR(upcoming.price) + "."
        );
      } else {
        preorders.splice(idx, 1);
        savePreorders(preorders);
        window.MVPageCommon.showToast("Pre-order removed for " + upcoming.title + ".");
      }
      renderComingSoonGrid();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderAll();

    var mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.addEventListener("click", handleActions);
    }

    var pills = document.querySelectorAll(".nr-pill");
    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        pills.forEach(function (p) {
          p.classList.remove("is-active");
          p.setAttribute("aria-pressed", "false");
        });
        pill.classList.add("is-active");
        pill.setAttribute("aria-pressed", "true");
        currentView = pill.getAttribute("data-view") || "all";
        renderAll();
      });
    });

    var searchInput = document.getElementById("nr-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        currentSearch = searchInput.value;
        renderAll();
      });
    }

    var categorySelect = document.getElementById("nr-category");
    if (categorySelect) {
      categorySelect.addEventListener("change", function () {
        currentCategory = categorySelect.value || "all";
        renderAll();
      });
    }

    var sortSelect = document.getElementById("nr-sort");
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        currentSort = sortSelect.value;
        renderAll();
      });
    }
  });
})();
