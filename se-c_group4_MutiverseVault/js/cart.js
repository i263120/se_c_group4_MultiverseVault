/* ============================================================
   MULTIVERSE VAULT — CART (cart.js)
   Cart stored in localStorage. All amounts in PKR.
   ============================================================ */

const CART_KEY = 'multiverseVaultCart';

/* ---- Cart Data Model ---- */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}

/* Add item (type: 'physical' | 'digital') */
function addToCart(productId, type) {
  const product = window.getProductById ? window.getProductById(productId) : null;
  if (!product) { showToast('Product not found.', 'error'); return; }

  const price = type === 'digital' ? product.digitalPrice : product.physicalPrice;
  const cart  = getCart();

  const itemKey = productId + '-' + type;
  const existing = cart.find(i => i.key === itemKey);

  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({
      key:      itemKey,
      id:       productId,
      title:    product.title,
      cover:    product.cover,
      type:     type,
      price:    price,
      qty:      1,
      category: product.category
    });
  }

  saveCart(cart);
  showToast('"' + product.title + '" added to cart!', 'success');
}

/* Remove item */
function removeFromCart(itemKey) {
  const cart = getCart().filter(i => i.key !== itemKey);
  saveCart(cart);
}

/* Clear cart */
function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartUI();
}

/* Get total */
function getCartTotal() {
  return getCart().reduce((sum, i) => sum + (i.price * (i.qty || 1)), 0);
}

/* Get item count */
function getCartCount() {
  return getCart().reduce((sum, i) => sum + (i.qty || 1), 0);
}

/* ---- Wishlist ---- */
const WISHLIST_KEY = 'multiverseVaultWishlist';

function getWishlist() {
  try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; }
  catch (e) { return []; }
}

function toggleWishlist(productId) {
  const list = getWishlist();
  const idx  = list.indexOf(productId);
  if (idx >= 0) {
    list.splice(idx, 1);
    showToast('Removed from wishlist.', 'info');
  } else {
    list.push(productId);
    const product = window.getProductById ? window.getProductById(productId) : null;
    showToast(product ? '"' + product.title + '" added to wishlist!' : 'Added to wishlist!', 'success');
  }
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  return idx < 0; // true = now wishlisted
}

function isWishlisted(productId) {
  return getWishlist().includes(productId);
}

/* ---- UI update ---- */
function updateCartUI() {
  const badge = document.getElementById('cart-badge');
  if (badge) {
    const count = getCartCount();
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
}

/* ---- Toast ---- */
function showToast(message, type) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✦', error: '✕', info: '◈', warning: '⚠' };
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = '<span class="toast-icon">' + (icons[type] || '✦') + '</span><span>' + message + '</span>';
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* Expose globals */
window.addToCart      = addToCart;
window.removeFromCart = removeFromCart;
window.clearCart      = clearCart;
window.getCart        = getCart;
window.getCartTotal   = getCartTotal;
window.getCartCount   = getCartCount;
window.getWishlist    = getWishlist;
window.toggleWishlist = toggleWishlist;
window.isWishlisted   = isWishlisted;
window.showToast      = showToast;
window.updateCartUI   = updateCartUI;
