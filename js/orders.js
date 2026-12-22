'use strict';

const fulfillmentStages = ['Pending','Confirmed','Processing','Shipped','Delivered'];
const orderStageLabels = ['Order placed','Order confirmed','Processing','Shipped','Delivered'];
const orderStatusOptions = [...fulfillmentStages,'Cancelled','Refunded'];
const paymentStatusOptions = ['Paid','Pending','Refunded','Failed'];
const orderStatusColors = {Pending:'#d4bd91',Confirmed:'#bba17b',Processing:'#9e8b69',Shipped:'#87a4b2',Delivered:'#7b9c7c',Cancelled:'#c8a39a',Refunded:'#a99caa'};

// Order line items are historical snapshots, independent of edits to the catalog.
function orderLine(productId, quantity=1, unitPrice) {
  const product = products.find(item=>item.id===productId);
  return {
    name:product.name,
    sku:product.sku,
    image:product.images[0],
    quantity,
    unitPrice:unitPrice ?? product.price
  };
}

function makeOrder(id, customer, days, status, payment, method, lines, shipping, discount, location, previousStage) {
  const subtotal = lines.reduce((sum,line)=>sum+line.quantity*line.unitPrice,0);
  const stage = previousStage ?? Math.max(0,fulfillmentStages.indexOf(status));
  return {
    id, customer, days, status, payment, method, lines, shipping, discount,
    subtotal,
    amount:Math.round((subtotal+shipping-discount)*100)/100,
    productName:lines[0].name,
    email:customer.toLowerCase().replace(/ /g,'.')+'@example.com',
    phone:'+1 (202) 555-'+String(100+Number(id.slice(-2))).padStart(4,'0'),
    address:location,
    stage,
    dates:{}
  };
}

const orders = [
  makeOrder('EC-1048','Olivia Carter',0,'Delivered','Paid','Credit card',[orderLine('PR-101')],0,0,'18 Linden Avenue, Brooklyn, NY 11201, USA'),
  makeOrder('EC-1047','James Wilson',0,'Shipped','Paid','Visa',[orderLine('PR-102')],0,0,'42 Willow Lane, Austin, TX 78701, USA'),
  makeOrder('EC-1046','Sophia Chen',1,'Processing','Paid','PayPal',[orderLine('PR-103',2)],0,0,'7 Park View, Seattle, WA 98101, USA'),
  makeOrder('EC-1045','Noah Martinez',1,'Pending','Pending','Cash on delivery',[orderLine('PR-104')],0,0,'215 Oak Street, Chicago, IL 60601, USA'),
  makeOrder('EC-1044','Isabella Ross',2,'Delivered','Paid','Credit card',[orderLine('PR-101',2)],0,0,'16 Magnolia Drive, Boston, MA 02108, USA'),
  makeOrder('EC-1043','Ethan Brooks',3,'Refunded','Refunded','Debit card',[orderLine('PR-102')],0,0,'34 West Avenue, Denver, CO 80202, USA',2),
  makeOrder('EC-1042','Amelia Davis',4,'Shipped','Paid','Credit card',[orderLine('PR-103')],0,0,'89 Maple Street, Portland, OR 97201, USA'),
  makeOrder('EC-1041','Lucas Bennett',5,'Confirmed','Paid','PayPal',[orderLine('PR-105'),orderLine('PR-107')],8.50,10,'52 Birch Road, San Diego, CA 92101, USA'),
  makeOrder('EC-1040','Mia Thompson',6,'Pending','Pending','Bank transfer',[orderLine('PR-106',1,149)],6.50,0,'6 Elm Court, Phoenix, AZ 85004, USA'),
  makeOrder('EC-1039','Henry Clark',8,'Delivered','Paid','Visa',[orderLine('PR-108',1,125),orderLine('PR-112')],8.50,5,'63 Sunset Drive, Miami, FL 33131, USA'),
  makeOrder('EC-1038','Charlotte King',9,'Cancelled','Failed','Credit card',[orderLine('PR-109')],6.50,0,'22 River Road, Dallas, TX 75201, USA',0),
  makeOrder('EC-1037','Benjamin Reed',11,'Processing','Paid','Debit card',[orderLine('PR-110'),orderLine('PR-107')],0,15,'11 Forest Way, Atlanta, GA 30303, USA'),
  makeOrder('EC-1036','Ava Morgan',14,'Delivered','Paid','PayPal',[orderLine('PR-105')],8.50,0,'103 Lake Avenue, Minneapolis, MN 55401, USA'),
  makeOrder('EC-1035','Leo Parker',18,'Confirmed','Pending','Cash on delivery',[orderLine('PR-112'),orderLine('PR-103')],8.50,0,'49 Cedar Lane, Sacramento, CA 95814, USA'),
  makeOrder('EC-1034','Grace Miller',32,'Cancelled','Pending','Bank transfer',[orderLine('PR-104')],6.50,0,'80 Pearl Street, Hartford, CT 06103, USA',1),
  makeOrder('EC-1033','William Stone',45,'Delivered','Paid','Credit card',[orderLine('PR-106',1,149),orderLine('PR-107')],0,10,'36 Spring Street, Nashville, TN 37201, USA'),
  makeOrder('EC-1032','Olivia Carter',52,'Delivered','Paid','Credit card',[orderLine('PR-105'),orderLine('PR-107')],0,15,'18 Linden Avenue, Brooklyn, NY 11201, USA'),
  makeOrder('EC-1031','Isabella Ross',61,'Delivered','Paid','PayPal',[orderLine('PR-110'),orderLine('PR-112')],8.50,0,'16 Magnolia Drive, Boston, MA 02108, USA'),
  makeOrder('EC-1030','James Wilson',74,'Delivered','Paid','Visa',[orderLine('PR-108')],0,10,'42 Willow Lane, Austin, TX 78701, USA'),
  makeOrder('EC-1029','Ava Morgan',92,'Delivered','Paid','PayPal',[orderLine('PR-101'),orderLine('PR-103')],0,0,'103 Lake Avenue, Minneapolis, MN 55401, USA')
];

const orderState = {query:'',status:'',payment:'',date:'',specificDate:'',sort:'newest',page:1,pageSize:8};

function orderDate(order) {
  return dateAgo(order.days);
}

function localDateValue(date) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}

function orderDateLabel(order) {
  return new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(orderDate(order));
}

function orderSummaryCard(label,value,icon,description) {
  return `<article class="metric-card order-metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon"><i class="bi bi-${icon}"></i></span></div><div class="metric-value">${number(value)}</div><p class="catalog-summary-note">${description}</p></article>`;
}

function orderOptions(values,selected,defaultLabel) {
  return `<option value="">${defaultLabel}</option>`+values.map(value=>`<option value="${value}" ${value===selected?'selected':''}>${value}</option>`).join('');
}

function renderOrderManagement() {
  $('#section-page').innerHTML = `
    <div class="page-heading order-heading">
      <div><div class="eyebrow">STORE MANAGEMENT</div><h1>Orders</h1><p>Track, manage, and fulfill your customer orders.</p></div>
      <div class="date-display"><i class="bi bi-calendar3"></i><time datetime="${localDateValue(today)}">${today.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</time></div>
    </div>
    <div class="metrics-grid order-metrics" id="order-metrics"></div>
    <section class="panel catalog-panel order-management-panel">
      <div class="catalog-panel-heading order-panel-heading"><div><h2>All orders</h2><p id="order-result-count"></p></div><button class="outline-button" data-order-action="clear-filters"><i class="bi bi-arrow-counterclockwise"></i> Reset filters</button></div>
      <div class="catalog-toolbar order-toolbar">
        <label class="catalog-search"><i class="bi bi-search"></i><input id="order-search" type="search" placeholder="Search order ID or customer..." aria-label="Search orders by ID or customer" value="${escapeHTML(orderState.query)}"></label>
        <select class="catalog-select" id="order-filter-status" aria-label="Filter by order status">${orderOptions(orderStatusOptions,orderState.status,'All statuses')}</select>
        <select class="catalog-select" id="order-filter-payment" aria-label="Filter by payment status">${orderOptions(paymentStatusOptions,orderState.payment,'All payments')}</select>
        <select class="catalog-select" id="order-filter-date" aria-label="Filter by date"><option value="">All dates</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="specific">Specific date</option></select>
        <input class="catalog-select order-specific-date" type="date" id="order-specific-date" aria-label="Specific order date" value="${escapeHTML(orderState.specificDate)}" max="${localDateValue(today)}" hidden>
        <select class="catalog-select order-sort" id="order-sort" aria-label="Sort orders"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
      </div>
      <div id="order-results"></div>
      <div class="catalog-pagination" id="order-pagination"></div>
    </section>
    <div class="order-insights" id="order-insights"></div>`;
  $('#order-filter-date').value=orderState.date;
  $('#order-sort').value=orderState.sort;
  $('#order-specific-date').hidden=orderState.date!=='specific';
  $('#order-search').addEventListener('input',event=>{
    orderState.query=event.target.value;
    orderState.page=1;
    renderOrderResults();
  });
  for(const [id,key] of [['order-filter-status','status'],['order-filter-payment','payment'],['order-filter-date','date'],['order-specific-date','specificDate'],['order-sort','sort']]){
    $('#'+id).addEventListener('change',event=>{
      orderState[key]=event.target.value;
      orderState.page=1;
      $('#order-specific-date').hidden=orderState.date!=='specific';
      if(orderState.date==='specific' && !orderState.specificDate){
        orderState.specificDate=localDateValue(today);
        $('#order-specific-date').value=orderState.specificDate;
      }
      renderOrderResults();
    });
  }
  renderOrderOverview();
  renderOrderResults();
}

function renderOrderOverview() {
  const pending=orders.filter(order=>order.status==='Pending').length;
  const processing=orders.filter(order=>order.status==='Processing').length;
  const completed=orders.filter(order=>order.status==='Delivered').length;
  $('#order-metrics').innerHTML =
    orderSummaryCard('Total orders',orders.length,'bag-check','All customer orders')+
    orderSummaryCard('Pending orders',pending,'clock','Awaiting confirmation')+
    orderSummaryCard('Processing orders',processing,'box-seam','Orders being prepared')+
    orderSummaryCard('Completed orders',completed,'check-circle','Successfully delivered');
  renderOrderInsights();
}

function filteredOrders() {
  const query=orderState.query.trim().toLowerCase().replace(/^#/,'');
  const results=orders.filter(order=>{
    const matchesQuery=!query || order.id.toLowerCase().includes(query) || order.customer.toLowerCase().includes(query);
    const matchesStatus=!orderState.status || order.status===orderState.status;
    const matchesPayment=!orderState.payment || order.payment===orderState.payment;
    let matchesDate=true;
    if(orderState.date==='today') matchesDate=order.days===0;
    else if(orderState.date==='specific') matchesDate=!orderState.specificDate || localDateValue(orderDate(order))===orderState.specificDate;
    else if(orderState.date) matchesDate=order.days<Number(orderState.date);
    return matchesQuery && matchesStatus && matchesPayment && matchesDate;
  });
  return results.sort((a,b)=>orderState.sort==='oldest'?b.days-a.days || a.id.localeCompare(b.id):a.days-b.days || b.id.localeCompare(a.id));
}

function orderTableRow(order) {
  const line=order.lines[0];
  const remaining=order.lines.length-1;
  const quantity=order.lines.reduce((total,item)=>total+item.quantity,0);
  return `<tr class="managed-order-row" data-order="${order.id}">
    <td><button class="order-id order-id-button" data-order="${order.id}">#${order.id}</button></td>
    <td><span class="customer-cell"><span class="avatar order-avatar">${initials(order.customer)}</span><span>${escapeHTML(order.customer)}</span></span></td>
    <td><div class="order-product-cell">${catalogImage(line.image,line.name,'order-product-photo')}<div><strong title="${escapeHTML(line.name)}">${escapeHTML(line.name)}</strong><small>${number(quantity)} ${quantity===1?'item':'items'}${remaining?' · +'+remaining+' product'+(remaining===1?'':'s'):''}</small></div></div></td>
    <td class="date-cell">${orderDateLabel(order)}</td>
    <td class="amount-cell">${money(order.amount)}</td>
    <td><span class="order-payment-method">${escapeHTML(order.method)}</span></td>
    <td>${statusBadge(order.payment)}</td>
    <td>${statusBadge(order.status)}</td>
    <td><button class="icon-button order-view-button" data-order="${order.id}" title="View order" aria-label="View order ${order.id}"><i class="bi bi-eye"></i></button></td>
  </tr>`;
}

function renderOrderResults() {
  const results=filteredOrders();
  const pages=Math.max(1,Math.ceil(results.length/orderState.pageSize));
  orderState.page=Math.max(1,Math.min(orderState.page,pages));
  const start=(orderState.page-1)*orderState.pageSize;
  const page=results.slice(start,start+orderState.pageSize);
  $('#order-result-count').textContent=`${results.length} ${results.length===1?'order':'orders'}`;
  $('#order-results').innerHTML=page.length
    ? '<div class="table-responsive order-table-wrap"><table class="order-table managed-order-table"><thead><tr><th>Order ID</th><th>Customer name</th><th>Product</th><th>Order date</th><th>Total amount</th><th>Payment method</th><th>Payment status</th><th>Order status</th><th>Actions</th></tr></thead><tbody>'+page.map(orderTableRow).join('')+'</tbody></table></div>'
    : '<div class="catalog-empty"><span class="metric-icon"><i class="bi bi-bag-x"></i></span><h3>No orders found</h3><p>Try another search or adjust your filters.</p><button class="outline-button" data-order-action="clear-filters">Clear filters</button></div>';
  $('#order-pagination').innerHTML=`<span>Showing ${results.length?start+1:0}–${Math.min(start+page.length,results.length)} of ${results.length} orders</span><div class="pagination-buttons"><button aria-label="Previous page" data-order-page="${orderState.page-1}" ${orderState.page===1?'disabled':''}><i class="bi bi-chevron-left"></i></button>${Array.from({length:pages},(_,index)=>`<button data-order-page="${index+1}" class="${orderState.page===index+1?'active':''}" ${orderState.page===index+1?'aria-current="page"':''}>${index+1}</button>`).join('')}<button aria-label="Next page" data-order-page="${orderState.page+1}" ${orderState.page===pages?'disabled':''}><i class="bi bi-chevron-right"></i></button></div>`;
}

function renderOrderInsights() {
  const counts=orderStatusOptions.map(status=>orders.filter(order=>order.status===status).length);
  const total=orders.length;
  let start=0;
  const segments=counts.map((count,index)=>{
    const end=start+count/total*100;
    const segment=orderStatusColors[orderStatusOptions[index]]+' '+start+'% '+end+'%';
    start=end;
    return segment;
  });
  const paidOrders=orders.filter(order=>order.payment==='Paid' && !['Cancelled','Refunded'].includes(order.status));
  const sales=paidOrders.reduce((sum,order)=>sum+order.amount,0);
  const pendingAmount=orders.filter(order=>order.payment==='Pending' && order.status!=='Cancelled').reduce((sum,order)=>sum+order.amount,0);
  const average=paidOrders.length?sales/paidOrders.length:0;
  $('#order-insights').innerHTML=`
    <section class="panel order-insight-panel"><div class="panel-heading"><div><h2>Order status distribution</h2><p>Current fulfillment overview</p></div><i class="bi bi-pie-chart performance-icon"></i></div>
      <div class="order-distribution"><div class="order-donut" style="background:conic-gradient(${segments.join(',')})" role="img" aria-label="Order status distribution"><div><strong>${number(total)}</strong><small>Total orders</small></div></div><div class="order-distribution-legend">${orderStatusOptions.map((status,index)=>`<div><span class="legend-dot" style="background:${orderStatusColors[status]}"></span><span>${status}</span><strong>${counts[index]}</strong></div>`).join('')}</div></div>
    </section>
    <section class="panel order-insight-panel"><div class="panel-heading"><div><h2>Sales summary</h2><p>Revenue from paid orders</p></div><i class="bi bi-wallet2 performance-icon"></i></div><div class="order-sales-content"><span class="value-label">Net paid sales</span><div class="revenue-value">${money(sales)}</div><div class="order-sales-rows">${detailRow('Paid orders',number(paidOrders.length))}${detailRow('Average order value',money(average))}${detailRow('Awaiting payment',money(pendingAmount))}</div></div></section>
    <section class="panel order-insight-panel"><div class="panel-heading"><div><h2>Recent orders</h2><p>Latest customer activity</p></div><i class="bi bi-bag performance-icon"></i></div><div class="order-recent-list">${orders.slice(0,3).map(order=>`<button class="recent-order-item" data-order="${order.id}"><span class="avatar">${initials(order.customer)}</span><span><strong>#${order.id}</strong><small>${escapeHTML(order.customer)}</small></span><span class="recent-order-amount"><strong>${money(order.amount)}</strong>${statusBadge(order.status)}</span><i class="bi bi-chevron-right"></i></button>`).join('')}</div></section>`;
}

function allowedOrderActions(order) {
  const next={Pending:{status:'Confirmed',label:'Confirm order',icon:'check2'},Confirmed:{status:'Processing',label:'Mark as processing',icon:'box-seam'},Processing:{status:'Shipped',label:'Mark as shipped',icon:'truck'},Shipped:{status:'Delivered',label:'Mark as delivered',icon:'check-circle'}};
  const actions=[];
  if(next[order.status]) actions.push(next[order.status]);
  if(['Pending','Confirmed','Processing'].includes(order.status)) actions.push({status:'Cancelled',label:'Cancel order',icon:'x-circle'});
  return actions;
}

function orderTimeline(order) {
  const terminal=['Cancelled','Refunded'].includes(order.status);
  return `<div class="order-timeline" aria-label="Order progress">${orderStageLabels.map((label,index)=>{
    const reached=index<=order.stage;
    const current=index===order.stage && !terminal;
    const recorded=order.dates[index];
    const time=reached?(recorded || localDateValue(dateAgo(Math.max(0,order.days-index)))):'';
    return `<div class="order-timeline-step ${reached?'reached':''} ${index<order.stage?'connected':''} ${current?'current':''}" ${current?'aria-current="step"':''}><span class="timeline-dot"><i class="bi bi-${reached?(current?'circle-fill':'check-lg'):'circle'}"></i></span><strong>${label}</strong><small>${time?new Date(time+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'Awaiting'}</small></div>`;
  }).join('')}</div>${terminal?`<div class="order-terminal"><i class="bi bi-info-circle"></i> This order is ${order.status.toLowerCase()}. No further fulfillment steps are available.</div>`:''}`;
}

function orderLineTable(order, printable=false) {
  return `<div class="table-responsive order-lines-wrap"><table class="order-table order-lines-table"><thead><tr><th>Product</th><th>SKU</th><th>Quantity</th><th>Unit price</th><th>Subtotal</th></tr></thead><tbody>${order.lines.map(line=>`<tr><td><div class="order-line-name">${printable?'':catalogImage(line.image,line.name,'order-product-photo')}<strong>${escapeHTML(line.name)}</strong></div></td><td>${escapeHTML(line.sku)}</td><td>${number(line.quantity)}</td><td>${money(line.unitPrice)}</td><td><strong>${money(line.unitPrice*line.quantity)}</strong></td></tr>`).join('')}</tbody></table></div>`;
}

function orderPaymentSummary(order) {
  return `<div class="order-payment-summary">${detailRow('Subtotal',money(order.subtotal))}${detailRow('Shipping fee',money(order.shipping))}${detailRow('Discount',order.discount?'-'+money(order.discount):money(0))}<div class="order-total"><span>Total amount</span><strong>${money(order.amount)}</strong></div>${detailRow('Payment method',escapeHTML(order.method))}</div>`;
}

function orderCustomerInformation(order) {
  return `<div class="order-customer-heading"><span class="avatar order-customer-avatar">${initials(order.customer)}</span><div><strong>${escapeHTML(order.customer)}</strong><small>Customer</small></div></div><div class="order-contact"><i class="bi bi-envelope"></i><span>${escapeHTML(order.email)}</span></div><div class="order-contact"><i class="bi bi-telephone"></i><span>${escapeHTML(order.phone)}</span></div><div class="order-contact"><i class="bi bi-geo-alt"></i><span>${escapeHTML(order.address)}</span></div>`;
}

function orderDetailContent(order) {
  const quantity=order.lines.reduce((sum,line)=>sum+line.quantity,0);
  return `<section class="order-detail-section order-progress-section"><div class="order-detail-section-heading"><h3>Order timeline</h3>${statusBadge(order.status)}</div>${orderTimeline(order)}</section>
    <div class="order-detail-grid">
      <section class="order-detail-section"><div class="order-detail-section-heading"><h3>Order information</h3></div>${detailRow('Order ID','#'+order.id)}${detailRow('Order date',orderDateLabel(order))}${detailRow('Order status',statusBadge(order.status))}${detailRow('Payment status',statusBadge(order.payment))}</section>
      <section class="order-detail-section"><div class="order-detail-section-heading"><h3>Customer information</h3></div>${orderCustomerInformation(order)}</section>
    </div>
    <section class="order-detail-section order-detail-products"><div class="order-detail-section-heading"><h3>Ordered products</h3><span>${number(quantity)} ${quantity===1?'item':'items'}</span></div>${orderLineTable(order)}</section>
    <div class="order-detail-bottom"><section class="order-detail-section order-payment-section"><div class="order-detail-section-heading"><h3>Payment summary</h3>${statusBadge(order.payment)}</div>${orderPaymentSummary(order)}</section></div>`;
}

function showOrderDetails(id) {
  const order=orders.find(item=>item.id===id);
  if(!order) return;
  const element=$('#order-modal');
  $('.modal-dialog',element).classList.remove('order-confirm-dialog');
  $('#order-modal-title').textContent='Order #'+order.id;
  $('#order-modal-subtitle').textContent='Placed '+orderDateLabel(order);
  $('#order-modal-body').innerHTML=orderDetailContent(order);
  $('#order-modal-footer').innerHTML=`${customerOrderReturn?`<button class="outline-button" data-customer-action="return-profile"><i class="bi bi-arrow-left"></i> Customer profile</button>`:''}<button class="outline-button" data-order-action="print" data-order-id="${order.id}"><i class="bi bi-printer"></i> Print summary</button><div class="order-footer-actions"><button class="outline-button" data-bs-dismiss="modal">Close</button>${allowedOrderActions(order).sort((a,b)=>Number(a.status!=='Cancelled')-Number(b.status!=='Cancelled')).map(action=>`<button class="${action.status==='Cancelled'?'outline-button order-cancel-button':'primary-button'} order-action-button" data-order-action="transition" data-order-id="${order.id}" data-next-status="${action.status}"><i class="bi bi-${action.icon}"></i> ${action.label}</button>`).join('')}</div>`;
  bootstrap.Modal.getOrCreateInstance(element).show();
}

function showOrderConfirmation(id,status) {
  const order=orders.find(item=>item.id===id);
  const action=order && allowedOrderActions(order).find(item=>item.status===status);
  if(!action) return;
  $('#order-modal .modal-dialog').classList.add('order-confirm-dialog');
  $('#order-modal-title').textContent=action.label;
  $('#order-modal-subtitle').textContent='Order #'+order.id;
  $('#order-modal-body').innerHTML=`<div class="order-confirmation"><span class="${status==='Cancelled'?'delete-confirm-icon':'metric-icon'}"><i class="bi bi-${action.icon}"></i></span><div><h3>${action.label}?</h3><p>Order <strong>#${order.id}</strong> for ${escapeHTML(order.customer)} will be updated to <strong>${status}</strong>.${status==='Cancelled'?' This will stop fulfillment.':''}</p></div></div>`;
  $('#order-modal-footer').innerHTML=`<button class="outline-button" data-order-action="back" data-order-id="${order.id}">Go back</button><button class="${status==='Cancelled'?'danger-button':'primary-button'}" data-order-action="apply" data-order-id="${order.id}" data-next-status="${status}">${action.label}</button>`;
}

function applyOrderTransition(id,status) {
  const order=orders.find(item=>item.id===id);
  if(!order || !allowedOrderActions(order).some(action=>action.status===status)) return;
  order.status=status;
  if(fulfillmentStages.includes(status)){
    order.stage=fulfillmentStages.indexOf(status);
    order.dates[order.stage]=localDateValue(today);
  }
  if(status==='Delivered' && order.method==='Cash on delivery' && order.payment==='Pending') order.payment='Paid';
  renderOrders();
  if(activePage==='orders'){
    renderOrderOverview();
    renderOrderResults();
  }else if(activePage==='customers'){
    renderSection();
  }
  showOrderDetails(id);
  notify('Order #'+order.id+' updated to '+status.toLowerCase()+'.');
}

function printOrderSummary(order) {
  const output=$('#order-print');
  output.innerHTML=`<article class="printed-order"><div class="print-header"><div><strong class="print-brand">Ecommerce System</strong><p>Ecommerce System</p></div><div><h1>Order summary</h1><p>#${order.id} · ${orderDateLabel(order)}</p></div></div><div class="order-detail-grid"><section><h2>Order information</h2>${detailRow('Order status',escapeHTML(order.status))}${detailRow('Payment status',escapeHTML(order.payment))}</section><section><h2>Customer information</h2><p>${escapeHTML(order.customer)}<br>${escapeHTML(order.email)}<br>${escapeHTML(order.phone)}<br>${escapeHTML(order.address)}</p></section></div><h2>Ordered products</h2>${orderLineTable(order,true)}<h2>Payment summary</h2>${orderPaymentSummary(order)}<p class="print-footer">Ecommerce System · Order #${order.id}</p></article>`;
  document.body.classList.add('order-printing');
  window.addEventListener('afterprint',()=>{
    document.body.classList.remove('order-printing');
    output.innerHTML='';
  },{once:true});
  window.print();
}

document.addEventListener('click',event=>{
  const page=event.target.closest('[data-order-page]');
  if(page && !page.disabled){
    orderState.page=Number(page.dataset.orderPage);
    renderOrderResults();
    return;
  }
  const button=event.target.closest('[data-order-action]');
  if(!button) return;
  const id=button.dataset.orderId;
  const status=button.dataset.nextStatus;
  const actions={
    'clear-filters':()=>{
      Object.assign(orderState,{query:'',status:'',payment:'',date:'',specificDate:'',sort:'newest',page:1});
      renderOrderManagement();
    },
    transition:()=>showOrderConfirmation(id,status),
    back:()=>showOrderDetails(id),
    apply:()=>applyOrderTransition(id,status),
    print:()=>{
      const order=orders.find(item=>item.id===id);
      if(order) printOrderSummary(order);
    }
  };
  actions[button.dataset.orderAction]?.();
});
