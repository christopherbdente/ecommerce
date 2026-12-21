'use strict';

// Change this value to rebrand the storefront.
const BRAND_NAME = 'NOVA';
const categories = [
  { name: 'Electronics', image: 'electronics', alt: 'Black wireless headphones on a stone pedestal' },
  { name: 'Fashion', image: 'fashion', alt: 'Cream linen blazer on a hanger' },
  { name: 'Home & Living', image: 'home', alt: 'Ceramic vase and bowl on a travertine table' },
  { name: 'Accessories', image: 'accessories', alt: 'Cognac leather handbag and gold jewelry' }
];
const products = [
  { id: 'headphones', name: 'Studio Wireless Headphones', category: 'Electronics', price: 129, original: 159, badge: 'Sale', description: 'Immersive sound meets a refined, lightweight silhouette. Designed for comfortable listening throughout your day.' },
  { id: 'bag', name: 'The Everyday Leather Tote', category: 'Fashion', price: 89, badge: 'Bestseller', description: 'A spacious, softly structured leather tote with a timeless shape and warm tan finish.' },
  { id: 'lamp', name: 'Forma Ceramic Table Lamp', category: 'Home & Living', price: 95, description: 'A sculptural ceramic base and soft linen shade bring a warm, calming glow to your favorite space.' },
  { id: 'watch', name: 'Essential Classic Watch', category: 'Accessories', price: 119, description: 'A clean ivory dial and black leather strap make this understated timepiece an everyday companion.' }
];

const information = {
  shipping: ['Shipping & delivery', 'Shipping options and delivery estimates will be available when the online store launches.'],
  returns: ['Returns & exchanges', 'Our returns and exchanges policy will be published when the online store launches.'],
  faq: ['Frequently asked questions', 'You can explore our sample collection, preview products, and save favorites. Shopping and order services will be available in a future phase.'],
  contact: ['Contact us', 'Our customer care contact details will be available when the store launches. In the meantime, you can sign up for store updates below.'],
  privacy: ['Privacy Policy', 'This storefront demo stores your wishlist locally on your device. Newsletter submissions are validated for demonstration purposes and are not sent to a mailing service.'],
  terms: ['Terms of Use', 'This is a preview of our storefront. The products and prices shown are illustrative and purchasing is not currently available.'],
  instagram: ['Instagram', 'Our official Instagram profile will be available when the store launches.'],
  facebook: ['Facebook', 'Our official Facebook page will be available when the store launches.'],
  pinterest: ['Pinterest', 'Our official Pinterest profile will be available when the store launches.']
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const wishlistKey = 'nova-wishlist';
const byId = id => document.getElementById(id);
const imagePath = name => 'assets/images/' + name + '.jpg';
const findProduct = id => products.find(product => product.id === id);
const panelElement = byId('storePanel');
const modalElement = byId('storeModal');
const panel = bootstrap.Offcanvas.getOrCreateInstance(panelElement);
const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
const toast = bootstrap.Toast.getOrCreateInstance(byId('storeToast'), { delay: 2300 });

let activeCategory = 'All';
let activePanel = '';
let wishlist = loadWishlist();

function loadWishlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(wishlistKey) || '[]');
    return new Set(Array.isArray(saved) ? saved.filter(id => findProduct(id)) : []);
  } catch {
    return new Set();
  }
}

function saveWishlist() {
  try {
    localStorage.setItem(wishlistKey, JSON.stringify([...wishlist]));
  } catch {
    // The wishlist still works for the current session if storage is unavailable.
  }
}

function priceMarkup(product) {
  return money.format(product.price) + (product.original ? ' <del>' + money.format(product.original) + '</del>' : '');
}

function renderCategories() {
  byId('categoryGrid').innerHTML = categories.map(category => `
    <div class="col-6 col-lg-3">
      <a class="category-card" href="#shop" data-category="${category.name}">
        <div class="category-image"><img src="${imagePath(category.image)}" alt="${category.alt}" loading="lazy"></div>
        <div class="category-details"><h3>${category.name}</h3><span class="explore">Explore <i class="bi bi-arrow-up-right"></i></span></div>
      </a>
    </div>`).join('');
}

function renderProducts() {
  const visible = activeCategory === 'All' ? products : products.filter(product => product.category === activeCategory);
  byId('filterInfo').hidden = activeCategory === 'All';
  byId('filterLabel').textContent = activeCategory + ' · ' + visible.length + (visible.length === 1 ? ' product' : ' products');
  byId('productGrid').innerHTML = visible.map(product => `
    <div class="col-6 col-lg-3">
      <article class="product-card">
        <button type="button" class="product-image" data-preview="${product.id}" aria-label="View ${product.name}">
          <img src="${imagePath(product.id)}" alt="${product.name}" loading="lazy">
          ${product.badge ? '<span class="product-badge">' + product.badge + '</span>' : ''}
        </button>
        <button type="button" class="icon-button favorite" data-wishlist="${product.id}" aria-label="Add ${product.name} to wishlist" aria-pressed="false"><i class="bi bi-heart"></i></button>
        <div class="product-details">
          <div class="product-category">${product.category}</div>
          <h3>${product.name}</h3><p class="product-price">${priceMarkup(product)}</p>
          <button type="button" class="btn btn-outline-dark" data-preview="${product.id}">View Product <i class="bi bi-arrow-up-right"></i></button>
        </div>
      </article>
    </div>`).join('');
  updateWishlistButtons();
}

function updateWishlistButtons() {
  document.querySelectorAll('[data-wishlist]').forEach(button => {
    const product = findProduct(button.dataset.wishlist);
    const saved = wishlist.has(product.id);
    button.setAttribute('aria-pressed', saved);
    button.setAttribute('aria-label', (saved ? 'Remove ' : 'Add ') + product.name + (saved ? ' from wishlist' : ' to wishlist'));
    button.querySelector('i').className = 'bi ' + (saved ? 'bi-heart-fill' : 'bi-heart');
    const label = button.querySelector('.wishlist-label');
    if (label) label.textContent = saved ? 'Saved to Wishlist' : 'Add to Wishlist';
  });
  const count = byId('wishlistCount');
  count.textContent = wishlist.size;
  count.hidden = wishlist.size === 0;
}

function toggleWishlist(id) {
  const wasSaved = wishlist.has(id);
  if (wasSaved) wishlist.delete(id);
  else wishlist.add(id);
  saveWishlist();
  updateWishlistButtons();
  if (activePanel === 'wishlist') renderWishlist();
  byId('toastText').textContent = wasSaved ? 'Removed from your wishlist.' : 'Saved to your wishlist.';
  toast.show();
}

function emptyState(icon, title, description, button = true) {
  return `<div class="empty-state"><i class="bi ${icon}" aria-hidden="true"></i><h3>${title}</h3><p>${description}</p>${button ? '<a href="#shop" data-category="All" data-close-panel class="btn btn-dark">Explore products <i class="bi bi-arrow-right"></i></a>' : ''}</div>`;
}

function listItem(product, removable = false) {
  return `<div class="panel-item">
    <img src="${imagePath(product.id)}" alt="${product.name}">
    <button class="item-summary" type="button" data-preview="${product.id}"><strong>${product.name}</strong><span>${money.format(product.price)}</span></button>
    ${removable ? '<button type="button" class="icon-button favorite" data-wishlist="' + product.id + '" aria-label="Remove from wishlist"><i class="bi bi-heart-fill"></i></button>' : '<button type="button" class="icon-button" data-preview="' + product.id + '" aria-label="View ' + product.name + '"><i class="bi bi-arrow-up-right"></i></button>'}
  </div>`;
}

function renderWishlist() {
  byId('panelBody').innerHTML = wishlist.size
    ? '<p>All your favorite pieces, in one place.</p><div class="panel-list">' + products.filter(product => wishlist.has(product.id)).map(product => listItem(product, true)).join('') + '</div>'
    : emptyState('bi-heart', 'Your wishlist is empty', 'Save the pieces you love by tapping the heart on any product.');
  updateWishlistButtons();
}

function renderSearch(query = '') {
  const normalized = query.trim().toLowerCase();
  const matching = products.filter(product => (product.name + ' ' + product.category + ' ' + product.description).toLowerCase().includes(normalized));
  byId('searchCount').textContent = normalized ? matching.length + (matching.length === 1 ? ' result' : ' results') : 'Explore featured products';
  byId('searchResults').innerHTML = matching.length ? matching.map(product => listItem(product)).join('') : emptyState('bi-search', 'No matching products', 'Try a different product name or category.', false);
}

function openPanel(type, trigger) {
  activePanel = type;
  byId('panelTitle').textContent = { search: 'Search', wishlist: 'Your Wishlist', cart: 'Shopping Bag' }[type];
  if (type === 'search') {
    byId('panelBody').innerHTML = '<label for="productSearch" class="form-label">Find your next essential</label><input id="productSearch" type="search" class="form-control" placeholder="Search products…" autocomplete="off"><p id="searchCount" class="small text-secondary mt-3 mb-0" aria-live="polite"></p><div id="searchResults" class="panel-list"></div>';
    byId('productSearch').addEventListener('input', event => renderSearch(event.target.value));
    renderSearch();
    panelElement.addEventListener('shown.bs.offcanvas', () => byId('productSearch')?.focus(), { once: true });
  } else if (type === 'wishlist') renderWishlist();
  else byId('panelBody').innerHTML = emptyState('bi-bag', 'Your bag is empty', 'Discover everyday essentials to make your own.');
  panelElement.addEventListener('hidden.bs.offcanvas', () => {
    activePanel = '';
    trigger?.focus();
  }, { once: true });
  panel.show();
}

function showPreview(id, trigger) {
  const product = findProduct(id);
  if (!product) return;
  const show = () => {
    byId('modalTitle').textContent = product.name;
    byId('modalBody').innerHTML = `<div class="row g-4">
      <div class="col-md-6"><img class="preview-image" src="${imagePath(product.id)}" alt="${product.name}"></div>
      <div class="col-md-6 preview-copy"><span class="product-category">${product.category}</span><p class="product-price">${priceMarkup(product)}</p><p>${product.description}</p>
        <button type="button" class="btn btn-dark" data-wishlist="${product.id}" aria-pressed="false"><i class="bi bi-heart"></i><span class="wishlist-label">Add to Wishlist</span></button>
      </div></div>`;
    updateWishlistButtons();
    modalElement.addEventListener('hidden.bs.modal', () => {
      if (trigger?.isConnected && !panelElement.contains(trigger)) trigger.focus();
      else document.querySelector('[data-panel="search"]').focus();
    }, { once: true });
    modal.show();
  };
  if (panelElement.classList.contains('show')) {
    panelElement.addEventListener('hidden.bs.offcanvas', show, { once: true });
    panel.hide();
  } else show();
}

function showInformation(key, trigger) {
  const item = information[key];
  if (!item) return;
  byId('modalTitle').textContent = item[0];
  byId('modalBody').innerHTML = '<p class="mb-0">' + item[1] + '</p>' + (key === 'contact' ? '<a href="#newsletter" class="btn btn-dark mt-3" data-close-modal>Sign up for updates</a>' : '');
  modalElement.addEventListener('hidden.bs.modal', () => trigger.focus(), { once: true });
  modal.show();
}

function setActiveNav(hash) {
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const active = link.getAttribute('href') === hash;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

document.addEventListener('click', event => {
  const target = event.target.closest('button, a');
  if (!target) return;
  if (target.dataset.category) {
    activeCategory = target.dataset.category;
    renderProducts();
  }
  if (target.dataset.panel) openPanel(target.dataset.panel, target);
  if (target.dataset.wishlist) toggleWishlist(target.dataset.wishlist);
  if (target.dataset.preview) showPreview(target.dataset.preview, target);
  if (target.dataset.info) showInformation(target.dataset.info, target);
  if (target.hasAttribute('data-close-panel')) panel.hide();
  if (target.hasAttribute('data-close-modal')) modal.hide();
  const hash = target.getAttribute('href');
  if (hash?.startsWith('#')) {
    setActiveNav(hash);
    const nav = byId('mainNav');
    if (nav.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(nav, { toggle: false }).hide();
  }
});

window.addEventListener('hashchange', () => setActiveNav(location.hash || '#home'));
byId('newsletterForm').addEventListener('submit', event => {
  event.preventDefault();
  const input = byId('newsletterEmail');
  const message = byId('newsletterMessage');
  const valid = input.validity.valid && input.value.trim().length > 0;
  input.setAttribute('aria-invalid', String(!valid));
  message.className = 'form-message ' + (valid ? 'success' : 'error');
  message.textContent = valid ? 'Thank you! You’re on the list for this demo.' : 'Please enter a valid email address.';
  if (valid) input.value = '';
  else input.focus();
});

document.querySelectorAll('[data-brand]').forEach(element => element.textContent = BRAND_NAME);
document.title = BRAND_NAME + ' | Everyday, elevated.';
byId('year').textContent = new Date().getFullYear();
renderCategories();
renderProducts();
setActiveNav(location.hash || '#home');
