'use strict';

const sortOptions = ['featured', 'newest', 'price-low', 'price-high', 'name'];
const categoryOptions = ['All', ...categories.map(category => category.name)];
const catalogState = {
  category: 'All',
  query: '',
  sort: 'featured',
  min: '',
  max: '',
  inStock: false,
  discounted: false
};

function readCatalogUrl() {
  const params = new URLSearchParams(location.search);
  catalogState.category = categoryOptions.includes(params.get('category')) ? params.get('category') : 'All';
  catalogState.query = params.get('q') || '';
  catalogState.sort = sortOptions.includes(params.get('sort')) ? params.get('sort') : 'featured';
  for (const price of ['min', 'max']) {
    const value = params.get(price);
    catalogState[price] = value && Number.isFinite(Number(value)) && Number(value) >= 0 ? String(Number(value)) : '';
  }
  catalogState.inStock = params.get('stock') === '1';
  catalogState.discounted = params.get('sale') === '1';
}

function updateCatalogUrl() {
  const params = new URLSearchParams();
  if (catalogState.category !== 'All') params.set('category', catalogState.category);
  if (catalogState.query.trim()) params.set('q', catalogState.query.trim());
  if (catalogState.sort !== 'featured') params.set('sort', catalogState.sort);
  if (catalogState.min !== '') params.set('min', catalogState.min);
  if (catalogState.max !== '') params.set('max', catalogState.max);
  if (catalogState.inStock) params.set('stock', '1');
  if (catalogState.discounted) params.set('sale', '1');
  const query = params.toString();
  history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
}

function catalogMatches(query = catalogState.query) {
  const min = catalogState.min === '' ? 0 : Number(catalogState.min);
  const max = catalogState.max === '' ? Infinity : Number(catalogState.max);
  const matches = products.filter(product =>
    (catalogState.category === 'All' || product.category === catalogState.category) &&
    matchesSearch(product, query) &&
    product.price >= min && product.price <= max &&
    (!catalogState.inStock || product.stock > 0) &&
    (!catalogState.discounted || Boolean(product.original))
  );
  const comparators = {
    featured: (a, b) => Number(b.featured) - Number(a.featured),
    newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name)
  };
  return matches.sort(comparators[catalogState.sort]);
}

function renderCategoryFilters() {
  byId('categoryFilters').innerHTML = categoryOptions.map((category, index) => `
    <label class="category-filter" for="category-filter-${index}">
      <input type="radio" name="catalogCategory" id="category-filter-${index}" value="${category.replaceAll('&', '&amp;')}" ${category === catalogState.category ? 'checked' : ''}>
      <span>${category === 'All' ? 'All Products' : category}</span>
      <span class="category-filter-count">${category === 'All' ? products.length : products.filter(product => product.category === category).length}</span>
    </label>`).join('');
}

function hydrateCatalogControls() {
  renderCategoryFilters();
  byId('catalogSearch').value = catalogState.query;
  byId('catalogSort').value = catalogState.sort;
  byId('minPrice').value = catalogState.min;
  byId('maxPrice').value = catalogState.max;
  byId('inStock').checked = catalogState.inStock;
  byId('discounted').checked = catalogState.discounted;
}

function renderCatalog() {
  const visible = catalogMatches();
  byId('resultCount').textContent = 'Showing ' + visible.length + ' of ' + products.length + (products.length === 1 ? ' product' : ' products');
  byId('catalogEmpty').hidden = visible.length !== 0;
  byId('catalogGrid').hidden = visible.length === 0;
  renderProductCards(byId('catalogGrid'), visible, 'col-6 col-xl-4');
  document.querySelector('[data-clear-search]').hidden = !catalogState.query;
  const active = [];
  if (catalogState.category !== 'All') active.push(catalogState.category);
  if (catalogState.query.trim()) active.push('Search: ' + catalogState.query.trim());
  if (catalogState.min !== '' || catalogState.max !== '') {
    const min = catalogState.min === '' ? 'Any' : money.format(Number(catalogState.min));
    const max = catalogState.max === '' ? 'Any' : money.format(Number(catalogState.max));
    active.push(min + ' – ' + max);
  }
  if (catalogState.inStock) active.push('In Stock');
  if (catalogState.discounted) active.push('Discounted');
  const summary = byId('activeFilters');
  summary.replaceChildren(...active.map(text => {
    const badge = document.createElement('span');
    badge.textContent = text;
    return badge;
  }));
  const priceError = byId('priceError');
  const reversed = catalogState.min !== '' && catalogState.max !== '' && Number(catalogState.min) > Number(catalogState.max);
  priceError.textContent = reversed ? 'Minimum price must not exceed maximum price.' : '';
  updateCatalogUrl();
}

function setCatalogSearch(query, syncPanel = true) {
  catalogState.query = query;
  byId('catalogSearch').value = query;
  renderCatalog();
  if (syncPanel && activePanel === 'search' && byId('productSearch')) {
    byId('productSearch').value = query;
    renderSearch(query);
  }
}

function clearCatalogFilters(clearSearch = false) {
  catalogState.category = 'All';
  catalogState.min = '';
  catalogState.max = '';
  catalogState.inStock = false;
  catalogState.discounted = false;
  if (clearSearch) catalogState.query = '';
  hydrateCatalogControls();
  renderCatalog();
}

function updatePriceFilter(input, property) {
  if (!input.validity.valid) {
    byId('priceError').textContent = 'Enter a valid nonnegative price.';
    return;
  }
  catalogState[property] = input.value;
  renderCatalog();
}

byId('filterForm').addEventListener('submit', event => event.preventDefault());
byId('categoryFilters').addEventListener('change', event => {
  catalogState.category = event.target.value;
  renderCatalog();
});
byId('minPrice').addEventListener('input', event => updatePriceFilter(event.target, 'min'));
byId('maxPrice').addEventListener('input', event => updatePriceFilter(event.target, 'max'));
byId('inStock').addEventListener('change', event => {
  catalogState.inStock = event.target.checked;
  renderCatalog();
});
byId('discounted').addEventListener('change', event => {
  catalogState.discounted = event.target.checked;
  renderCatalog();
});
byId('catalogSort').addEventListener('change', event => {
  catalogState.sort = event.target.value;
  renderCatalog();
});
byId('catalogSearch').addEventListener('input', event => setCatalogSearch(event.target.value));
document.querySelector('[data-clear-search]').addEventListener('click', () => {
  setCatalogSearch('');
  byId('catalogSearch').focus();
});
byId('clearFilters').addEventListener('click', () => clearCatalogFilters());
document.querySelector('[data-reset-catalog]').addEventListener('click', () => clearCatalogFilters(true));

window.addEventListener('popstate', () => {
  readCatalogUrl();
  hydrateCatalogControls();
  renderCatalog();
});
readCatalogUrl();
hydrateCatalogControls();
renderCatalog();
