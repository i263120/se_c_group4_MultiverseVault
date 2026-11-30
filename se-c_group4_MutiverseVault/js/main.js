/* ============================================================
   MULTIVERSE VAULT — MAIN JS (main.js)
   Shared interactive behaviours for all pages.
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---- Mobile nav toggle ---- */
  const navToggle = document.getElementById('nav-toggle');
  const mainNav   = document.getElementById('main-nav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      const isOpen = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
      navToggle.classList.toggle('active', isOpen);

      // Animate hamburger to X
      const spans = navToggle.querySelectorAll('span');
      if (isOpen) {
        if (spans[0]) { spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)'; }
        if (spans[1]) { spans[1].style.opacity   = '0'; }
        if (spans[2]) { spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)'; }
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });

    // Close on nav link click
    mainNav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        const spans = navToggle.querySelectorAll('span');
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!mainNav.contains(e.target) && !navToggle.contains(e.target)) {
        mainNav.classList.remove('open');
        const spans = navToggle.querySelectorAll('span');
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
  }

  /* ---- Active nav link highlighting ---- */
  (function highlightActiveNav() {
    const path  = window.location.pathname;
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
      const href = link.getAttribute('href') || '';
      // Match by filename
      const linkFile = href.split('/').pop().split('?')[0];
      const pathFile = path.split('/').pop().split('?')[0];
      if (linkFile && linkFile === pathFile) {
        link.classList.add('active');
      }
      // Homepage
      if ((pathFile === '' || pathFile === 'index.html') && (href === '/' || href === '../index.html' || href === 'index.html')) {
        link.classList.add('active');
      }
    });
  })();

  /* ---- Scroll-to-top button ---- */
  const scrollBtn = document.getElementById('scroll-top');
  if (scrollBtn) {
    window.addEventListener('scroll', function () {
      scrollBtn.classList.toggle('visible', window.scrollY > 400);
    });
    scrollBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---- Cart badge init ---- */
  if (typeof updateCartUI === 'function') updateCartUI();

  /* ---- Smooth-scroll for in-page anchors ---- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---- Collection tabs (Explore page) ---- */
  const collectionTabs   = document.querySelectorAll('.collection-tab');
  const collectionPanels = document.querySelectorAll('.collection-panel');

  collectionTabs.forEach(tab => {
    tab.addEventListener('click', function () {
      const target = this.dataset.collection;

      collectionTabs.forEach(t => t.classList.remove('active'));
      collectionPanels.forEach(p => p.classList.remove('active'));

      this.classList.add('active');
      const panel = document.getElementById('panel-' + target);
      if (panel) panel.classList.add('active');
    });
  });

  /* ---- Book detail tabs ---- */
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const target = this.dataset.tab;

      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      this.classList.add('active');
      const panel = document.getElementById('tab-' + target);
      if (panel) panel.classList.add('active');
    });
  });

  /* ---- Wishlist button toggle ---- */
  const wishlistBtns = document.querySelectorAll('.wishlist-btn[data-product-id]');
  wishlistBtns.forEach(btn => {
    const productId = btn.dataset.productId;
    // Set initial state
    if (typeof isWishlisted === 'function' && isWishlisted(productId)) {
      btn.classList.add('active');
      const label = btn.querySelector('.wishlist-label');
      if (label) label.textContent = 'In Wishlist';
    }

    btn.addEventListener('click', function () {
      if (typeof toggleWishlist === 'function') {
        const nowWishlisted = toggleWishlist(productId);
        btn.classList.toggle('active', nowWishlisted);
        const label = btn.querySelector('.wishlist-label');
        if (label) label.textContent = nowWishlisted ? 'In Wishlist' : 'Add to Wishlist';
      }
    });
  });

  /* ---- Add to cart buttons ---- */
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', function () {
      const productId = this.dataset.productId;
      const type      = this.dataset.type || 'physical';
      if (typeof addToCart === 'function') addToCart(productId, type);
    });
  });

});
