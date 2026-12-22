'use strict';

const categories = [
  {id:'cat-bags', name:'Handbags & Bags', description:'Timeless carryalls, structured totes, and refined shoulder bags.', image:'assets/images/handbag.jpg', status:'Active'},
  {id:'cat-accessories', name:'Accessories', description:'Thoughtfully crafted leather essentials and everyday accents.', image:'assets/images/wallet.jpg', status:'Active'},
  {id:'cat-watches', name:'Watches', description:'Classic timepieces with enduring, understated design.', image:'assets/images/watch.jpg', status:'Active'},
  {id:'cat-footwear', name:'Footwear', description:'Elevated essentials for every day, made for comfort.', image:'assets/images/sneakers.jpg', status:'Active'},
  {id:'cat-eyewear', name:'Eyewear', description:'Distinctive frames and modern everyday sunglasses.', image:'assets/images/sunglasses.jpg', status:'Active'},
  {id:'cat-apparel', name:'Apparel', description:'Soft textures, considered silhouettes, and versatile layers.', image:'assets/images/sweater.jpg', status:'Active'},
  {id:'cat-home', name:'Home & Living', description:'Beautiful objects for a calm and considered home.', image:'assets/images/vase.jpg', status:'Active'},
  {id:'cat-fragrance', name:'Fragrance', description:'Signature scents inspired by simple, memorable rituals.', image:'assets/images/perfume.jpg', status:'Inactive'}
];

const products = [
  {id:'PR-105', sku:'EC-BAG-005', name:'Premium Leather Handbag', categoryId:'cat-bags', price:245, salePrice:null, sold:152, stock:28, images:['assets/images/handbag.jpg','assets/images/handbag-detail.jpg'], status:'Active', description:'A structured full-grain leather handbag with refined metal hardware and a comfortable top handle.'},
  {id:'PR-106', sku:'EC-WAT-006', name:'Classic Minimalist Watch', categoryId:'cat-watches', price:168, salePrice:149, sold:93, stock:16, images:['assets/images/watch.jpg','assets/images/watch-detail.jpg'], status:'Active', description:'A minimalist round timepiece with a clean dial and supple leather strap.'},
  {id:'PR-107', sku:'EC-ACC-007', name:'Luxury Leather Wallet', categoryId:'cat-accessories', price:85, salePrice:null, sold:115, stock:44, images:['assets/images/wallet.jpg','assets/images/wallet-detail.jpg'], status:'Active', description:'Hand-finished leather bifold wallet with a slim profile and practical card compartments.'},
  {id:'PR-108', sku:'EC-FTW-008', name:'Premium Sneakers', categoryId:'cat-footwear', price:145, salePrice:125, sold:68, stock:32, images:['assets/images/sneakers.jpg','assets/images/sneakers-detail.jpg'], status:'Active', description:'Cream leather sneakers featuring a cushioned sole and refined tonal detailing.'},
  {id:'PR-109', sku:'EC-EYE-009', name:'Elegant Sunglasses', categoryId:'cat-eyewear', price:98, salePrice:null, sold:47, stock:0, images:['assets/images/sunglasses.jpg','assets/images/sunglasses-detail.jpg'], status:'Active', description:'Timeless tortoiseshell frames with tinted lenses and lightweight comfort.'},
  {id:'PR-110', sku:'EC-BAG-010', name:'Classic Shoulder Bag', categoryId:'cat-bags', price:198, salePrice:null, sold:72, stock:21, images:['assets/images/shoulder-bag.jpg','assets/images/shoulder-bag-detail.jpg'], status:'Active', description:'An elegant compact leather shoulder bag with subtle gold-tone hardware.'},
  {id:'PR-111', sku:'EC-ACC-011', name:'Leather Accessories Set', categoryId:'cat-accessories', price:74, salePrice:null, sold:31, stock:0, images:['assets/images/accessories.jpg','assets/images/accessories-detail.jpg'], status:'Draft', description:'A matched leather passport holder and key holder, crafted for everyday travel.'},
  {id:'PR-112', sku:'EC-APP-012', name:'Silk Signature Scarf', categoryId:'cat-apparel', price:65, salePrice:null, sold:25, stock:19, images:['assets/images/scarf.jpg','assets/images/scarf-detail.jpg'], status:'Active', description:'A soft champagne silk scarf with a beautifully finished edge.'},
  {id:'PR-101', sku:'PR-101', name:'Studio Leather Tote', categoryId:'cat-bags', price:185, salePrice:null, sold:342, stock:64, images:['assets/images/tote.jpg'], status:'Active', description:'A sophisticated caramel leather tote with generous storage and clean lines.'},
  {id:'PR-102', sku:'PR-102', name:'Alba Knit Sweater', categoryId:'cat-apparel', price:89, salePrice:null, sold:286, stock:38, images:['assets/images/sweater.jpg'], status:'Active', description:'An ivory chunky knit with a relaxed fit and soft, cozy texture.'},
  {id:'PR-103', sku:'PR-103', name:'Forma Ceramic Vase', categoryId:'cat-home', price:64, salePrice:null, sold:218, stock:12, images:['assets/images/vase.jpg'], status:'Active', description:'A sculptural ribbed ceramic vase in a natural warm beige finish.'},
  {id:'PR-104', sku:'PR-104', name:'Santal Eau de Parfum', categoryId:'cat-fragrance', price:120, salePrice:null, sold:174, stock:42, images:['assets/images/perfume.jpg'], status:'Active', description:'A warm woody fragrance with a subtle, long-lasting finish.'},
  {id:'PR-113', sku:'EC-HOM-013', name:'Ivory Studio Candle', categoryId:'cat-home', price:42, salePrice:null, sold:18, stock:0, images:['assets/images/candle.jpg','assets/images/candle-detail.jpg'], status:'Archived', description:'A hand-poured candle in a creamy ceramic vessel with a soft, comforting scent.'}
];

const catalogState = {view:'grid', query:'', category:'', status:'', sort:'newest', page:1, pageSize:8};
const productStatuses = ['Active', 'Draft', 'Archived'];
const categoryStatuses = ['Active', 'Inactive'];
let catalogSequence = 114;
let categorySequence = 9;
let dialogImages = [];

function categoryName(id) {
  return categories.find(category => category.id === id)?.name || 'Uncategorized';
}

function catalogImage(src, alt, className='') {
  return src
    ? `<img class="${className}" src="${escapeHTML(src)}" alt="${escapeHTML(alt)}">`
    : `<span class="${className} image-placeholder" role="img" aria-label="No image available"><i class="bi bi-image"></i></span>`;
}

function catalogStatus(product) {
  if (product.status === 'Active' && product.stock === 0) return 'Out of stock';
  return product.status;
}

function catalogBadge(status) {
  const types = {'Active':'paid', 'Draft':'pending', 'Archived':'cancelled', 'Out of stock':'cancelled', 'Inactive':'cancelled'};
  return `<span class="status status-${types[status] || 'pending'}">${escapeHTML(status)}</span>`;
}

function catalogPrice(product) {
  if (product.salePrice !== null) {
    return `<span class="catalog-price">${money(product.salePrice)}</span> <s class="catalog-old-price">${money(product.price)}</s>`;
  }
  return `<span class="catalog-price">${money(product.price)}</span>`;
}

function catalogAction(action, id, icon, label, extraClass='') {
  return `<button type="button" class="icon-button catalog-action ${extraClass}" data-catalog-action="${action}" data-catalog-id="${escapeHTML(id)}" title="${escapeHTML(label)}" aria-label="${escapeHTML(label)}"><i class="bi bi-${icon}"></i></button>`;
}

function catalogSummary(label, value, icon, description) {
  return `<article class="metric-card catalog-summary-card"><div class="metric-top"><span>${label}</span><span class="metric-icon"><i class="bi bi-${icon}"></i></span></div><div class="metric-value">${number(value)}</div><div class="catalog-summary-note">${description}</div></article>`;
}

function categoryOptions(selected='', includeAll=true) {
  const options = categories.map(category => `<option value="${escapeHTML(category.id)}" ${category.id===selected?'selected':''}>${escapeHTML(category.name)}</option>`);
  const initial = includeAll ? '<option value="">All categories</option>' : '';
  return initial + `<option value="uncategorized" ${selected==='uncategorized'?'selected':''}>Uncategorized</option>` + options.join('');
}

function renderProductManagement() {
  const page = $('#section-page');
  page.innerHTML = `
    <div class="page-heading catalog-heading">
      <div><div class="eyebrow">STORE MANAGEMENT</div><h1>Products</h1><p>Manage your catalog, pricing, and product availability.</p></div>
      <button class="primary-button catalog-add" data-catalog-action="add-product"><i class="bi bi-plus-lg"></i> Add product</button>
    </div>
    <div class="catalog-summary" id="catalog-summary"></div>
    <section class="panel catalog-panel">
      <div class="catalog-panel-heading"><div><h2>All products</h2><p id="catalog-result-count"></p></div>
        <div class="view-toggle" role="group" aria-label="Product view">
          <button type="button" data-view="grid" class="view-button" aria-label="Grid view" title="Grid view"><i class="bi bi-grid"></i><span>Grid</span></button>
          <button type="button" data-view="table" class="view-button" aria-label="Table view" title="Table view"><i class="bi bi-list-ul"></i><span>Table</span></button>
        </div>
      </div>
      <div class="catalog-toolbar">
        <label class="catalog-search"><i class="bi bi-search"></i><input type="search" id="catalog-search" placeholder="Search products or SKU..." aria-label="Search products" value="${escapeHTML(catalogState.query)}"></label>
        <select class="catalog-select" id="catalog-category" aria-label="Filter by category">${categoryOptions(catalogState.category)}</select>
        <select class="catalog-select" id="catalog-status" aria-label="Filter by status"><option value="">All statuses</option>${['Active','Draft','Archived','Out of stock'].map(status=>`<option ${catalogState.status===status?'selected':''}>${status}</option>`).join('')}</select>
        <select class="catalog-select sort-select" id="catalog-sort" aria-label="Sort products"><option value="newest">Newest first</option><option value="name">Name A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="stock">Stock: low to high</option></select>
      </div>
      <div id="catalog-list"></div>
      <div id="catalog-pagination" class="catalog-pagination"></div>
    </section>`;

  $('#catalog-sort').value = catalogState.sort;
  $('#catalog-search').addEventListener('input', event => {
    catalogState.query = event.target.value;
    catalogState.page = 1;
    renderProductResults();
  });
  for (const [id, key] of [['catalog-category','category'],['catalog-status','status'],['catalog-sort','sort']]) {
    $('#'+id).addEventListener('change', event => {
      catalogState[key] = event.target.value;
      catalogState.page = 1;
      renderProductResults();
    });
  }
  renderProductResults();
}

function filteredProducts() {
  const query = catalogState.query.trim().toLowerCase();
  const results = products.filter(product => {
    const matchesText = [product.name, product.sku, categoryName(product.categoryId)].some(value => value.toLowerCase().includes(query));
    const matchesCategory = !catalogState.category || (catalogState.category==='uncategorized' ? !product.categoryId : product.categoryId===catalogState.category);
    const matchesStatus = !catalogState.status || (catalogState.status==='Out of stock' ? product.stock===0 : product.status===catalogState.status);
    return matchesText && matchesCategory && matchesStatus;
  });
  const price = product => product.salePrice ?? product.price;
  const sorters = {
    name:(a,b)=>a.name.localeCompare(b.name),
    'price-low':(a,b)=>price(a)-price(b),
    'price-high':(a,b)=>price(b)-price(a),
    stock:(a,b)=>a.stock-b.stock
  };
  if (sorters[catalogState.sort]) results.sort(sorters[catalogState.sort]);
  return results;
}

function renderProductResults() {
  $('#catalog-summary').innerHTML =
    catalogSummary('Total products', products.length, 'box-seam', 'Products in your catalog') +
    catalogSummary('Active products', products.filter(product => product.status==='Active').length, 'check-circle', 'Published products') +
    catalogSummary('Out of stock', products.filter(product => product.stock===0).length, 'exclamation-circle', 'Products needing attention');
  const results = filteredProducts();
  const pagesCount = Math.max(1, Math.ceil(results.length/catalogState.pageSize));
  catalogState.page = Math.max(1, Math.min(catalogState.page,pagesCount));
  const start = (catalogState.page-1)*catalogState.pageSize;
  const visible = results.slice(start,start+catalogState.pageSize);
  $('#catalog-result-count').textContent = `${results.length} ${results.length===1?'product':'products'}`;
  $$('.view-button').forEach(button => {
    const active = button.dataset.view===catalogState.view;
    button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',String(active));
  });
  const list = $('#catalog-list');
  if (!visible.length) {
    list.innerHTML = '<div class="catalog-empty"><span class="metric-icon"><i class="bi bi-search"></i></span><h3>No products found</h3><p>Try adjusting your search or filters.</p><button class="outline-button" data-catalog-action="clear-filters">Clear filters</button></div>';
  } else if (catalogState.view==='grid') {
    list.innerHTML = '<div class="catalog-grid">'+visible.map(productCard).join('')+'</div>';
  } else {
    list.innerHTML = '<div class="table-responsive catalog-table-wrap"><table class="order-table catalog-table"><thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>'+visible.map(productTableRow).join('')+'</tbody></table></div>';
  }
  $('#catalog-pagination').innerHTML = `<span>Showing ${results.length?start+1:0}–${Math.min(start+visible.length,results.length)} of ${results.length} products</span><div class="pagination-buttons"><button aria-label="Previous page" data-catalog-page="${catalogState.page-1}" ${catalogState.page===1?'disabled':''}><i class="bi bi-chevron-left"></i></button>${Array.from({length:pagesCount},(_,index)=>`<button data-catalog-page="${index+1}" class="${catalogState.page===index+1?'active':''}" ${catalogState.page===index+1?'aria-current="page"':''}>${index+1}</button>`).join('')}<button aria-label="Next page" data-catalog-page="${catalogState.page+1}" ${catalogState.page===pagesCount?'disabled':''}><i class="bi bi-chevron-right"></i></button></div>`;
}

function productActions(product) {
  return catalogAction('view-product',product.id,'eye','View '+product.name) +
    catalogAction('edit-product',product.id,'pencil','Edit '+product.name) +
    catalogAction('delete-product',product.id,'trash3','Delete '+product.name,'danger-action');
}

function statusAction(product) {
  return `<button type="button" class="status-action" data-catalog-action="product-status" data-catalog-id="${product.id}" aria-label="Update status for ${escapeHTML(product.name)}">${catalogBadge(catalogStatus(product))}<i class="bi bi-chevron-down"></i></button>`;
}

function productCard(product) {
  return `<article class="catalog-card">
    <button class="catalog-image-button" data-catalog-action="view-product" data-catalog-id="${product.id}" aria-label="View ${escapeHTML(product.name)}">${catalogImage(product.images[0],product.name,'catalog-card-image')}</button>
    <div class="catalog-card-content"><div class="catalog-card-meta"><span>${escapeHTML(categoryName(product.categoryId))}</span>${statusAction(product)}</div>
    <button class="catalog-name" data-catalog-action="view-product" data-catalog-id="${product.id}">${escapeHTML(product.name)}</button>
    <div class="catalog-sku">${escapeHTML(product.sku)}</div>
    <div class="catalog-card-bottom"><div>${catalogPrice(product)}</div><span class="catalog-stock ${product.stock===0?'stock-empty':''}">${number(product.stock)} in stock</span></div>
    <div class="catalog-card-actions">${productActions(product)}</div></div>
  </article>`;
}

function productTableRow(product) {
  return `<tr><td><button class="catalog-table-product" data-catalog-action="view-product" data-catalog-id="${product.id}">${catalogImage(product.images[0],product.name,'product-photo')}<strong>${escapeHTML(product.name)}</strong></button></td><td class="catalog-sku">${escapeHTML(product.sku)}</td><td>${escapeHTML(categoryName(product.categoryId))}</td><td>${catalogPrice(product)}</td><td><span class="catalog-stock ${product.stock===0?'stock-empty':''}">${number(product.stock)}</span></td><td>${statusAction(product)}</td><td><div class="catalog-table-actions">${productActions(product)}</div></td></tr>`;
}

function renderCategoryManagement() {
  $('#section-page').innerHTML = `
    <div class="page-heading catalog-heading"><div><div class="eyebrow">STORE MANAGEMENT</div><h1>Categories</h1><p>Organize your products into curated collections.</p></div><button class="primary-button catalog-add" data-catalog-action="add-category"><i class="bi bi-plus-lg"></i> Add category</button></div>
    <div class="catalog-summary">${catalogSummary('Total categories',categories.length,'collection','Collections in your store')}${catalogSummary('Active categories',categories.filter(category=>category.status==='Active').length,'check-circle','Available collections')}${catalogSummary('Products categorized',products.filter(product=>product.categoryId).length,'box-seam','Products in collections')}</div>
    <section class="panel catalog-panel category-panel"><div class="catalog-panel-heading"><div><h2>All categories</h2><p>${categories.length} ${categories.length===1?'collection':'collections'}</p></div></div>
    <div class="category-grid">${categories.length?categories.map(categoryCard).join(''):'<div class="catalog-empty"><h3>No categories yet</h3><p>Create your first collection.</p></div>'}</div></section>`;
}

function categoryCard(category) {
  const count = products.filter(product=>product.categoryId===category.id).length;
  return `<article class="catalog-card category-management-card">
    <button class="catalog-image-button" data-catalog-action="category-products" data-catalog-id="${category.id}" aria-label="View products in ${escapeHTML(category.name)}">${catalogImage(category.image,category.name,'category-card-image')}</button>
    <div class="catalog-card-content"><div class="category-title"><h3>${escapeHTML(category.name)}</h3>${catalogBadge(category.status)}</div>
    <p class="category-description">${escapeHTML(category.description || 'No description provided.')}</p>
    <div class="category-card-footer"><button class="category-link" data-catalog-action="category-products" data-catalog-id="${category.id}">${number(count)} ${count===1?'product':'products'} <i class="bi bi-arrow-right"></i></button><div class="catalog-table-actions">${catalogAction('edit-category',category.id,'pencil','Edit '+category.name)}${catalogAction('delete-category',category.id,'trash3','Delete '+category.name,'danger-action')}</div></div></div>
  </article>`;
}

function refreshCatalog() {
  renderMetrics();
  renderProducts();
  renderNotifications();
  if (activePage==='products') renderProductManagement();
  else if (activePage==='categories') renderCategoryManagement();
  else if (activePage==='inventory') renderSection();
}

function openCatalogDialog(title, description, body, footer, size='') {
  const element = $('#catalog-modal');
  $('.modal-dialog',element).className = 'modal-dialog modal-dialog-centered modal-dialog-scrollable '+size;
  $('#catalog-modal-title').textContent=title;
  $('#catalog-modal-description').textContent=description;
  $('#catalog-modal-description').hidden=!description;
  $('#catalog-modal-body').innerHTML=body;
  $('#catalog-modal-footer').innerHTML=footer;
  bootstrap.Modal.getOrCreateInstance(element).show();
}

function closeCatalogDialog() {
  bootstrap.Modal.getOrCreateInstance($('#catalog-modal')).hide();
}

function dialogFooter(label, formId) {
  return `<button type="button" class="outline-button" data-bs-dismiss="modal">Cancel</button><button type="submit" class="primary-button" form="${formId}"><i class="bi bi-check2"></i> ${label}</button>`;
}

function uploadMarkup(label, multiple) {
  return `<div class="catalog-field upload-field"><label>${label}</label><div class="upload-control"><label class="upload-drop" for="catalog-image-upload"><i class="bi bi-cloud-arrow-up"></i><span><strong>Click to upload</strong> ${multiple?'product photos':'a category photo'}</span><small>JPG, PNG, WebP or GIF · up to 10 MB each</small></label><input type="file" id="catalog-image-upload" accept="image/jpeg,image/png,image/webp,image/gif" ${multiple?'multiple':''} class="visually-hidden"><div id="catalog-image-preview" class="upload-previews"></div><div id="catalog-upload-error" class="field-error" role="alert"></div></div></div>`;
}

function renderUploadPreviews() {
  $('#catalog-image-preview').innerHTML = dialogImages.map((src,index)=>`<div class="upload-preview">${catalogImage(src,'Uploaded image '+(index+1),'upload-thumbnail')}<button type="button" class="upload-remove" data-remove-image="${index}" aria-label="Remove image ${index+1}"><i class="bi bi-x"></i></button></div>`).join('');
}

function bindImageUpload(multiple) {
  const input = $('#catalog-image-upload');
  const error = $('#catalog-upload-error');
  renderUploadPreviews();
  input.addEventListener('change', async () => {
    const files = [...input.files];
    if (!files.length) return;
    error.textContent='';
    const validFiles = files.filter(file => ['image/jpeg','image/png','image/webp','image/gif'].includes(file.type) && file.size<=10*1024*1024);
    if (files.length!==validFiles.length) error.textContent='Some images were skipped. Please use supported images under 10 MB.';
    if (!validFiles.length) {input.value='';return;}
    const submit = $('button[type="submit"]',$('#catalog-modal-footer'));
    submit.disabled=true;
    try {
      const images = await Promise.all(validFiles.map(file=>new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=reject;
        reader.readAsDataURL(file);
      })));
      if (!input.isConnected) return;
      dialogImages = multiple ? [...dialogImages,...images] : images.slice(0,1);
      renderUploadPreviews();
    } catch {
      if (input.isConnected) error.textContent='Unable to read the selected image. Please try again.';
    } finally {
      if (input.isConnected) {submit.disabled=false;input.value='';}
    }
  });
  $('#catalog-image-preview').addEventListener('click',event=>{
    const button=event.target.closest('[data-remove-image]');
    if (!button) return;
    dialogImages.splice(Number(button.dataset.removeImage),1);
    renderUploadPreviews();
  });
}

function formField(id, label, value='', attributes='') {
  return `<div class="catalog-field"><label for="${id}">${label}</label><input class="form-control" id="${id}" value="${escapeHTML(value)}" ${attributes}></div>`;
}

function statusOptions(statuses, selected) {
  return statuses.map(status=>`<option ${status===selected?'selected':''}>${status}</option>`).join('');
}

function showProductForm(id) {
  const product = products.find(item=>item.id===id);
  dialogImages = [...(product?.images || [])];
  openCatalogDialog(product?'Edit product':'Add product', product?'Update the product details and availability.':'Create a new product for your store.', `
    <form id="product-form" class="catalog-form">
      ${uploadMarkup('Product images',true)}
      <div class="catalog-form-grid">
        ${formField('product-name','Product name *',product?.name || '', 'required maxlength="100" placeholder="e.g. Premium Leather Handbag"')}
        ${formField('product-sku','SKU *',product?.sku || '', 'required maxlength="50" placeholder="e.g. EC-BAG-014"')}
        <div class="catalog-field full-field"><label for="product-description">Product description</label><textarea id="product-description" class="form-control" rows="3" maxlength="800" placeholder="Describe the product.">${escapeHTML(product?.description || '')}</textarea></div>
        <div class="catalog-field"><label for="product-category">Category</label><select class="form-select" id="product-category">${categoryOptions(product?.categoryId || 'uncategorized',false)}</select></div>
        <div class="catalog-field"><label for="product-status">Product status</label><select class="form-select" id="product-status">${statusOptions(productStatuses,product?.status || 'Active')}</select></div>
        ${formField('product-price','Price (USD) *',product?.price ?? '', 'type="number" min="0" step="0.01" required placeholder="0.00"')}
        ${formField('product-sale-price','Sale price (USD)',product?.salePrice ?? '', 'type="number" min="0" step="0.01" placeholder="Optional"')}
        ${formField('product-stock','Stock quantity *',product?.stock ?? 0, 'type="number" min="0" step="1" required')}
      </div>
      <p class="field-error" id="product-form-error" role="alert"></p>
    </form>`,dialogFooter('Save product','product-form'),'modal-lg');
  bindImageUpload(true);
  $('#product-form').addEventListener('submit',event=>{
    event.preventDefault();
    const name=$('#product-name').value.trim(), sku=$('#product-sku').value.trim();
    const price=Number($('#product-price').value), saleInput=$('#product-sale-price').value;
    const salePrice=saleInput===''?null:Number(saleInput);
    const stock=Number($('#product-stock').value);
    const error=$('#product-form-error');
    if (!name || !sku) {error.textContent='Product name and SKU are required.';return;}
    if (products.some(item=>item.id!==product?.id && item.sku.toLowerCase()===sku.toLowerCase())) {error.textContent='This SKU is already in use.';return;}
    if (salePrice!==null && salePrice>price) {error.textContent='Sale price must be less than or equal to the regular price.';return;}
    const categoryId=$('#product-category').value;
    const values={name,sku,description:$('#product-description').value.trim(),categoryId:categoryId==='uncategorized'?'':categoryId,price,salePrice,stock,status:$('#product-status').value,images:[...dialogImages]};
    if (product) Object.assign(product,values);
    else {
      products.unshift({id:'PR-'+catalogSequence++,sold:0,...values});
      catalogState.page=1;
      catalogState.query='';
      catalogState.category='';
      catalogState.status='';
    }
    closeCatalogDialog();
    refreshCatalog();
    notify(product?'Product updated.':'Product added.');
  });
}

function showCategoryForm(id) {
  const category=categories.find(item=>item.id===id);
  dialogImages=category?.image?[category.image]:[];
  openCatalogDialog(category?'Edit category':'Add category',category?'Update your category information.':'Create a collection for your products.',`
    <form id="category-form" class="catalog-form">
      ${uploadMarkup('Category image',false)}
      ${formField('category-name','Category name *',category?.name || '', 'required maxlength="80" placeholder="e.g. Leather Goods"')}
      <div class="catalog-field"><label for="category-description">Category description</label><textarea class="form-control" rows="3" id="category-description" maxlength="300" placeholder="Describe this collection.">${escapeHTML(category?.description || '')}</textarea></div>
      <div class="catalog-field"><label for="category-status">Category status</label><select class="form-select" id="category-status">${statusOptions(categoryStatuses,category?.status || 'Active')}</select></div>
      <p id="category-form-error" class="field-error" role="alert"></p>
    </form>`,dialogFooter('Save category','category-form'));
  bindImageUpload(false);
  $('#category-form').addEventListener('submit',event=>{
    event.preventDefault();
    const name=$('#category-name').value.trim();
    const error=$('#category-form-error');
    if (!name) {error.textContent='Category name is required.';return;}
    if (categories.some(item=>item.id!==category?.id && item.name.toLowerCase()===name.toLowerCase())) {error.textContent='A category with this name already exists.';return;}
    const values={name,description:$('#category-description').value.trim(),image:dialogImages[0] || '',status:$('#category-status').value};
    if (category) Object.assign(category,values);
    else categories.unshift({id:'cat-'+categorySequence++,...values});
    closeCatalogDialog();
    refreshCatalog();
    notify(category?'Category updated.':'Category added.');
  });
}

function showCatalogProduct(id) {
  const product=products.find(item=>item.id===id);
  if (!product) return;
  openCatalogDialog(product.name,product.sku,`
    <div class="catalog-detail"><div class="catalog-detail-gallery">${catalogImage(product.images[0],product.name,'catalog-detail-image')}${product.images.length>1?`<div class="detail-thumbnails">${product.images.map((image,index)=>`<button type="button" data-detail-image="${index}" aria-label="View image ${index+1}">${catalogImage(image,product.name,'upload-thumbnail')}</button>`).join('')}</div>`:''}</div>
    <div class="catalog-detail-info">${catalogBadge(catalogStatus(product))}<p>${escapeHTML(product.description || 'No description provided.')}</p>${detailRow('Category',escapeHTML(categoryName(product.categoryId)))}${detailRow('Price',catalogPrice(product))}${detailRow('Stock',number(product.stock))}${detailRow('Units sold',number(product.sold))}</div></div>`,
    `<button class="outline-button" data-bs-dismiss="modal">Close</button><button class="primary-button" data-catalog-action="edit-product" data-catalog-id="${product.id}"><i class="bi bi-pencil"></i> Edit product</button>`,'modal-lg');
  $$('.detail-thumbnails button').forEach(button=>button.addEventListener('click',()=>{
    $('.catalog-detail-image').src=product.images[Number(button.dataset.detailImage)];
  }));
}

function showProductStatus(id) {
  const product=products.find(item=>item.id===id);
  if (!product) return;
  openCatalogDialog('Update product status',product.name,`
    <form id="product-status-form" class="catalog-form"><div class="catalog-field"><label for="quick-product-status">Status</label><select class="form-select" id="quick-product-status">${statusOptions(productStatuses,product.status)}</select></div>${product.stock===0?'<p class="catalog-summary-note">This product has no stock. Update stock in the product editor to make it available.</p>':''}</form>`,dialogFooter('Save status','product-status-form'));
  $('#product-status-form').addEventListener('submit',event=>{
    event.preventDefault();
    product.status=$('#quick-product-status').value;
    closeCatalogDialog();
    refreshCatalog();
    notify('Product status updated.');
  });
}

function showDeleteConfirmation(kind,id) {
  const item=(kind==='product'?products:categories).find(entry=>entry.id===id);
  if (!item) return;
  const count=kind==='category'?products.filter(product=>product.categoryId===id).length:0;
  const note=count?` ${count} ${count===1?'product will':'products will'} be moved to Uncategorized.`:'';
  openCatalogDialog('Delete '+kind,'',`<div class="delete-confirmation"><span class="delete-confirm-icon"><i class="bi bi-trash3"></i></span><p>Delete <strong>${escapeHTML(item.name)}</strong> from your store? This action cannot be undone.${note}</p></div>`,
    '<button class="outline-button" data-bs-dismiss="modal">Cancel</button><button class="danger-button" id="confirm-catalog-delete">Delete '+kind+'</button>');
  $('#confirm-catalog-delete').addEventListener('click',()=>{
    if (kind==='product') products.splice(products.indexOf(item),1);
    else {
      categories.splice(categories.indexOf(item),1);
      products.filter(product=>product.categoryId===id).forEach(product=>product.categoryId='');
      if(catalogState.category===id) catalogState.category='';
    }
    closeCatalogDialog();
    refreshCatalog();
    notify(kind==='product'?'Product deleted.':'Category deleted.');
  });
}

function browseCategory(id) {
  catalogState.category=id;
  catalogState.query='';
  catalogState.status='';
  catalogState.page=1;
  if (activePage==='products') renderProductManagement();
  else location.hash='products';
}

document.addEventListener('click',event=>{
  const view=event.target.closest('[data-view]');
  if(view && activePage==='products') {
    catalogState.view=view.dataset.view;
    renderProductResults();
    return;
  }
  const pagination=event.target.closest('[data-catalog-page]');
  if(pagination && !pagination.disabled) {
    catalogState.page=Number(pagination.dataset.catalogPage);
    renderProductResults();
    return;
  }
  const button=event.target.closest('[data-catalog-action]');
  if(!button) return;
  const id=button.dataset.catalogId;
  const actions={
    'add-product':()=>showProductForm(),
    'edit-product':()=>showProductForm(id),
    'view-product':()=>showCatalogProduct(id),
    'delete-product':()=>showDeleteConfirmation('product',id),
    'product-status':()=>showProductStatus(id),
    'add-category':()=>showCategoryForm(),
    'edit-category':()=>showCategoryForm(id),
    'delete-category':()=>showDeleteConfirmation('category',id),
    'category-products':()=>browseCategory(id),
    'clear-filters':()=>{
      Object.assign(catalogState,{query:'',category:'',status:'',page:1});
      renderProductManagement();
    }
  };
  actions[button.dataset.catalogAction]?.();
});
