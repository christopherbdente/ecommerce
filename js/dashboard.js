'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'}).format(value);
const number = value => new Intl.NumberFormat('en-US').format(value);
const dateFormat = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric'});
const today = new Date();
const dateAgo = days => { const date = new Date(today); date.setDate(date.getDate() - days); return date; };
const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const pages = {dashboard:'Dashboard',products:'Products',categories:'Categories',orders:'Orders',customers:'Customers',inventory:'Inventory',discounts:'Discounts',settings:'Settings'};
const metrics = [
  {label:'Total Revenue', value:'$84,256.80', trend:'12.8%', icon:'currency-dollar'},
  {label:'Total Orders', value:'1,248', trend:'8.2%', icon:'bag-check'},
  {label:'Total Products', value:'', trend:'4.5%', icon:'box-seam'},
  {label:'Total Customers', value:'', trend:'15.3%', icon:'people'}
];
const periods = {
  7:{revenue:19842.50, trend:'8.4%', values:[2.1,2.8,2.3,3.5,3.1,4.4,3.8], previous:[1.8,2.2,2,2.8,2.6,3.2,3], step:1, counts:[210,45,24,13]},
  30:{revenue:84256.80, trend:'12.8%', values:[6,8,6.5,10.8,9,11.7,10.1,14.1,12.8,15.1,13.8,17.6], previous:[4.6,5.5,5,7.6,6.2,8.5,7.1,10.3,9.6,11.3,10.7,12.4], step:2.5, counts:[898,200,100,50]},
  365:{revenue:936840, trend:'21.6%', values:[35,42,39,55,59,52,65,72,69,89,96,108], previous:[24,28,33,37,42,39,47,55,54,65,74,83], step:30, counts:[9020,1980,1100,580]}
};
const orderStatuses = ['Delivered','Shipped','Processing','Cancelled'];
const colors = ['#bba17b','#837e6d','#ded4c1','#e9e6de'];
const productPhoto = product => catalogImage(product.images[0], product.name, 'product-photo');
const initials = name => name.split(' ').map(part => part[0]).slice(0,2).join('');
const statusBadge = status => '<span class="status status-'+status.toLowerCase()+'">'+status+'</span>';
let activePeriod = 30;
let activePage = 'dashboard';
let notificationsRead = false;
const modal = bootstrap.Modal.getOrCreateInstance($('#detail-modal'));
const toast = bootstrap.Toast.getOrCreateInstance($('#app-toast'), {delay:3000});

function notify(message) {
  $('#toast-message').textContent = message;
  toast.show();
}

function renderMetrics() {
  $('#metrics').innerHTML = metrics.map(metric => `<article class="metric-card"><div class="metric-top"><span>${metric.label}</span><span class="metric-icon"><i class="bi bi-${metric.icon}"></i></span></div><div class="metric-value">${metric.label==='Total Products'?number(products.length):metric.label==='Total Customers'?number(customers.length):metric.value}</div><div class="metric-bottom"><span class="trend positive"><i class="bi bi-arrow-up-right"></i>${metric.trend}</span><span>vs. last month</span></div></article>`).join('');
}

function renderChart() {
  const period = periods[activePeriod];
  // Allocate the sample revenue across the chart's displayed intervals.
  const allocate = (values, total) => {
    const sum = values.reduce((accumulator, value) => accumulator + value, 0);
    return values.map(value => value / sum * total / 1000);
  };
  const values = allocate(period.values, period.revenue);
  const previous = allocate(period.previous, period.revenue / (1 + parseFloat(period.trend) / 100));
  const maximum = Math.ceil(Math.max(...values, ...previous) / period.step) * period.step;
  $('#revenue-value').textContent = money(period.revenue);
  $('#revenue-trend').innerHTML = '<i class="bi bi-arrow-up-right"></i> '+period.trend;
  const chart = $('#revenue-chart');
  const width = Math.max(280, chart.clientWidth - 24);
  const height = 196;
  const left = 43, right = width - 12, top = 13, bottom = 164;
  const x = index => left + index * (right-left)/(period.values.length-1);
  const y = value => bottom - value/maximum*(bottom-top);
  const line = values => values.map((value,index) => (index ? 'L':'M')+x(index).toFixed(1)+' '+y(value).toFixed(1)).join(' ');
  const grid = [];
  for (let value=0; value<=maximum; value+=period.step) {
    grid.push(`<line x1="${left}" x2="${right}" y1="${y(value)}" y2="${y(value)}" stroke="#ece9e2" stroke-dasharray="3 4"/><text x="${left-9}" y="${y(value)+3}" text-anchor="end">${value ? '$'+value+'k' : '$0'}</text>`);
  }
  const labels = period.values.map((_,index) => {
    if (activePeriod===365) {
      const date = new Date(today.getFullYear(),today.getMonth()-11+index,1);
      return date.toLocaleDateString('en-US',{month:'short'});
    }
    return dateFormat.format(dateAgo(Math.round((activePeriod-1)*(1-index/(period.values.length-1)))));
  });
  const tickEvery = width<420 ? 3 : (activePeriod===7 ? 1 : 2);
  const labelMarkup = labels.map((label,index) => index%tickEvery===0 || index===labels.length-1 ? `<text x="${x(index)}" y="185" text-anchor="${index===0?'start':index===labels.length-1?'end':'middle'}">${label}</text>` : '').join('');
  const dots = values.map((value,index) => `<circle class="chart-point" tabindex="0" role="img" aria-label="${labels[index]}, revenue ${money(value*1000)}" data-index="${index}" cx="${x(index)}" cy="${y(value)}" r="5" fill="#fff" stroke="#b69d75" stroke-width="2"/>`).join('');
  chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Revenue and previous period line chart"><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bba17b" stop-opacity=".19"/><stop offset="100%" stop-color="#bba17b" stop-opacity=".015"/></linearGradient></defs>${grid.join('')}<path d="${line(values)} L${right} ${bottom} L${left} ${bottom} Z" fill="url(#chart-fill)"/><path d="${line(previous)}" fill="none" stroke="#bdbbb1" stroke-width="1.6" stroke-dasharray="5 5" stroke-linejoin="round"/><path d="${line(values)}" fill="none" stroke="#b69d75" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${dots}${labelMarkup}</svg><div class="chart-tooltip" hidden></div>`;
  const tooltip = $('.chart-tooltip',chart);
  $$('.chart-point',chart).forEach(point => {
    const show = () => {
      const index = Number(point.dataset.index);
      tooltip.textContent = labels[index]+' · '+money(values[index]*1000);
      tooltip.hidden = false;
      tooltip.style.left = Math.max(70,Math.min(chart.clientWidth-70,point.getBoundingClientRect().left-chart.getBoundingClientRect().left+5))+'px';
      tooltip.style.top = (point.getBoundingClientRect().top-chart.getBoundingClientRect().top)+'px';
    };
    point.addEventListener('mouseenter',show);
    point.addEventListener('focus',show);
    point.addEventListener('mouseleave',()=>tooltip.hidden=true);
    point.addEventListener('blur',()=>tooltip.hidden=true);
  });
  const total = period.counts.reduce((sum,count)=>sum+count,0);
  let start=0;
  const segments=period.counts.map((count,index)=>{
    const end=start+count/total*100;
    const segment=colors[index]+' '+start+'% '+end+'%';
    start=end;
    return segment;
  });
  $('#order-donut').style.background='conic-gradient('+segments.join(',')+')';
  $('#donut-total').textContent=number(total);
  $('#order-legend').innerHTML=orderStatuses.map((status,index)=>`<div class="order-legend-item"><i class="legend-dot" style="background:${colors[index]}"></i><span>${status}</span><strong>${Math.round(period.counts[index]/total*100)}%</strong></div>`).join('');
}

function orderRow(order) {
  return `<tr><td><button class="order-id order-id-button" data-order="${order.id}">#${order.id}</button></td><td><span class="customer-cell"><span class="avatar">${initials(order.customer)}</span>${order.customer}</span></td><td class="product-cell" title="${escapeHTML(order.productName)}">${escapeHTML(order.productName)}</td><td class="date-cell">${dateFormat.format(dateAgo(order.days))}, ${dateAgo(order.days).getFullYear()}</td><td class="amount-cell">${money(order.amount)}</td><td>${statusBadge(order.payment)}</td><td>${statusBadge(order.status)}</td><td><button class="icon-button row-action" data-order="${order.id}" aria-label="View order ${order.id}"><i class="bi bi-three-dots"></i></button></td></tr>`;
}
function renderOrders() {
  $('#recent-orders').innerHTML=orders.slice(0,5).map(orderRow).join('');
  $('#order-count').textContent=orders.filter(order=>['Confirmed','Processing','Pending','Shipped'].includes(order.status)).length;
}
function renderProducts() {
  $('#best-products').innerHTML=[...products].sort((a,b)=>b.sold-a.sold).slice(0,4).map(product=>`<a class="product-row" href="#products" data-product="${product.id}">${productPhoto(product)}<span class="product-info"><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(categoryName(product.categoryId))}</small></span><span class="product-price"><strong>${money(product.price)}</strong><small>${product.sold} sold</small></span></a>`).join('');
}
function renderNotifications() {
  const lowStock = [...products].sort((a,b)=>a.stock-b.stock).find(product=>product.status==='Active' && product.stock>0 && product.stock<=15);
  const lowStockNotice = lowStock ? `<div class="notification-row"><i class="bi bi-box-seam"></i><div><strong>Low stock alert</strong><small>${escapeHTML(lowStock.name)} has ${number(lowStock.stock)} units left</small></div></div>` : '';
  $('#notification-list').innerHTML = notificationsRead ? '<div class="empty-state">You’re all caught up.</div>' : '<div class="notification-row"><i class="bi bi-bag-check"></i><div><strong>New order #MA-1048</strong><small>Olivia Carter placed an order · Today</small></div></div>'+lowStockNotice;
  $('.notification-dot').hidden=notificationsRead;
}
function detailRow(label,value) {return '<div class="detail-row"><span>'+label+'</span><strong>'+value+'</strong></div>';}
function showOrder(id) {
  customerOrderReturn=null;
  showOrderDetails(id);
}
function showProduct(id) {
  showCatalogProduct(id);
}

const descriptions={products:'Browse and manage your product catalog.',categories:'Organize products into collections.',orders:'Review and manage your customer orders.',customers:'Get to know your store’s customers.',inventory:'Monitor stock levels across your catalog.',discounts:'Manage promotional offers for your store.',settings:'Manage your store and account preferences.'};
const discounts=[{code:'WELCOME10',offer:'10% off',usage:86,status:'Active'},{code:'ATELIER20',offer:'20% off',usage:24,status:'Active'},{code:'HOLIDAY15',offer:'15% off',usage:112,status:'Expired'}];
let storeSettings={name:'Maison Atelier',email:'hello@maisonatelier.com',currency:'USD'};

function renderSection() {
  if (activePage==='products') {
    renderProductManagement();
    return;
  }
  if (activePage==='categories') {
    renderCategoryManagement();
    return;
  }
  if (activePage==='orders') {
    renderOrderManagement();
    return;
  }
  if (activePage==='customers') {
    renderCustomerManagement();
    return;
  }
  const page=$('#section-page');
  const title=pages[activePage];
  page.innerHTML=`<div class="page-heading"><div><div class="eyebrow">STORE MANAGEMENT</div><h1>${title}</h1><p>${descriptions[activePage]}</p></div><a class="outline-button" href="#dashboard"><i class="bi bi-arrow-left"></i> Dashboard</a></div><div id="section-content"></div>`;
  const content=$('#section-content');
  if(activePage==='settings'){
    content.innerHTML=`<form class="panel settings-form" id="settings-form"><h2 class="fs-5 mb-3">Store details</h2><label for="store-name">Store name</label><input id="store-name" required value="${escapeHTML(storeSettings.name)}"><label for="store-email">Contact email</label><input id="store-email" type="email" required value="${escapeHTML(storeSettings.email)}"><label for="store-currency">Currency</label><select id="store-currency"><option value="USD">USD — US Dollar</option></select><button class="primary-button">Save settings</button></form>`;
    $('#settings-form').onsubmit=event=>{event.preventDefault();storeSettings.name=$('#store-name').value;storeSettings.email=$('#store-email').value;$('.store-switch strong').textContent=storeSettings.name;notify('Store settings saved.');};
    return;
  }
  let headers, rows;
  if(activePage==='inventory'){
    headers=['Product','SKU','Category','Price','Units sold','Stock','Action'];
    rows=products.map(product=>`<tr><td><div class="customer-cell">${productPhoto(product)}${escapeHTML(product.name)}</div></td><td>${escapeHTML(product.sku)}</td><td>${escapeHTML(categoryName(product.categoryId))}</td><td>${money(product.price)}</td><td>${product.sold}</td><td><span class="status ${product.stock<20?'status-pending':'status-paid'}">${product.stock} in stock</span></td><td><button class="icon-button row-action" data-product="${product.id}" aria-label="View ${escapeHTML(product.name)}"><i class="bi bi-three-dots"></i></button></td></tr>`);
  }else {
    headers=['Code','Offer','Redemptions','Status'];
    rows=discounts.map(discount=>`<tr><td><strong>${discount.code}</strong></td><td>${discount.offer}</td><td>${discount.usage}</td><td><span class="status ${discount.status==='Active'?'status-paid':'status-cancelled'}">${discount.status}</span></td></tr>`);
  }
  content.innerHTML=`<section class="panel section-panel"><div class="panel-heading"><div><h2>All ${title.toLowerCase()}</h2><p>${rows.length} sample records</p></div><div class="section-controls"><input class="section-search" type="search" id="section-search" placeholder="Search ${title.toLowerCase()}..." aria-label="Filter ${title.toLowerCase()}"></div></div><div class="table-responsive"><table class="order-table"><thead><tr>${headers.map(header=>'<th>'+header+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div><div id="section-empty" class="empty-state" hidden>No matching records.</div></section>`;
  $('#section-search').addEventListener('input',event=>filterSection(event.target.value));
}

function filterSection(query) {
  const rows=$$('#section-content tbody tr');
  const normalized=query.trim().toLowerCase();
  rows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(normalized));
  $('#section-empty').hidden=rows.some(row=>!row.hidden);
}
function closeSidebar(){
  $('#sidebar').classList.remove('open');
  $('#sidebar-overlay').classList.remove('open');
  $('#sidebar-toggle').setAttribute('aria-expanded','false');
}
function navigate(){
  const requested=location.hash.slice(1);
  activePage=Object.hasOwn(pages,requested)?requested:'dashboard';
  $$('.sidebar-nav .nav-item').forEach(link=>{
    const active=link.dataset.page===activePage;
    link.classList.toggle('active',active);
    if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  });
  $('#breadcrumb-current').textContent=pages[activePage];
  document.title='Maison | '+pages[activePage];
  $('#dashboard-page').hidden=activePage!=='dashboard';
  $('#section-page').hidden=activePage==='dashboard';
  if(activePage==='dashboard')renderChart();else renderSection();
  closeSidebar();
  window.scrollTo(0,0);
}
function showSearch(){
  const query=$('#global-search').value.trim().toLowerCase();
  const results=$('#search-results');
  if(!query){results.hidden=true;return;}
  const matches=[
    ...Object.entries(pages).map(([id,title])=>({id,title,kind:'Page',icon:'grid',action:'page'})),
    ...products.map(product=>({id:product.id,title:product.name,kind:'Product',icon:'box-seam',action:'product',sku:product.sku})),
    ...categories.map(category=>({id:category.id,title:category.name,kind:'Category',icon:'collection',action:'category'})),
    ...customers.map(customer=>({id:customer.id,title:customerName(customer),kind:'Customer',icon:'person',action:'customer',email:customer.email})),
    ...orders.map(order=>({id:order.id,title:'#'+order.id+' · '+order.customer,kind:'Order',icon:'bag',action:'order'}))
  ].filter(item=>(item.title+' '+item.kind+' '+(item.sku || '')+' '+(item.email || '')).toLowerCase().includes(query)).slice(0,8);
  results.innerHTML=matches.length?matches.map(item=>`<button class="search-result" data-search-action="${item.action}" data-search-id="${item.id}"><i class="bi bi-${item.icon}"></i><span>${escapeHTML(item.title)}<small>${item.kind}</small></span></button>`).join(''):'<div class="empty-state">No results found.</div>';
  results.hidden=false;
}
$('#global-search').addEventListener('input',showSearch);
$('#global-search').addEventListener('focus',showSearch);
$('#global-search').addEventListener('keydown',event=>{if(event.key==='Enter'){$('.search-result')?.click();event.preventDefault();}if(event.key==='Escape')$('#search-results').hidden=true;});
document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();$('#global-search').focus();}
  if(event.key==='Escape')closeSidebar();
});
document.addEventListener('click',event=>{
  if(!event.target.closest('.search-wrap'))$('#search-results').hidden=true;
  const period=event.target.closest('[data-period]');
  if(period){activePeriod=Number(period.dataset.period);$('#period-button span').textContent=period.textContent;$$('[data-period]').forEach(button=>button.classList.toggle('active',button===period));renderChart();}
  const order=event.target.closest('[data-order]');
  if(order)showOrder(order.dataset.order);
  const product=event.target.closest('[data-product]');
  if(product){event.preventDefault();showProduct(product.dataset.product);}
  const result=event.target.closest('[data-search-action]');
  if(result){$('#search-results').hidden=true;$('#global-search').value='';const {searchAction,searchId}=result.dataset;if(searchAction==='page')location.hash=searchId;else if(searchAction==='product')showProduct(searchId);else if(searchAction==='category')browseCategory(searchId);else if(searchAction==='customer')showCustomerProfile(searchId);else showOrder(searchId);}
});
$('#profile-details').addEventListener('click',()=>{
  $('#modal-title').textContent='My profile';
  $('#modal-body').innerHTML=detailRow('Name','Alex Laurent')+detailRow('Role','Store owner')+detailRow('Store',escapeHTML(storeSettings.name))+detailRow('Contact',escapeHTML(storeSettings.email));
  $('#modal-footer').innerHTML='<button class="primary-button" data-bs-dismiss="modal">Done</button>';
  modal.show();
});
$('#mark-read').addEventListener('click',event=>{event.stopPropagation();notificationsRead=true;renderNotifications();});
$('#sidebar-toggle').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open');$('#sidebar-overlay').classList.toggle('open',open);$('#sidebar-toggle').setAttribute('aria-expanded',String(open));});
$('#sidebar-overlay').addEventListener('click',closeSidebar);
window.addEventListener('hashchange',navigate);
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(activePage==='dashboard')renderChart();if(window.innerWidth>767)closeSidebar();},100);});

$('#current-date').textContent=today.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
$('#current-date').dateTime=today.toISOString().slice(0,10);
$('#year').textContent=today.getFullYear();
initializeCustomers();
renderMetrics();
renderOrders();
renderProducts();
renderNotifications();
navigate();
