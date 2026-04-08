/* ============================================
   MUSHROOM — App Logic
   Apple-inspired minimalism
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
    description: 'Hand-harvested from traditional oak log farms in Gunma Prefecture. Rich, smoky, deeply umami. Perfect for stir-fries and risottos.'
  },
  {
    id: 2,
    name: 'Oyster',
    price: 9.99,
    origin: 'Netherlands',
    image: 'images/oyster.png',
    badge: null,
    tags: ['popular', 'gourmet'],
    description: 'Cultivated in climate-controlled Dutch farms using sustainable methods. Delicate, velvety, with a subtle anise sweetness.'
  },
  {
    id: 3,
    name: "Lion's Mane",
    price: 18.99,
    origin: 'United States',
    image: 'images/lions_mane.png',
    badge: 'New',
    tags: ['medicinal', 'rare'],
    description: 'Grown on certified organic hardwood in the Pacific Northwest. Lobster-like sweetness with remarkable cognitive health benefits.'
  },
  {
    id: 4,
    name: 'Chanterelle',
    price: 24.99,
    origin: 'France',
    image: 'images/chanterelle.png',
    badge: null,
    tags: ['rare', 'gourmet'],
    description: 'Wild-foraged from the forests of Provence. Golden, aromatic, with a peppery apricot fragrance that transforms any dish.'
  },
  {
    id: 5,
    name: 'Morel',
    price: 34.99,
    origin: 'Italy',
    image: 'images/morel.png',
    badge: 'Limited',
    tags: ['rare', 'gourmet'],
    description: 'Wild-harvested in the Italian Alps during a fleeting spring season. Intense, earthy, nutty. Prized by the world\'s finest chefs.'
  },
  {
    id: 6,
    name: 'King Trumpet',
    price: 14.99,
    origin: 'South Korea',
    image: 'images/king_trumpet.png',
    badge: null,
    tags: ['popular', 'medicinal'],
    description: 'Cultivated on pristine Korean farms. Dense, scallop-like stem that caramelizes beautifully, delivering rich buttery umami.'
  }
];

// State
let cart = [];
let currentProduct = null;
let modalQty = 1;
let selectedWeight = { label: '100g', multiplier: 1 };
let activeFilter = 'all';

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderFeatured();
  renderProductGrid();
  setupFilterPills();
  setupWeightOptions();
  setupIntersectionObserver();
});

// Navigation
function switchTab(tabName) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${tabName}`).classList.add('active');

  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  document.querySelector(`.tab-item[data-tab="${tabName}"]`).classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tabName === 'cart') renderCart();
}

// Featured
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

// Grid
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

  container.innerHTML = filtered.map(p => `
    <div class="product-card fade-in-up" onclick="openModal(${p.id})">
      <div class="product-card-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="product-card-badge">${p.badge}</span>` : ''}
      </div>
      <div class="product-card-info">
        <h3 class="product-card-name">${p.name}</h3>
        <p class="product-card-origin">${p.origin}</p>
        <div class="product-card-bottom">
          <span class="product-card-price">$${p.price.toFixed(2)}</span>
          <button class="product-card-add" onclick="event.stopPropagation(); quickAdd(${p.id})">
            <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  requestAnimationFrame(() => {
    container.querySelectorAll('.fade-in-up').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 60);
    });
  });
}

// Filters
function setupFilterPills() {
  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.dataset.filter;
      renderProductGrid(activeFilter, document.getElementById('search-input').value);
    });
  });
}

function filterProducts() {
  renderProductGrid(activeFilter, document.getElementById('search-input').value);
}

// Modal
function openModal(productId) {
  currentProduct = products.find(p => p.id === productId);
  modalQty = 1;
  selectedWeight = { label: '100g', multiplier: 1 };

  document.getElementById('modal-img').src = currentProduct.image;
  document.getElementById('modal-img').alt = currentProduct.name;
  document.getElementById('modal-origin').textContent = currentProduct.origin;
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

// Weight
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

// Quantity
function changeQty(delta) {
  modalQty = Math.max(1, Math.min(10, modalQty + delta));
  document.getElementById('qty-value').textContent = modalQty;
  updateModalPrice();
}

function updateModalPrice() {
  if (!currentProduct) return;
  const unitPrice = currentProduct.price * selectedWeight.multiplier;
  const total = unitPrice * modalQty;
  document.getElementById('modal-price').innerHTML = `$${unitPrice.toFixed(2)} <span>/ ${selectedWeight.label}</span>`;
  document.getElementById('cart-total-price').textContent = `$${total.toFixed(2)}`;
}

// Cart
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

  const btn = document.getElementById('add-to-cart-btn');
  btn.classList.add('added');
  btn.innerHTML = `<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> Added`;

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

  updateCartBadge();
  showToast(`${product.name} added to bag`);
}

function updateCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTab = document.querySelector('.tab-item[data-tab="cart"]');
  const existingBadge = cartTab.querySelector('.tab-badge');
  if (existingBadge) existingBadge.remove();

  if (totalItems > 0) {
    const badge = document.createElement('span');
    badge.className = 'tab-badge';
    badge.textContent = totalItems;
    cartTab.appendChild(badge);
  }
}

// Cart render
function renderCart() {
  const container = document.getElementById('cart-content');
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-count').textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <h3 class="cart-empty-title">Your bag is empty</h3>
        <p class="cart-empty-text">Explore our collection to find something exceptional</p>
        <button class="cart-empty-cta" onclick="switchTab('shop')">Browse</button>
      </div>
    `;
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.qty), 0);
  const shipping = subtotal > 50 ? 0 : 9.99;
  const total = subtotal + shipping;

  container.innerHTML = `
    <div class="cart-items">
      ${cart.map((item, index) => `
        <div class="cart-item">
          <div class="cart-item-image"><img src="${item.image}" alt="${item.name}"></div>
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
      <div class="cart-summary-row"><span>Delivery</span><span>${shipping === 0 ? 'Complimentary' : '$' + shipping.toFixed(2)}</span></div>
      <div class="cart-summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
    </div>
    <button class="checkout-btn" onclick="checkout()">Place Order — $${total.toFixed(2)}</button>
  `;
}

function updateCartItem(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  updateCartBadge();
  renderCart();
}

// Checkout
function checkout() {
  document.getElementById('checkout-modal').classList.add('active');
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('active');
  cart = [];
  updateCartBadge();
  renderCart();
  switchTab('home');
}

// Toast
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 2000);
}

// Scroll animations
function setupIntersectionObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  const mo = new MutationObserver(() => {
    document.querySelectorAll('.fade-in-up:not(.visible)').forEach(el => observer.observe(el));
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

// ============================================
// DARK MODE SYSTEM
// ============================================

let isDarkMode = false;

// Restore saved preference on load
document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('mushroom-dark-mode');
  if (saved === 'true') {
    isDarkMode = true;
    document.body.classList.add('dark-mode');
    updateThemeColor();
    updateConfirmDialog();
  }
});

// Called when the toggle button is clicked
function handleDarkModeClick() {
  if (isDarkMode) {
    // Already in dark mode — switch back to light immediately with animation
    performThemeSwitch(false);
  } else {
    // Show confirmation dialog
    openDmConfirm();
  }
}

// Open confirmation dialog
function openDmConfirm() {
  const overlay = document.getElementById('dm-confirm-overlay');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// Close confirmation dialog
function closeDmConfirm() {
  const overlay = document.getElementById('dm-confirm-overlay');
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

// User confirmed — trigger the dark mode transformation
function confirmDarkMode() {
  closeDmConfirm();

  // Small delay so the dialog closes first
  setTimeout(() => {
    performThemeSwitch(true);
  }, 200);
}

// Perform the actual theme switch with BATMAN animation sequence
function performThemeSwitch(toDark) {
  const overlay = document.getElementById('bat-transition');
  const isReverse = !toDark;

  // Reset all phases
  overlay.classList.remove('phase-1', 'phase-2', 'phase-3', 'phase-4', 'reverse');

  // Reset inline styles and animations
  const mushroom = document.getElementById('bat-mushroom');
  const plane = document.getElementById('bat-plane');
  const cowl = document.getElementById('bat-cowl-anim');

  mushroom.style.animation = 'none';
  plane.style.animation = 'none';
  cowl.style.animation = 'none';

  // Force reflow to reset animations
  void mushroom.offsetHeight;
  void plane.offsetHeight;
  void cowl.offsetHeight;

  mushroom.style.animation = '';
  plane.style.animation = '';
  cowl.style.animation = '';

  // Reset plane position
  plane.style.left = '-250px';

  if (isReverse) {
    overlay.classList.add('reverse');
  }

  // Show the overlay
  overlay.classList.add('active');

  // Phase 1: Mushroom appears + bat cowl slides down (0ms - 800ms)
  requestAnimationFrame(() => {
    overlay.classList.add('phase-1');
  });

  // Phase 2: Batplane swoops in from left (800ms)
  setTimeout(() => {
    overlay.classList.add('phase-2');
  }, 800);

  // Phase 3: Mushroom hops onto the plane (1400ms)
  setTimeout(() => {
    overlay.classList.add('phase-3');
  }, 1400);

  // Phase 4: ZOOM AWAY! (1900ms)
  setTimeout(() => {
    overlay.classList.add('phase-4');
  }, 1900);

  // Switch the actual theme while they're zooming (2100ms)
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

  // Cleanup: hide overlay, show toast (2700ms)
  setTimeout(() => {
    overlay.classList.remove('active', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'reverse');
    document.body.classList.remove('theme-transitioning');

    if (toDark) {
      showToast('Welcome to the dark side 🦇');
    } else {
      showToast('Back to the light ☀️');
    }
  }, 2700);
}

// Update the meta theme-color tag
function updateThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', isDarkMode ? '#0D0D0F' : '#FFFFFF');
  }
}

// Update confirmation dialog text based on current state
function updateConfirmDialog() {
  const title = document.querySelector('.dm-confirm-title');
  const text = document.querySelector('.dm-confirm-text');

  if (isDarkMode) {
    title.textContent = 'want to switch to light mode?';
    text.textContent = 'The sun is calling';
  } else {
    title.textContent = 'want to switch to dark mode?';
    text.textContent = 'The night awaits';
  }
}
