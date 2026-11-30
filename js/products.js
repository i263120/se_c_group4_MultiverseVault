/* ==========================================================================
   Multiverse Vault — Single Source of Truth for Product Catalog & USD Pricing
   ========================================================================== */
(function () {
  'use strict';

  var CURRENCY = 'USD';
  var CURRENCY_SYMBOL = '$';
  var SHIPPING_RATES = {
    standard: 4.99,
    express: 12.99
  };
  var FREE_SHIPPING_THRESHOLD = 50.0;

  var BOOKS = {
    /* ---- Explore / Book Details Catalog ---- */
    'shadow-king': {
      id: 'shadow-king',
      title: 'Shadow King',
      author: 'A. Vance',
      category: 'Comics',
      price: 12.99,
      digitalPrice: 4.99,
      cover: '../images/comics/comic-01.jpg'
    },
    'crimson-quest': {
      id: 'crimson-quest',
      title: 'Crimson Quest',
      author: 'M. Kurosawa',
      category: 'Comics',
      price: 11.99,
      digitalPrice: 4.49,
      cover: '../images/comics/comic-02.jpg'
    },
    'guardians-of-eldoria': {
      id: 'guardians-of-eldoria',
      title: 'Guardians of Eldoria',
      author: 'S. Thorne',
      category: 'Comics',
      price: 14.99,
      digitalPrice: 5.49,
      cover: '../images/comics/comic-03.jpg'
    },
    'the-last-realm': {
      id: 'the-last-realm',
      title: 'The Last Realm',
      author: 'D. Chen',
      category: 'Comics',
      price: 12.49,
      digitalPrice: 4.99,
      cover: '../images/comics/comic-04.jpg'
    },
    'moonlight': {
      id: 'moonlight',
      title: 'Moonlight',
      author: 'H. Mizuki',
      category: 'Manga',
      price: 9.99,
      digitalPrice: 3.49,
      cover: '../images/manga/manga-01.jpg'
    },
    'crystal-hearts': {
      id: 'crystal-hearts',
      title: 'Crystal Hearts',
      author: 'Y. Sato',
      category: 'Manga',
      price: 10.49,
      digitalPrice: 3.99,
      cover: '../images/manga/manga-02.jpg'
    },
    'whispering-sky': {
      id: 'whispering-sky',
      title: 'Whispering Sky',
      author: 'R. Takahashi',
      category: 'Manga',
      price: 10.99,
      digitalPrice: 3.99,
      cover: '../images/manga/manga-03.jpg'
    },
    'crimson-moon': {
      id: 'crimson-moon',
      title: 'Crimson Moon',
      author: 'K. Ren',
      category: 'Manga',
      price: 11.49,
      digitalPrice: 4.49,
      cover: '../images/manga/manga-04.jpg'
    },

    /* ---- New Releases Catalog ---- */
    'astral-sovereign-1': {
      id: 'astral-sovereign-1',
      title: 'Astral Sovereign: Crown of the Ninth Veil, Vol. 1',
      author: 'Elena Vance & Kaelen Cho',
      category: 'Comics',
      price: 28.99,
      cover: '../images/cover-astral-sovereign-v1.svg'
    },
    'torii-eclipse-07': {
      id: 'torii-eclipse-07',
      title: 'Lanterns Beneath the Crescent Torii, Vol. 7',
      author: 'Haruto Takahashi',
      category: 'Manga',
      price: 14.99,
      cover: '../images/cover-torii-eclipse-v7.svg'
    },
    'celestial-herbarium-2': {
      id: 'celestial-herbarium-2',
      title: 'The Celestial Herbarium: Illuminated Omnibus',
      author: 'Soraia Lindqvist',
      category: 'Webtoons & Novels',
      price: 34.50,
      cover: '../images/cover-celestial-herbarium.svg'
    },
    'archivist-grimoire-01': {
      id: 'archivist-grimoire-01',
      title: 'Chronicles of the Obsidian Vault, Issue #1',
      author: 'Marcus Sterling',
      category: 'Comics',
      price: 9.99,
      cover: '../images/cover-obsidian-vault-01.svg'
    },
    'ember-blade-12': {
      id: 'ember-blade-12',
      title: 'Blade of the Ashen Pagoda, Vol. 12',
      author: 'Kenji Morimoto',
      category: 'Manga',
      price: 13.50,
      cover: '../images/cover-ashen-pagoda-v12.svg'
    },
    'starlight-scroll-s3': {
      id: 'starlight-scroll-s3',
      title: 'Starlight Scroll of Aethelgard, Season 3 Print',
      author: 'Nadia Al-Mansoor',
      category: 'Webtoons & Novels',
      price: 21.00,
      cover: '../images/cover-starlight-scroll-s3.svg'
    },
    'thunder-rift-omnibus': {
      id: 'thunder-rift-omnibus',
      title: 'Riftwalker: Golden Tempest Omnibus',
      author: 'Devon Mercer & Lin Wei',
      category: 'Comics',
      price: 44.00,
      cover: '../images/cover-riftwalker-omnibus.svg'
    },
    'moonlit-pilgrim-01': {
      id: 'moonlit-pilgrim-01',
      title: 'Pilgrim of the Silent Ridge, Vol. 1',
      author: 'Aoi Nishimura',
      category: 'Manga',
      price: 16.50,
      cover: '../images/cover-moonlit-pilgrim-v1.svg'
    },
    'vault-compendium-26': {
      id: 'vault-compendium-26',
      title: 'Grand Vault Lorebook & Art Compendium',
      author: 'Multiverse Guild Press',
      category: 'Webtoons & Novels',
      price: 39.99,
      cover: '../images/cover-vault-compendium.svg'
    },

    /* ---- Deals Catalog ---- */
    'deals-neon-ronin': {
      id: 'deals-neon-ronin',
      title: 'Neon Ronin',
      author: 'Multiverse Vault Press',
      category: 'Deals',
      price: 13.20,
      oldPrice: 16.50,
      cover: '../images/cover-eclipse-ronin-v3.svg'
    },
    'deals-noon-courier': {
      id: 'deals-noon-courier',
      title: 'Noon Courier',
      author: 'Multiverse Vault Press',
      category: 'Deals',
      price: 10.80,
      oldPrice: 13.50,
      cover: '../images/cover-void-courier-v2.svg'
    },
    'deals-ember-ash': {
      id: 'deals-ember-ash',
      title: 'Ember & Ash',
      author: 'Multiverse Vault Press',
      category: 'Deals',
      price: 12.00,
      oldPrice: 15.00,
      cover: '../images/cover-ashen-pagoda-v12.svg'
    },
    'deals-iron-orchard': {
      id: 'deals-iron-orchard',
      title: 'Iron Orchard',
      author: 'Multiverse Vault Press',
      category: 'Deals',
      price: 18.40,
      oldPrice: 23.00,
      cover: '../images/cover-obsidian-vault-01.svg'
    },

    /* ---- Vault Pages / Wishlist / My Library Catalog ---- */
    'aetheria-vol4': {
      id: 'aetheria-vol4',
      title: 'Chronicles of Aetheria, Vol. 4',
      author: 'Sora Takahashi',
      category: 'Manga',
      price: 14.99,
      oldPrice: 18.99,
      cover: '../images/covers/aetheria-vol4.svg'
    },
    'obsidian-blade': {
      id: 'obsidian-blade',
      title: 'The Obsidian Blade: Sovereign Arc',
      author: 'Kenjiro Mori',
      category: 'Manga',
      price: 16.50,
      oldPrice: null,
      cover: '../images/covers/obsidian-blade.svg'
    },
    'starlight-archivist': {
      id: 'starlight-archivist',
      title: 'Starlight Archivist: Astral Tome',
      author: 'Elena Vance',
      category: 'Collector Editions',
      price: 34.99,
      oldPrice: 42.00,
      cover: '../images/covers/starlight-archivist.svg'
    },
    'neon-valkyrie': {
      id: 'neon-valkyrie',
      title: 'Neon Valkyrie #14: Eclipse Protocol',
      author: 'Marcus Chen',
      category: 'Comics',
      price: 6.99,
      oldPrice: null,
      cover: '../images/covers/neon-valkyrie.svg'
    },
    'crimson-covenant': {
      id: 'crimson-covenant',
      title: 'Crimson Covenant: Blood & Parchment',
      author: 'Ha-eun Park',
      category: 'Webtoons',
      price: 11.99,
      oldPrice: 14.99,
      cover: '../images/covers/crimson-covenant.svg'
    },
    'eldritch-sanctum': {
      id: 'eldritch-sanctum',
      title: 'Eldritch Sanctum: Gilded Grimoire',
      author: 'Arjun Mehta',
      category: 'Collector Editions',
      price: 39.50,
      oldPrice: null,
      cover: '../images/covers/eldritch-sanctum.svg'
    },
    'echoes-of-hollow': {
      id: 'echoes-of-hollow',
      title: 'Echoes of the Hollow Realm',
      author: 'Min-jun Kang',
      category: 'Webtoons',
      price: 9.99,
      oldPrice: null,
      cover: '../images/covers/echoes-of-hollow.svg'
    },
    'shadow-cartographer': {
      id: 'shadow-cartographer',
      title: 'Shadow Cartographer #01',
      author: 'Lyra Solis',
      category: 'Comics',
      price: 8.49,
      oldPrice: 10.99,
      cover: '../images/covers/shadow-cartographer.svg'
    }
  };

  /**
   * Parse a numeric or string price into a valid positive number, or null if invalid.
   */
  function parsePrice(rawPrice) {
    if (typeof rawPrice === 'number') {
      return isFinite(rawPrice) && rawPrice > 0 ? Number(rawPrice.toFixed(2)) : null;
    }
    if (typeof rawPrice === 'string') {
      var trimmed = rawPrice.trim();
      if (!trimmed) return null;
      var cleaned = trimmed.replace(/[^0-9.]/g, '');
      if (!cleaned) return null;
      var num = Number(cleaned);
      return isFinite(num) && num > 0 ? Number(num.toFixed(2)) : null;
    }
    return null;
  }

  /**
   * Format a numeric USD price (e.g. $12.99).
   * Allows 0 only when allowZero is true (e.g. empty cart summary); otherwise warns.
   */
  function formatPrice(amount, allowZero, contextLabel) {
    if (amount === 0 && allowZero) {
      return CURRENCY_SYMBOL + '0.00';
    }
    var num = typeof amount === 'number' ? amount : parsePrice(amount);
    if (num === null || !isFinite(num) || num < 0) {
      if (contextLabel) {
        console.warn('[MultiverseProducts] Invalid or missing price for:', contextLabel, amount);
      }
      return allowZero ? CURRENCY_SYMBOL + '0.00' : 'Price unavailable';
    }
    if (num === 0 && !allowZero) {
      if (contextLabel) {
        console.warn('[MultiverseProducts] Zero price detected for:', contextLabel);
      }
      return 'Price unavailable';
    }
    return CURRENCY_SYMBOL + num.toFixed(2);
  }

  function getBookById(id) {
    if (!id) return null;
    return BOOKS[String(id)] || null;
  }

  /**
   * Resolve the canonical USD price for an item from the central catalog first,
   * falling back to parsing item.price if it's not a catalog ID.
   */
  function resolveItemPrice(item) {
    if (!item || typeof item !== 'object') return null;
    var book = getBookById(item.id);
    if (book) {
      var fmt = String(item.format || item.edition || '').toLowerCase();
      if (fmt.indexOf('digital') !== -1 && typeof book.digitalPrice === 'number') {
        return book.digitalPrice;
      }
      return book.price;
    }
    return parsePrice(item.price);
  }

  window.MultiverseProducts = {
    CURRENCY: CURRENCY,
    CURRENCY_SYMBOL: CURRENCY_SYMBOL,
    SHIPPING_RATES: SHIPPING_RATES,
    FREE_SHIPPING_THRESHOLD: FREE_SHIPPING_THRESHOLD,
    BOOKS: BOOKS,
    parsePrice: parsePrice,
    formatPrice: formatPrice,
    getBookById: getBookById,
    resolveItemPrice: resolveItemPrice
  };
})();
