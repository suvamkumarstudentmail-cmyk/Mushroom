/* ============================================
   MUSHROOM — App Logic
   Premium. Editorial. Timeless.
   ============================================ */

const products = [
  {
    id: 1,
    name: 'Shiitake',
    price: 12.99,
    origin: 'Japan',
    image: 'images/shiitake.png',
    badge: null,
    tags: ['popular', 'gourmet'],
    description: 'Hand-harvested from traditional oak log farms in Gunma Prefecture. Rich, smoky, deeply umami — the cornerstone of Japanese haute cuisine.'
  },
  {
    id: 2,
    name: 'Oyster',
    price: 9.99,
    origin: 'Netherlands',
    image: 'images/oyster.png',
    badge: null,
    tags: ['popular', 'gourmet'],
    description: 'Cultivated in climate-controlled Dutch farms using sustainable methods. Delicate, velvety, with a subtle anise sweetness that elevates any dish.'
  },
  {
    id: 3,
    name: "Lion's Mane",
    price: 18.99,
    origin: 'United States',
    image: 'images/lions_mane.png',
    badge: 'New',
    tags: ['medicinal', 'rare'],
    description: 'Grown on certified organic hardwood in the Pacific Northwest. A lobster-like sweetness with remarkable cognitive and neural health benefits.'
  },
  {
    id: 4,
    name: 'Chanterelle',
    price: 24.99,
    origin: 'France',
    image: 'images/chanterelle.png',
    badge: null,
    tags: ['rare', 'gourmet'],
    description: 'Wild-foraged from the forests of Provence by hand-selected artisan foragers. Golden, aromatic, with a peppery apricot fragrance that transforms any preparation.'
  },
  {
    id: 5,
    name: 'Morel',
    price: 34.99,
    origin: 'Italy',
    image: 'images/morel.png',
    badge: 'Limited',
    tags: ['rare', 'gourmet'],
    description: 'Wild-harvested in the Italian Alps during a fleeting spring season of just six weeks. Intense, earthy, nutty. Prized by the world\'s most celebrated chefs.'
  },
  {
    id: 6,
    name: 'King Trumpet',
    price: 14.99,
    origin: 'South Korea',
    image: 'images/king_trumpet.png',
    badge: null,
    tags: ['popular', 'medicinal'],
    description: 'Cultivated on pristine Korean highland farms. Its dense, scallop-like stem caramelises beautifully, delivering a rich, buttery umami unlike anything else.'
  }
];

// ── State ──────────────────────────────────────
let cart = [];
let wishlist = [];
let appliedPromo = null;
let currentProduct = null;
let modalQty = 1;
let selectedWeight = { label: '100g', multiplier: 1 };
let activeFilter = 'all';
let activeSort = 'default';
let searchDebounceTimer = null;

const PROMO_CODES = {
  'LUXURY10': 0.10,
  'FIRST20':  0.20,
  'VIP':      0.15
};

// ── Init ───────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  loadWishlist();
  renderSkeletonFeatured();
  renderSkeletonGrid();

  setTimeout(() => {
    renderFeatured();
    renderProductGrid();
  }, 420);

  setupFilterPills();
  setupWeightOptions();
  setupIntersectionObserver();
  setupScrollHeader();
  setupSortDropdown();

  // Restore dark mode
  const saved = localStorage.getItem('mushroom-dark-mode');
  if (saved === 'true') {
    isDarkMode = true;
    document.body.classList.add('dark-mode');
    updateThemeColor();
    updateConfirmDialog();
  }
});

// ── Navigation ────────────────────────────────
function switchTab(tabName) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${tabName}`).classList.add('active');

  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  document.querySelector(`.tab-item[data-tab="${tabName}"]`).classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tabName === 'cart') renderCart();
  if (tabName === 'profile') renderWishlistSection();
}

// ── Skeleton States ───────────────────────────
function renderSkeletonFeatured() {
  const container = document.getElementById('featured-scroll');
  container.innerHTML = [1, 2, 3].map(() =>
    `<div class="skeleton-featured-card"></div>`
  ).join('');
}

function renderSkeletonGrid() {
  const container = document.getElementById('product-grid');
  container.innerHTML = [1, 2, 3, 4].map(() => `
    <div class="skeleton-card">
      <div class="skeleton-card-image"></div>
      <div class="skeleton-card-body">
        <div class="skeleton-line" style="width:70%"></div>
        <div class="skeleton-line short"></div>
        <div class="skeleton-line xshort"></div>
      </div>
    </div>
  `).join('');
}

// ── Featured ──────────────────────────────────
function renderFeatured() {
  const container = document.getElementById('featured-scroll');
  const featured = [products[3], products[4], products[2]];

  container.innerHTML = featured.map(p => `
    <div class="featured-card" onclick="openModal(${p.id})">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <div class="featured-card-overlay">
        <p class="featured-card-name">${p.name}</p>
        <p class="featured-card-price">from $${p.price.toFixed(2)}</p>
      </div>
    </div>
  `).join('');
}

// ── Product Grid ──────────────────────────────
function sortProducts(arr, sort) {
  const copy = [...arr];
  switch (sort) {
    case 'price-asc':  return copy.sort((a, b) => a.price - b.price);
    case 'price-desc': return copy.sort((a, b) => b.price - a.price);
    case 'name-az':    return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:           return copy;
  }
}

function renderProductGrid(filter = 'all', searchTerm = '') {
  const container = document.getElementById('product-grid');
  let filtered = products;

  if (filter !== 'all') {
    filtered = filtered.filter(p => p.tags.includes(filter));
  }
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.origin.toLowerCase().includes(term)
    );
  }

  filtered = sortProducts(filtered, activeSort);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column:1/-1; padding:var(--sp-48) var(--sp-32); text-align:center;">
        <p style="font-family:var(--font-display);font-style:italic;font-size:1.1rem;color:var(--text-tertiary);margin-bottom:6px;">Nothing found</p>
        <p style="font-size:0.78rem;color:var(--text-tertiary);font-weight:300;">Try a different search or filter</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(p => `
    <div class="product-card fade-in-up" onclick="openModal(${p.id})">
      <div class="product-card-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="product-card-badge${p.badge === 'Limited' ? ' badge-limited' : ''}">✦ ${p.badge}</span>` : ''}
        <button class="product-card-wish ${isWishlisted(p.id) ? 'active' : ''}"
          onclick="event.stopPropagation(); toggleWishlist(${p.id}, this)"
          aria-label="Save ${p.name}">
          <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
      <div class="product-card-info">
        <h3 class="product-card-name">${p.name}</h3>
        <p class="product-card-origin">${p.origin}</p>
        <div class="product-card-bottom">
          <span class="product-card-price">$${p.price.toFixed(2)}</span>
          <button class="product-card-add" onclick="event.stopPropagation(); quickAdd(${p.id})" aria-label="Add ${p.name} to bag">
            <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  requestAnimationFrame(() => {
    container.querySelectorAll('.fade-in-up').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 55);
    });
  });
}

// ── Filters ───────────────────────────────────
function setupFilterPills() {
  // Annotate pills with counts
  document.querySelectorAll('.filter-pill').forEach(pill => {
    const f = pill.dataset.filter;
    const count = f === 'all'
      ? products.length
      : products.filter(p => p.tags.includes(f)).length;
    pill.innerHTML = `${pill.textContent.trim()} <span class="pill-count">${count}</span>`;

    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = f;
      filterProducts();
    });
  });
}

function filterProducts() {
  renderProductGrid(activeFilter, document.getElementById('search-input').value);
}

function filterProductsDebounced() {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(filterProducts, 200);
}

// ── Sort ──────────────────────────────────────
function setupSortDropdown() {
  // Sort dropdown is injected into .shop-controls via HTML
  document.addEventListener('click', e => {
    const dropdown = document.getElementById('sort-dropdown');
    const btn = document.getElementById('sort-btn');
    if (!dropdown) return;
    if (btn && btn.contains(e.target)) {
      dropdown.classList.toggle('open');
    } else if (!dropdown.contains(e.target)) {
      dropdown.classList.remove('open');
    }
  });
}

function setSort(sort, label) {
  activeSort = sort;
  const dropdown = document.getElementById('sort-dropdown');
  if (dropdown) dropdown.classList.remove('open');

  const btnLabel = document.getElementById('sort-label');
  if (btnLabel) btnLabel.textContent = label;

  document.querySelectorAll('.sort-option').forEach(o => {
    o.classList.toggle('active', o.dataset.sort === sort);
  });

  filterProducts();
}

// ── Scroll Header ─────────────────────────────
function setupScrollHeader() {
  const header = document.querySelector('.shop-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    const shopScreen = document.getElementById('screen-shop');
    if (shopScreen && shopScreen.classList.contains('active')) {
      header.classList.toggle('scrolled', window.scrollY > 50);
    }
  }, { passive: true });
}

// ── Wishlist ──────────────────────────────────
function loadWishlist() {
  try {
    wishlist = JSON.parse(localStorage.getItem('mushroom-wishlist') || '[]');
  } catch { wishlist = []; }
}

function saveWishlist() {
  localStorage.setItem('mushroom-wishlist', JSON.stringify(wishlist));
}

function isWishlisted(id) {
  return wishlist.includes(id);
}

function toggleWishlist(productId, btn) {
  if (isWishlisted(productId)) {
    wishlist = wishlist.filter(id => id !== productId);
    if (btn) btn.classList.remove('active');
    showToast('Removed from saved');
  } else {
    wishlist.push(productId);
    if (btn) btn.classList.add('active');
    const p = products.find(p => p.id === productId);
    showToast(`${p.name} saved`);
  }
  saveWishlist();
  updateWishlistBadge();
}

function updateWishlistBadge() {
  // No dedicated tab — wishlist lives in Profile > Saved
}

function renderWishlistSection() {
  const container = document.getElementById('wishlist-content');
  if (!container) return;

  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="wishlist-empty">
        <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        <p>Your saved items will appear here</p>
      </div>
    `;
    return;
  }

  const saved = wishlist.map(id => products.find(p => p.id === id)).filter(Boolean);
  container.innerHTML = `
    <div class="wishlist-grid">
      ${saved.map(p => `
        <div class="wishlist-item" onclick="openModal(${p.id})">
          <img class="wishlist-item-img" src="${p.image}" alt="${p.name}" loading="lazy">
          <div class="wishlist-item-info">
            <p class="wishlist-item-name">${p.name}</p>
            <p class="wishlist-item-price">$${p.price.toFixed(2)}</p>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// ── Modal ─────────────────────────────────────
function openModal(productId) {
  currentProduct = products.find(p => p.id === productId);
  modalQty = 1;
  selectedWeight = { label: '100g', multiplier: 1 };

  document.getElementById('modal-img').src = currentProduct.image;
  document.getElementById('modal-img').alt = currentProduct.name;
  document.getElementById('modal-origin').textContent = `✦ ${currentProduct.origin}`;
  document.getElementById('modal-name').textContent = currentProduct.name;
  document.getElementById('modal-description').textContent = currentProduct.description;

  document.querySelectorAll('.weight-option').forEach((opt, i) => {
    opt.classList.toggle('active', i === 0);
  });

  updateModalPrice();

  document.getElementById('modal-overlay').classList.add('active');
  document.getElementById('product-modal').classList.add('active');
  document.getElementById('qty-value').textContent = '1';
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.getElementById('product-modal').classList.remove('active');
  document.body.style.overflow = '';
  currentProduct = null;
}

// ── Weight ────────────────────────────────────
function setupWeightOptions() {
  document.querySelectorAll('.weight-option').forEach(option => {
    option.addEventListener('click', () => {
      document.querySelectorAll('.weight-option').forEach(o => o.classList.remove('active'));
      option.classList.add('active');
      selectedWeight = {
        label: option.dataset.weight,
        multiplier: parseFloat(option.dataset.multiplier)
      };
      updateModalPrice();
    });
  });
}

// ── Quantity ──────────────────────────────────
function changeQty(delta) {
  modalQty = Math.max(1, Math.min(10, modalQty + delta));
  document.getElementById('qty-value').textContent = modalQty;
  updateModalPrice();
}

function updateModalPrice() {
  if (!currentProduct) return;
  const unitPrice = currentProduct.price * selectedWeight.multiplier;
  const total = unitPrice * modalQty;
  document.getElementById('modal-price').innerHTML =
    `$${unitPrice.toFixed(2)} <span>/ ${selectedWeight.label}</span>`;
  document.getElementById('cart-total-price').textContent = `$${total.toFixed(2)}`;
}

// ── Cart ──────────────────────────────────────
function loadCart() {
  try {
    cart = JSON.parse(localStorage.getItem('mushroom-cart') || '[]');
  } catch { cart = []; }
  updateCartBadge();
}

function saveCart() {
  localStorage.setItem('mushroom-cart', JSON.stringify(cart));
}

function addToCart() {
  if (!currentProduct) return;

  const unitPrice = currentProduct.price * selectedWeight.multiplier;
  const existing = cart.find(item =>
    item.productId === currentProduct.id && item.weight === selectedWeight.label
  );

  if (existing) {
    existing.qty += modalQty;
  } else {
    cart.push({
      productId: currentProduct.id,
      name: currentProduct.name,
      image: currentProduct.image,
      weight: selectedWeight.label,
      unitPrice,
      qty: modalQty
    });
  }

  saveCart();

  const btn = document.getElementById('add-to-cart-btn');
  btn.classList.add('added');
  btn.innerHTML = `<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> Added to Bag`;

  setTimeout(() => {
    btn.classList.remove('added');
    btn.innerHTML = `
      <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
      Add to Bag — <span id="cart-total-price">$${(unitPrice * modalQty).toFixed(2)}</span>
    `;
  }, 1100);

  updateCartBadge();
  showToast(`${currentProduct.name} added to bag`);
  setTimeout(() => closeModal(), 700);
}

function quickAdd(productId) {
  const product = products.find(p => p.id === productId);
  const existing = cart.find(item => item.productId === productId && item.weight === '100g');

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      image: product.image,
      weight: '100g',
      unitPrice: product.price,
      qty: 1
    });
  }

  saveCart();
  updateCartBadge();
  showToast(`${product.name} added to bag`);
}

function updateCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTab = document.querySelector('.tab-item[data-tab="cart"]');
  if (!cartTab) return;

  const existingBadge = cartTab.querySelector('.tab-badge');
  if (existingBadge) existingBadge.remove();

  if (totalItems > 0) {
    const badge = document.createElement('span');
    badge.className = 'tab-badge';
    badge.textContent = totalItems > 9 ? '9+' : totalItems;
    cartTab.appendChild(badge);
  }
}

// ── Cart Render ───────────────────────────────
function renderCart() {
  const container = document.getElementById('cart-content');
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-count').textContent =
    `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <h3 class="cart-empty-title" style="font-style:italic">Your bag is empty</h3>
        <p class="cart-empty-text">Discover something extraordinary</p>
        <button class="cart-empty-cta" onclick="switchTab('shop')">Explore Collection</button>
      </div>
    `;
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.qty), 0);
  const shipping = subtotal >= 50 ? 0 : 9.99;
  let discount = 0;
  if (appliedPromo !== null) {
    discount = subtotal * appliedPromo.rate;
  }
  const total = subtotal - discount + shipping;

  container.innerHTML = `
    <div class="cart-items">
      ${cart.map((item, index) => `
        <div class="cart-item">
          <div class="cart-item-image"><img src="${item.image}" alt="${item.name}" loading="lazy"></div>
          <div class="cart-item-details">
            <h4 class="cart-item-name">${item.name}</h4>
            <p class="cart-item-weight">${item.weight}</p>
            <div class="cart-item-bottom">
              <span class="cart-item-price">$${(item.unitPrice * item.qty).toFixed(2)}</span>
              <div class="cart-item-qty">
                <button class="cart-qty-btn" onclick="updateCartItem(${index}, -1)">−</button>
                <span>${item.qty}</span>
                <button class="cart-qty-btn" onclick="updateCartItem(${index}, 1)">+</button>
              </div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="cart-summary">
      <div class="cart-summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
      ${discount > 0 ? `
        <div class="cart-summary-row discount">
          <span>Discount (${appliedPromo.code} −${Math.round(appliedPromo.rate * 100)}%)</span>
          <span>−$${discount.toFixed(2)}</span>
        </div>
      ` : ''}
      <div class="cart-summary-row"><span>Delivery</span><span>${shipping === 0 ? 'Complimentary' : '$' + shipping.toFixed(2)}</span></div>
      ${shipping > 0 ? `<div style="font-size:0.68rem;color:var(--text-tertiary);margin-top:4px;font-weight:300;">Free delivery on orders over $50</div>` : ''}
      <div class="cart-summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>

      <div class="promo-row">
        ${appliedPromo ? `
          <div>
            <span class="promo-applied-tag" onclick="removePromoCode()">
              ${appliedPromo.code} ✕
            </span>
          </div>
        ` : `
          <input class="promo-input" id="promo-input" type="text" placeholder="Promo code" maxlength="20">
          <button class="promo-apply-btn" onclick="applyPromoCode()">Apply</button>
        `}
      </div>
      <div id="promo-feedback"></div>
    </div>
    <button class="checkout-btn" onclick="checkout()">Place Order — $${total.toFixed(2)}</button>
  `;
}

function updateCartItem(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  updateCartBadge();
  renderCart();
}

// ── Promo Code ────────────────────────────────
function applyPromoCode() {
  const input = document.getElementById('promo-input');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  const feedback = document.getElementById('promo-feedback');

  if (!code) return;

  if (PROMO_CODES[code] !== undefined) {
    appliedPromo = { code, rate: PROMO_CODES[code] };
    showToast(`${Math.round(PROMO_CODES[code] * 100)}% discount applied`);
    renderCart();
  } else {
    if (feedback) {
      feedback.innerHTML = `<p class="promo-error">This code isn't valid. Try LUXURY10, FIRST20, or VIP.</p>`;
    }
  }
}

function removePromoCode() {
  appliedPromo = null;
  showToast('Promo code removed');
  renderCart();
}

// ── Checkout ──────────────────────────────────
function checkout() {
  document.getElementById('checkout-modal').classList.add('active');
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('active');
  cart = [];
  appliedPromo = null;
  saveCart();
  updateCartBadge();
  renderCart();
  switchTab('home');
}

// ── Toast ─────────────────────────────────────
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('visible'), 2200);
}

// ── Scroll Animations ─────────────────────────
function setupIntersectionObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  const mo = new MutationObserver(() => {
    document.querySelectorAll('.fade-in-up:not(.visible)').forEach(el => observer.observe(el));
  });
  mo.observe(document.body, { childList: true, subtree: true });
}


// ============================================
// DARK MODE SYSTEM
// ============================================

let isDarkMode = false;

function handleDarkModeClick() {
  if (isDarkMode) {
    performThemeSwitch(false);
  } else {
    openDmConfirm();
  }
}

function openDmConfirm() {
  document.getElementById('dm-confirm-overlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeDmConfirm() {
  document.getElementById('dm-confirm-overlay').classList.remove('active');
  document.body.style.overflow = '';
}

function confirmDarkMode() {
  closeDmConfirm();
  setTimeout(() => performThemeSwitch(true), 200);
}

function performThemeSwitch(toDark) {
  const overlay = document.getElementById('bat-transition');
  const isReverse = !toDark;

  overlay.classList.remove('phase-1', 'phase-2', 'phase-3', 'phase-4', 'reverse');

  const mushroom = document.getElementById('bat-mushroom');
  const plane = document.getElementById('bat-plane');
  const cowl = document.getElementById('bat-cowl-anim');

  mushroom.style.animation = 'none';
  plane.style.animation = 'none';
  cowl.style.animation = 'none';

  void mushroom.offsetHeight;
  void plane.offsetHeight;
  void cowl.offsetHeight;

  mushroom.style.animation = '';
  plane.style.animation = '';
  cowl.style.animation = '';

  plane.style.left = '-250px';
  if (isReverse) overlay.classList.add('reverse');

  overlay.classList.add('active');

  requestAnimationFrame(() => overlay.classList.add('phase-1'));

  setTimeout(() => overlay.classList.add('phase-2'), 800);
  setTimeout(() => overlay.classList.add('phase-3'), 1400);
  setTimeout(() => overlay.classList.add('phase-4'), 1900);

  setTimeout(() => {
    document.body.classList.add('theme-transitioning');
    if (toDark) {
      isDarkMode = true;
      document.body.classList.add('dark-mode');
    } else {
      isDarkMode = false;
      document.body.classList.remove('dark-mode');
    }
    updateThemeColor();
    updateConfirmDialog();
    localStorage.setItem('mushroom-dark-mode', isDarkMode.toString());
  }, 2100);

  setTimeout(() => {
    overlay.classList.remove('active', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'reverse');
    document.body.classList.remove('theme-transitioning');
    showToast(toDark ? 'Welcome to the dark side 🦇' : 'Back to the light ☀️');
  }, 2700);
}

function updateThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDarkMode ? '#0F0E0C' : '#FEFDFB');
}

function updateConfirmDialog() {
  const title = document.querySelector('.dm-confirm-title');
  const text = document.querySelector('.dm-confirm-text');
  if (isDarkMode) {
    title.textContent = 'Switch to light mode?';
    text.textContent = 'The sun is calling';
  } else {
    title.textContent = 'Switch to dark mode?';
    text.textContent = 'The night awaits';
  }
}
