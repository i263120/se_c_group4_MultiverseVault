/* ============================================================
   MULTIVERSE VAULT — PRODUCT DATABASE (products.js)
   All prices in PKR. Single source of truth.
   ============================================================ */

const MULTIVERSE_PRODUCTS = {
  comics: [
    {
      id: 'comic-shadow-king',
      slug: 'shadow-king',
      title: 'Shadow King',
      category: 'Comics & Graphic Novels',
      categorySlug: 'comics',
      cover: '../images/comics/comic-01.jpg',
      storyBy: 'Aarav Mehra',
      artBy: 'Leila Dusk',
      rating: 4.7,
      reviews: 312,
      physicalPrice: 1850,
      digitalPrice: 650,
      description: 'A rogue prince cloaked in living shadows fights to reclaim his stolen throne from the iron grip of a sunless empire. Dark, visceral, and electrifying.',
      synopsis: 'When Prince Kael is betrayed by his closest advisor and left for dead in the shadowlands, he discovers that darkness itself has chosen him as its vessel. Now hunted by the very empire he was born to rule, he must master the ancient shadow arts before the sunless emperor consummates his conquest of the remaining free realms. Shadow King is a sweeping dark fantasy epic that blends high-octane action with deep political intrigue.',
      details: { genre: 'Dark Fantasy / Action', pages: 184, format: 'Full Colour', publisher: 'Vault Press', year: 2024, language: 'English', isbn: '978-1-5247-8821-3' }
    },
    {
      id: 'comic-crimson-quest',
      slug: 'crimson-quest',
      title: 'Crimson Quest',
      category: 'Comics & Graphic Novels',
      categorySlug: 'comics',
      cover: '../images/comics/comic-02.jpg',
      storyBy: 'Zara Flynn',
      artBy: 'Dario Voss',
      rating: 4.5,
      reviews: 198,
      physicalPrice: 1750,
      digitalPrice: 599,
      description: 'Four unlikely champions are bonded by a crimson compass that only points toward destiny — and toward each other\'s greatest fears.',
      synopsis: 'The Crimson Compass has not moved in a thousand years. When it suddenly spins and locks onto four strangers scattered across the continent, an ancient pact is reawakened. Each bearer carries a fragment of a shattered god, and only by reuniting those fragments can they seal the rift bleeding chaos into the mortal world. But the compass leads them through their darkest memories first — and not everyone will survive their own past.',
      details: { genre: 'Fantasy / Adventure', pages: 160, format: 'Full Colour', publisher: 'Vault Press', year: 2024, language: 'English', isbn: '978-1-5247-8822-0' }
    },
    {
      id: 'comic-guardians-eldoria',
      slug: 'guardians-of-eldoria',
      title: 'Guardians of Eldoria',
      category: 'Comics & Graphic Novels',
      categorySlug: 'comics',
      cover: '../images/comics/comic-03.jpg',
      storyBy: 'Mira Osei',
      artBy: 'Tomás Reyes',
      rating: 4.8,
      reviews: 445,
      physicalPrice: 1950,
      digitalPrice: 699,
      description: 'An ancient kingdom\'s last five guardians awaken after a century of slumber to find their world overrun by mechanical tyrants.',
      synopsis: 'Eldoria was once protected by five legendary Guardians — immortal warriors gifted by the earth itself. When they were betrayed and sealed inside stone pillars a century ago, the kingdom fell. Now a young archaeologist named Senna accidentally shatters the first pillar, freeing the Guardian of Storms. Together they must locate and free the remaining four before the Gear Legion completes its iron curtain across all of Eldoria\'s skies.',
      details: { genre: 'Epic Fantasy / Steampunk', pages: 200, format: 'Full Colour', publisher: 'Vault Press', year: 2025, language: 'English', isbn: '978-1-5247-8823-7' }
    },
    {
      id: 'comic-last-realm',
      slug: 'the-last-realm',
      title: 'The Last Realm',
      category: 'Comics & Graphic Novels',
      categorySlug: 'comics',
      cover: '../images/comics/comic-04.jpg',
      storyBy: 'Felix Brand',
      artBy: 'Nadia Chen',
      rating: 4.6,
      reviews: 267,
      physicalPrice: 1800,
      digitalPrice: 625,
      description: 'The multiverse is collapsing, one realm at a time. Only one cartographer knows where the last safe world is — and everyone wants that map.',
      synopsis: 'Cartographer Vesper has mapped seventeen dying realms. Each time she arrives, she is already too late — the realm is consumed by the Void within days. When she finally pinpoints the Last Realm, the one place the Void cannot reach, she discovers it is guarded by a civilisation that wants no visitors. Getting in will require every trick, alliance, and impossible gamble she has ever learned. Getting out alive will require something she has never tried: trusting another person.',
      details: { genre: 'Science Fantasy / Thriller', pages: 176, format: 'Full Colour', publisher: 'Vault Press', year: 2025, language: 'English', isbn: '978-1-5247-8824-4' }
    }
  ],

  manga: [
    {
      id: 'manga-moonlight',
      slug: 'moonlight',
      title: 'Moonlight',
      category: 'Manga',
      categorySlug: 'manga',
      cover: '../images/manga/manga-01.jpg',
      storyBy: 'Yuki Hasegawa',
      artBy: 'Yuki Hasegawa',
      rating: 4.9,
      reviews: 721,
      physicalPrice: 1600,
      digitalPrice: 549,
      description: 'A celestial fox spirit falls through the boundary between worlds and must find her way back before the next full moon — or become mortal forever.',
      synopsis: 'Tsuki is a nine-tailed fox spirit who has guarded the Moon Shrine for three hundred years. One night a forbidden ritual tears open the veil between the spirit realm and the human world, sending her tumbling into the streets of modern Tokyo. With her powers sealed and time running out before the next full moon, she must navigate human society, unravel the conspiracy behind the ritual, and find the one human soul the Moon Goddess says is her only key home.',
      details: { genre: 'Fantasy / Romance', volumes: 3, pages: 192, format: 'Black & White', publisher: 'Vault Manga', year: 2024, language: 'English (Translated)', isbn: '978-1-5247-9001-8' }
    },
    {
      id: 'manga-crystal-hearts',
      slug: 'crystal-hearts',
      title: 'Crystal Hearts',
      category: 'Manga',
      categorySlug: 'manga',
      cover: '../images/manga/manga-02.jpg',
      storyBy: 'Aiko Nishimura',
      artBy: 'Ren Suzuki',
      rating: 4.7,
      reviews: 534,
      physicalPrice: 1550,
      digitalPrice: 525,
      description: 'Two rival healers with crystal-based magic must join forces when a heart plague threatens to crystallise their entire island nation.',
      synopsis: 'Hana and Sora have been rivals since their first day at the Healer\'s Academy — Hana works with growth crystals, Sora with ice. When a mysterious plague begins turning the hearts of islanders into dark crystal and no single healer can cure it alone, the academy forces them to become partners. What begins as an uneasy alliance slowly becomes something far more complicated, as they discover the plague has an intelligence — and it has been watching them both.',
      details: { genre: 'Fantasy / Slice of Life', volumes: 2, pages: 180, format: 'Black & White', publisher: 'Vault Manga', year: 2024, language: 'English (Translated)', isbn: '978-1-5247-9002-5' }
    },
    {
      id: 'manga-whispering-sky',
      slug: 'whispering-sky',
      title: 'Whispering Sky',
      category: 'Manga',
      categorySlug: 'manga',
      cover: '../images/manga/manga-03.jpg',
      storyBy: 'Daiki Mori',
      artBy: 'Saki Toma',
      rating: 4.6,
      reviews: 389,
      physicalPrice: 1500,
      digitalPrice: 499,
      description: 'A deaf girl who can hear the sky\'s secrets discovers she is the last Skymancer — the only one who can silence the storm that is consuming the world.',
      synopsis: 'Since birth, Koharu has been able to perceive the whispers of the wind even though she cannot hear anything else. Everyone called it imagination — until the sky itself began to bleed. Ancient storm spirits are breaking free from their celestial seals, and Koharu\'s whispers are becoming screams. When a travelling mentor reveals she is the last Skymancer, she must learn to weaponise the sky\'s voice while protecting a world that never believed in her.',
      details: { genre: 'Fantasy / Coming of Age', volumes: 2, pages: 168, format: 'Black & White', publisher: 'Vault Manga', year: 2025, language: 'English (Translated)', isbn: '978-1-5247-9003-2' }
    },
    {
      id: 'manga-crimson-moon',
      slug: 'crimson-moon',
      title: 'Crimson Moon',
      category: 'Manga',
      categorySlug: 'manga',
      cover: '../images/manga/manga-04.jpg',
      storyBy: 'Renji Oota',
      artBy: 'Mio Kawai',
      rating: 4.8,
      reviews: 612,
      physicalPrice: 1650,
      digitalPrice: 575,
      description: 'Under a blood-red moon, a samurai who cannot die searches for the alchemist who cursed him — but the alchemist is already dead.',
      synopsis: 'Riku has been unable to die for two hundred years. Every wound heals, every poison dissolves, every execution fails. The crimson moon that rises on the anniversary of his curse is the only thing that can end him — but only if he breaks the curse first. The alchemist who cast the curse died decades ago, and her secrets are buried inside a ruined estate haunted by her creations. With only a crumbling journal and a ghost who claims to be the alchemist\'s apprentice, Riku races against each rising of the crimson moon.',
      details: { genre: 'Dark Fantasy / Action', volumes: 4, pages: 208, format: 'Black & White', publisher: 'Vault Manga', year: 2025, language: 'English (Translated)', isbn: '978-1-5247-9004-9' }
    }
  ]
};

/* Helper: get product by slug */
function getProductBySlug(slug) {
  const all = [...MULTIVERSE_PRODUCTS.comics, ...MULTIVERSE_PRODUCTS.manga];
  return all.find(p => p.slug === slug) || null;
}

/* Helper: get product by id */
function getProductById(id) {
  const all = [...MULTIVERSE_PRODUCTS.comics, ...MULTIVERSE_PRODUCTS.manga];
  return all.find(p => p.id === id) || null;
}

/* Helper: format PKR */
function formatPKR(amount) {
  return 'PKR\u00a0' + Number(amount).toLocaleString('en-PK');
}

/* Helper: generate star HTML */
function generateStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  let html = '';
  for (let i = 0; i < full;  i++) html += '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
  if (half)                        html += '<svg viewBox="0 0 24 24" fill="currentColor" style="opacity:0.6"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
  for (let i = 0; i < empty; i++) html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
  return html;
}

/* Export for other scripts if using modules; also works as globals */
if (typeof window !== 'undefined') {
  window.MULTIVERSE_PRODUCTS = MULTIVERSE_PRODUCTS;
  window.getProductBySlug     = getProductBySlug;
  window.getProductById       = getProductById;
  window.formatPKR            = formatPKR;
  window.generateStars        = generateStars;
}
