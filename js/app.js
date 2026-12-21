'use strict';

// Change this value to rebrand the storefront.
const BRAND_NAME = 'NOVA';
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const wishlistKey = 'nova-wishlist';
const cartKey = 'nova-cart';
const byId = id => document.getElementById(id);
const panelElement = byId('storePanel');
const modalElement = byId('storeModal');
const panel = bootstrap.Offcanvas.getOrCreateInstance(panelElement);
const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
const toast = bootstrap.Toast.getOrCreateInstance(byId('storeToast'), { delay: 2300 });

const information = {
  shipping: ['Shipping & delivery', 'Shipping options and delivery estimates will be available when the online store launches.'],
  returns: ['Returns & exchanges', 'Our returns and exchanges policy will be published when the online store launches.'],
  faq: ['Frequently asked questions', 'Explore our collection, choose product options, save favorites, and add items to your shopping bag. Order and delivery services will be available in a future phase.'],
  contact: ['Contact us', 'Our customer care contact details will be available when the store launches. In the meantime, you can sign up for store updates below.'],
  privacy: ['Privacy Policy', 'This storefront demo stores your wishlist and shopping bag locally on your device. Newsletter submissions are validated for demonstration purposes and are not sent to a mailing service.'],
  terms: ['Terms of Use', 'This is a preview of our storefront. The products and prices shown are illustrative and purchasing is not currently available.'],
  instagram: ['Instagram', 'Our official Instagram profile will be available when the store launches.'],
  facebook: ['Facebook', 'Our official Facebook page will be available when the store launches.'],
  pinterest: ['Pinterest', 'Our official Pinterest profile will be available when the store launches.']
};

let activePanel = '';
let wishlist = loadWishlist();
let cart = loadCart();
let detailProduct = null;
let detailGalleryImages = null;
let panelTrigger = null;

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The storefront still works for the current session if storage is unavailable.
  }
}

function loadWishlist() {
  const saved = readStorage(wishlistKey, []);
  return new Set(Array.isArray(saved) ? saved.filter(id => findProduct(id)) : []);
}

function loadCart() {
  const saved = readStorage(cartKey, []);
  if (!Array.isArray(saved)) return [];
  const items = [];
  saved.forEach(line => {
    if (!line || typeof line !== 'object') return;
    const product = findProduct(line.productId);
    if (!product) return;
    const variant = findVariant(product, line.variantId);
    if (product.variants && !variant) return;
    const variantId = variant?.id ?? null;
    const stock = variant?.stock ?? product.stock;
    const requested = Number(line.quantity);
    if (!Number.isInteger(requested) || requested < 1 || stock < 1) return;
    const existing = items.find(item => item.productId === product.id && item.variantId === variantId);
    if (existing) existing.quantity = Math.min(stock, existing.quantity + requested);
    else items.push({ productId: product.id, variantId, quantity: Math.min(stock, requested) });
  });
  return items;
}

function shopUrl(category = '', query = '') {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (query.trim()) params.set('q', query.trim());
  const search = params.toString();
  return 'shop.html' + (search ? '?' + search : '');
}

function matchesSearch(product, query) {
  const text = [product.name, product.category, product.description, product.fullDescription, ...product.keywords].join(' ').toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every(term => text.includes(term));
}

function priceMarkup(product) {
  return money.format(product.price) + (product.original ? ' <del>' + money.format(product.original) + '</del>' : '');
}

function discountLabel(product) {
  return product.original ? '−' + Math.round((1 - product.price / product.original) * 100) + '%' : '';
}

function stockRemaining(product, variant = null) {
  const variantId = variant?.id ?? null;
  const quantityInCart = cart.find(item => item.productId === product.id && item.variantId === variantId)?.quantity ?? 0;
  return Math.max(0, (variant?.stock ?? product.stock) - quantityInCart);
}

function renderCategories() {
  byId('categoryGrid').innerHTML = categories.map(category => `
    <div class="col-6 col-lg-3">
      <a class="category-card" href="${shopUrl(category.name)}">
        <div class="category-image"><img src="${imagePath(category.image)}" alt="${category.alt}" loading="lazy"></div>
        <div class="category-details"><h3>${category.name}</h3><span class="explore">Explore <i class="bi bi-arrow-up-right"></i></span></div>
      </a>
    </div>`).join('');
}

function renderProductCards(container, visible, columnClass) {
  container.innerHTML = visible.map(product => {
    const badge = product.stock === 0 ? 'Sold out' : discountLabel(product);
    const quickAdd = !product.variants && product.stock > 0;
    return `<div class="${columnClass}">
      <article class="product-card">
        <button type="button" class="product-image" data-preview="${product.id}" aria-label="View ${product.name}">
          <img src="${imagePath(product.images[0])}" alt="${product.name}" loading="lazy">
          ${badge ? '<span class="product-badge">' + badge + '</span>' : ''}
        </button>
        <button type="button" class="icon-button favorite" data-wishlist="${product.id}" aria-label="Add ${product.name} to wishlist" aria-pressed="false"><i class="bi bi-heart"></i></button>
        <div class="product-details">
          <div class="product-category">${product.category}</div>
          <h3><button type="button" class="product-name" data-preview="${product.id}">${product.name}</button></h3>
          <p class="product-price">${priceMarkup(product)}</p>
          <div class="product-actions">
            <button type="button" class="btn btn-outline-dark" data-preview="${product.id}">View Details <i class="bi bi-arrow-up-right"></i></button>
            ${quickAdd ? '<button type="button" class="btn btn-outline-dark quick-add" data-quick-add="' + product.id + '" aria-label="Quick add ' + product.name + ' to cart" title="Quick Add"><i class="bi bi-bag-plus"></i><span>Quick Add</span></button>' : ''}
          </div>
        </div>
      </article>
    </div>`;
  }).join('');
  updateWishlistButtons();
  updateCartButtons();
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

function notify(message) {
  byId('toastText').textContent = message;
  toast.show();
}

function toggleWishlist(id) {
  const wasSaved = wishlist.has(id);
  if (wasSaved) wishlist.delete(id);
  else wishlist.add(id);
  writeStorage(wishlistKey, [...wishlist]);
  updateWishlistButtons();
  if (activePanel === 'wishlist') renderWishlist();
  notify(wasSaved ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
}

function updateCartButtons() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelector('.cart-count').textContent = count;
  document.querySelector('[data-panel="cart"]').setAttribute('aria-label', 'Open cart, ' + count + (count === 1 ? ' item' : ' items'));
  document.querySelectorAll('[data-quick-add]').forEach(button => {
    button.disabled = stockRemaining(findProduct(button.dataset.quickAdd)) === 0;
  });
}

function addToCart(product, variant, quantity) {
  if (product.variants && !variant) return false;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > stockRemaining(product, variant)) return false;
  const variantId = variant?.id ?? null;
  const existing = cart.find(item => item.productId === product.id && item.variantId === variantId);
  if (existing) existing.quantity += quantity;
  else cart.push({ productId: product.id, variantId, quantity });
  writeStorage(cartKey, cart);
  updateCartButtons();
  if (activePanel === 'cart') renderCart();
  notify(product.name + ' added to your bag.');
  return true;
}

function quickAdd(id, trigger) {
  const product = findProduct(id);
  if (product.variants) {
    showPreview(id, trigger);
    return;
  }
  if (!addToCart(product, null, 1)) notify('You have reached the available stock for this product.');
}

function removeCartItem(index) {
  if (!cart[index]) return;
  cart.splice(index, 1);
  writeStorage(cartKey, cart);
  updateCartButtons();
  renderCart();
  notify('Item removed from your bag.');
}

function emptyState(icon, title, description, button = true) {
  return `<div class="empty-state"><i class="bi ${icon}" aria-hidden="true"></i><h3>${title}</h3><p>${description}</p>${button ? '<a href="shop.html" class="btn btn-dark">Explore products <i class="bi bi-arrow-right"></i></a>' : ''}</div>`;
}

function listItem(product, removable = false) {
  return `<div class="panel-item">
    <img src="${imagePath(product.images[0])}" alt="${product.name}">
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

function variantDescription(variant) {
  return variant ? [variant.color, variant.size].filter(Boolean).join(' / ') : '';
}

function renderCart() {
  if (!cart.length) {
    byId('panelBody').innerHTML = emptyState('bi-bag', 'Your bag is empty', 'Discover everyday essentials to make your own.');
    return;
  }
  let subtotal = 0;
  const items = cart.map((line, index) => {
    const product = findProduct(line.productId);
    const variant = findVariant(product, line.variantId);
    const lineTotal = product.price * line.quantity;
    subtotal += lineTotal;
    return `<div class="panel-item cart-item">
      <img src="${imagePath(variant?.images?.[0] || product.images[0])}" alt="${product.name}">
      <button class="item-summary" type="button" data-preview="${product.id}"><strong>${product.name}</strong><span>${variantDescription(variant) || 'Standard'} · Qty ${line.quantity}</span><span>${money.format(lineTotal)}</span></button>
      <button type="button" class="icon-button" data-cart-remove="${index}" aria-label="Remove ${product.name} from cart"><i class="bi bi-trash"></i></button>
    </div>`;
  }).join('');
  byId('panelBody').innerHTML = '<div class="panel-list">' + items + '</div><div class="cart-subtotal"><span>Subtotal</span><strong>' + money.format(subtotal) + '</strong></div><p class="small text-secondary">Your selected items are saved for your next visit.</p><a href="shop.html" class="btn btn-outline-dark w-100">Continue Shopping <i class="bi bi-arrow-right"></i></a>';
}

function renderSearch(query = '') {
  const normalized = query.trim();
  const matching = byId('catalogGrid') ? catalogMatches(normalized) : products.filter(product => matchesSearch(product, normalized));
  byId('searchCount').textContent = matching.length + (matching.length === 1 ? ' result' : ' results');
  byId('searchResults').innerHTML = matching.length ? matching.map(product => listItem(product)).join('') : emptyState('bi-search', 'No matching products', 'Try a different product name or category.', false);
  byId('panelClearSearch').hidden = !query;
  if (byId('catalogGrid')) {
    byId('viewSearchResults').href = '#catalog';
  } else {
    byId('viewSearchResults').href = shopUrl('', normalized);
  }
}

function openPanel(type, trigger) {
  activePanel = type;
  panelTrigger = trigger;
  byId('panelTitle').textContent = { search: 'Search', wishlist: 'Your Wishlist', cart: 'Shopping Bag' }[type];
  if (type === 'search') {
    byId('panelBody').innerHTML = '<label for="productSearch" class="form-label">Find your next essential</label><div class="panel-search-input"><input id="productSearch" type="search" class="form-control" placeholder="Search products…" autocomplete="off"><button type="button" id="panelClearSearch" class="icon-button" data-clear-panel-search aria-label="Clear search" hidden><i class="bi bi-x"></i></button></div><p id="searchCount" class="small text-secondary mt-3 mb-2" aria-live="polite"></p><a id="viewSearchResults" class="text-link" href="shop.html">View catalog results <i class="bi bi-arrow-right"></i></a><div id="searchResults" class="panel-list"></div>';
    const input = byId('productSearch');
    input.value = byId('catalogSearch')?.value || '';
    input.addEventListener('input', () => {
      if (byId('catalogGrid')) setCatalogSearch(input.value, false);
      renderSearch(input.value);
    });
    renderSearch(input.value);
    panelElement.addEventListener('shown.bs.offcanvas', () => input.focus(), { once: true });
  } else if (type === 'wishlist') renderWishlist();
  else renderCart();
  panelElement.addEventListener('hidden.bs.offcanvas', () => {
    activePanel = '';
    trigger?.focus();
  }, { once: true });
  panel.show();
}

function optionMarkup(product, field) {
  const values = [...new Set(product.variants.map(variant => variant[field]).filter(Boolean))];
  if (!values.length) return '';
  const label = field === 'color' ? 'Color' : 'Size';
  return `<div class="variant-field"><label for="variant-${field}">${label}</label><select class="form-select" id="variant-${field}" data-variant-field="${field}" required><option value="">Choose ${field}</option>${values.map(value => '<option value="' + value + '">' + value + '</option>').join('')}</select></div>`;
}

function selectedOptions() {
  return [...modalElement.querySelectorAll('[data-variant-field]')].map(select => [select.dataset.variantField, select.value]);
}

function chosenVariant(product) {
  const options = selectedOptions();
  if (!options.every(([, value]) => value)) return null;
  return product.variants?.find(variant => options.every(([field, value]) => variant[field] === value)) || null;
}

function showDetailMessage(message = '', success = false) {
  const element = byId('detailMessage');
  element.textContent = message;
  element.className = 'detail-message ' + (success ? 'success' : 'error');
}

function updateDetailAvailability() {
  const product = detailProduct;
  if (!product) return;
  const options = selectedOptions();
  options.forEach(([field]) => {
    const select = byId('variant-' + field);
    [...select.options].slice(1).forEach(option => {
      const matching = product.variants.some(variant =>
        variant[field] === option.value &&
        options.every(([otherField, value]) => otherField === field || !value || variant[otherField] === value) &&
        stockRemaining(product, variant) > 0);
      option.disabled = !matching;
      option.textContent = option.value + (matching ? '' : ' — Unavailable');
    });
  });
  const variant = chosenVariant(product);
  const images = variant?.images || product.images;
  if (detailGalleryImages !== images) {
    detailGalleryImages = images;
    byId('galleryThumbnails').innerHTML = galleryThumbnails(images);
    selectGalleryImage(0);
  }
  const complete = !product.variants || Boolean(variant);
  const available = complete ? stockRemaining(product, variant) : 0;
  const possible = product.variants ? product.variants.some(item => stockRemaining(product, item) > 0) : available > 0;
  const status = byId('detailStock');
  status.textContent = complete
    ? (available ? available + ' in stock' : 'Out of stock')
    : (possible ? 'Choose options to see availability' : 'Out of stock');
  status.classList.toggle('unavailable', complete ? available === 0 : !possible);
  byId('selectedVariant').textContent = variant ? 'Selected: ' + variantDescription(variant) : (product.variants ? 'Select your preferred options.' : '');
  const input = byId('detailQuantity');
  input.max = Math.max(1, available);
  input.disabled = !complete || available === 0;
  if (Number(input.value) > available || Number(input.value) < 1) input.value = Math.max(1, Math.min(Number(input.value) || 1, available));
  byId('addDetailCart').disabled = !possible || (complete && available === 0);
  updateQuantityButtons();
}

function updateQuantityButtons() {
  const input = byId('detailQuantity');
  if (!input) return;
  const quantity = Number(input.value);
  byId('quantityMinus').disabled = input.disabled || quantity <= 1;
  byId('quantityPlus').disabled = input.disabled || quantity >= Number(input.max);
}

function galleryThumbnails(images) {
  return images.map((image, index) => `<button type="button" class="gallery-thumbnail${index === 0 ? ' active' : ''}" data-gallery-image="${index}" aria-label="View product image ${index + 1}" aria-pressed="${index === 0}"><img src="${imagePath(image)}" alt=""></button>`).join('');
}

function showPreview(id, trigger) {
  const product = findProduct(id);
  if (!product) return;
  const returnFocus = panelElement.contains(trigger) ? panelTrigger : trigger;
  const show = () => {
    detailProduct = product;
    detailGalleryImages = product.images;
    modalElement.querySelector('.modal-dialog').classList.replace('modal-lg', 'modal-xl');
    byId('modalTitle').textContent = product.name;
    const thumbnails = galleryThumbnails(detailGalleryImages);
    const options = product.variants ? optionMarkup(product, 'color') + optionMarkup(product, 'size') : '';
    byId('modalBody').innerHTML = `<div class="row g-4 g-lg-5 product-preview">
      <div class="col-md-6"><div class="gallery-main"><img id="galleryImage" class="preview-image" src="${imagePath(product.images[0])}" alt="${product.name}"></div><div id="galleryThumbnails" class="gallery-thumbnails" aria-label="Product images">${thumbnails}</div></div>
      <div class="col-md-6 preview-copy">
        <span class="product-category">${product.category}</span>
        <div class="product-rating"><i class="bi bi-star-fill" aria-hidden="true"></i> ${product.rating.toFixed(1)} <span> / 5</span></div>
        <p class="product-price">${priceMarkup(product)} ${product.original ? '<span class="detail-discount">' + discountLabel(product) + '</span>' : ''}</p>
        <p class="preview-description">${product.fullDescription}</p>
        <p id="detailStock" class="detail-stock" aria-live="polite"></p>
        <form id="productOptionForm" novalidate>
          ${options}
          <p id="selectedVariant" class="selected-variant" aria-live="polite"></p>
          <label for="detailQuantity" class="quantity-label">Quantity</label>
          <div class="quantity-control"><button type="button" id="quantityMinus" data-quantity-step="-1" aria-label="Decrease quantity"><i class="bi bi-dash"></i></button><input id="detailQuantity" type="number" value="1" min="1" step="1" inputmode="numeric" aria-label="Quantity"><button type="button" id="quantityPlus" data-quantity-step="1" aria-label="Increase quantity"><i class="bi bi-plus"></i></button></div>
          <p id="detailMessage" class="detail-message" role="status" aria-live="polite"></p>
          <div class="detail-actions"><button type="submit" id="addDetailCart" class="btn btn-dark">Add to Cart <i class="bi bi-bag-plus"></i></button><button type="button" class="btn btn-outline-dark detail-wishlist" data-wishlist="${product.id}" aria-pressed="false"><i class="bi bi-heart"></i><span class="wishlist-label">Add to Wishlist</span></button></div>
        </form>
      </div></div>`;
    byId('productOptionForm').addEventListener('submit', addDetailToCart);
    modalElement.querySelectorAll('[data-variant-field]').forEach(select => select.addEventListener('change', () => {
      showDetailMessage();
      updateDetailAvailability();
    }));
    byId('detailQuantity').addEventListener('input', updateQuantityButtons);
    byId('detailQuantity').addEventListener('change', clampDetailQuantity);
    updateDetailAvailability();
    updateWishlistButtons();
    modalElement.addEventListener('hidden.bs.modal', () => {
      detailProduct = null;
      detailGalleryImages = null;
      returnFocus?.focus();
    }, { once: true });
    modal.show();
  };
  if (panelElement.classList.contains('show')) {
    panelElement.addEventListener('hidden.bs.offcanvas', show, { once: true });
    panel.hide();
  } else show();
}

function selectGalleryImage(index) {
  const image = detailGalleryImages[index];
  if (!image) return;
  const mainImage = byId('galleryImage');
  mainImage.classList.remove('gallery-transition');
  mainImage.src = imagePath(image);
  mainImage.alt = detailProduct.name + ' — image ' + (index + 1);
  requestAnimationFrame(() => mainImage.classList.add('gallery-transition'));
  modalElement.querySelectorAll('[data-gallery-image]').forEach(button => {
    const active = Number(button.dataset.galleryImage) === index;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function clampDetailQuantity() {
  const input = byId('detailQuantity');
  const max = Number(input.max);
  const quantity = Number(input.value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > max) {
    input.value = Math.max(1, Math.min(max, Math.floor(quantity) || 1));
    showDetailMessage('Choose a whole quantity from 1 to ' + max + '.');
  }
  updateQuantityButtons();
}

function addDetailToCart(event) {
  event.preventDefault();
  const product = detailProduct;
  const variant = chosenVariant(product);
  if (product.variants && !variant) {
    showDetailMessage('Please select all available product options.');
    modalElement.querySelector('[data-variant-field]:invalid')?.focus();
    return;
  }
  const quantity = Number(byId('detailQuantity').value);
  const available = stockRemaining(product, variant);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > available) {
    showDetailMessage(available ? 'Choose a whole quantity from 1 to ' + available + '.' : 'This selection is out of stock.');
    return;
  }
  if (addToCart(product, variant, quantity)) {
    showDetailMessage('Added to your shopping bag.', true);
    updateDetailAvailability();
  }
}

function showInformation(key, trigger) {
  const item = information[key];
  if (!item) return;
  modalElement.querySelector('.modal-dialog').classList.replace('modal-xl', 'modal-lg');
  byId('modalTitle').textContent = item[0];
  byId('modalBody').innerHTML = '<p class="mb-0">' + item[1] + '</p>' + (key === 'contact' ? '<a href="#newsletter" class="btn btn-dark mt-3" data-close-modal>Sign up for updates</a>' : '');
  modalElement.addEventListener('hidden.bs.modal', () => trigger.focus(), { once: true });
  modal.show();
}

function setActiveNav(hash) {
  const currentPage = (byId('catalogGrid') && hash !== '#contact') || hash === '#shop' ? 'shop.html' : hash;
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const active = link.getAttribute('href') === currentPage;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

document.addEventListener('click', event => {
  const target = event.target.closest('button, a');
  if (!target) return;
  if (target.dataset.panel) openPanel(target.dataset.panel, target);
  if (target.dataset.wishlist) toggleWishlist(target.dataset.wishlist);
  if (target.dataset.preview) showPreview(target.dataset.preview, target);
  if (target.dataset.info) showInformation(target.dataset.info, target);
  if (target.dataset.quickAdd) quickAdd(target.dataset.quickAdd, target);
  if (target.hasAttribute('data-cart-remove')) removeCartItem(Number(target.dataset.cartRemove));
  if (target.hasAttribute('data-gallery-image')) selectGalleryImage(Number(target.dataset.galleryImage));
  if (target.hasAttribute('data-quantity-step')) {
    const input = byId('detailQuantity');
    const quantity = Number(input.value) || 1;
    input.value = Math.max(1, Math.min(Number(input.max), quantity + Number(target.dataset.quantityStep)));
    showDetailMessage();
    updateQuantityButtons();
  }
  if (target.hasAttribute('data-clear-panel-search')) {
    byId('productSearch').value = '';
    byId('productSearch').dispatchEvent(new Event('input'));
    byId('productSearch').focus();
  }
  if (target.id === 'viewSearchResults' && byId('catalogGrid')) panel.hide();
  if (target.hasAttribute('data-close-modal')) modal.hide();
  const hash = target.getAttribute('href');
  if (hash?.startsWith('#')) {
    setActiveNav(hash);
    const nav = byId('mainNav');
    if (nav.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(nav, { toggle: false }).hide();
  }
});

window.addEventListener('hashchange', () => setActiveNav(location.hash || '#home'));
window.addEventListener('storage', event => {
  if (event.key === wishlistKey || event.key === null) {
    wishlist = loadWishlist();
    updateWishlistButtons();
    if (activePanel === 'wishlist') renderWishlist();
  }
  if (event.key === cartKey || event.key === null) {
    cart = loadCart();
    updateCartButtons();
    if (activePanel === 'cart') renderCart();
    if (detailProduct) updateDetailAvailability();
  }
});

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
document.title = byId('catalogGrid') ? 'Shop All Products | ' + BRAND_NAME : BRAND_NAME + ' | Everyday, elevated.';
byId('year').textContent = new Date().getFullYear();
if (byId('categoryGrid')) renderCategories();
if (byId('productGrid')) renderProductCards(byId('productGrid'), products.filter(product => product.featured), 'col-6 col-lg-3');
updateWishlistButtons();
updateCartButtons();
setActiveNav(location.hash || '#home');
