'use strict';

const customers = [];
const customerState = {query:'',status:'',date:'',specificDate:'',sort:'newest',page:1,pageSize:8};
const customerStatuses = ['Active','Inactive'];
let customerSequence = 1001;
let customerImage = '';
let customerOrderReturn = null;
let customerModalReady = false;
let orderModalReady = false;

function initializeCustomers() {
  const provinces={NY:'New York',TX:'Texas',WA:'Washington',IL:'Illinois',MA:'Massachusetts',CO:'Colorado',OR:'Oregon',CA:'California',AZ:'Arizona',FL:'Florida',GA:'Georgia',MN:'Minnesota',CT:'Connecticut',TN:'Tennessee'};
  const registrationDays=[180,140,12,5,215,59,35,23,7,45,28,19,135,25,49,76];
  const inactiveNames=['Ethan Brooks','Charlotte King','Grace Miller'];
  for(const order of orders){
    let customer=customers.find(item=>item.email===order.email);
    if(!customer){
      const index=customers.length;
      const [street,city,region]=order.address.split(', ');
      const [state,postalCode]=region.split(' ');
      const [firstName,...lastName]=order.customer.split(' ');
      customer={
        id:'CU-'+customerSequence++, firstName,lastName:lastName.join(' '),
        email:order.email, phone:order.phone,
        image:'assets/images/customers/customer-'+(index+1)+'.jpg',
        registeredDays:registrationDays[index] ?? order.days+2,
        status:inactiveNames.includes(order.customer)?'Inactive':'Active',
        shipping:street, city, province:provinces[state] || state, postalCode,
        country:'United States', billing:''
      };
      customers.push(customer);
    }
    order.customerId=customer.id;
    order.phone=customer.phone;
  }
  const newCustomers=[
    {firstName:'Sofia',lastName:'Bennett',email:'sofia.bennett@example.com',phone:'+1 (202) 555-0181',registeredDays:0,status:'Active',shipping:'125 Palm Avenue',city:'Tampa',province:'Florida',postalCode:'33602',country:'United States'},
    {firstName:'Daniel',lastName:'Foster',email:'daniel.foster@example.com',phone:'+1 (202) 555-0182',registeredDays:1,status:'Active',shipping:'14 Cedar Street',city:'Charlotte',province:'North Carolina',postalCode:'28202',country:'United States'},
    {firstName:'Lily',lastName:'Hughes',email:'lily.hughes@example.com',phone:'+1 (202) 555-0183',registeredDays:3,status:'Active',shipping:'27 Lake Drive',city:'Madison',province:'Wisconsin',postalCode:'53703',country:'United States'}
  ];
  newCustomers.forEach(customer=>customers.push({id:'CU-'+customerSequence++,image:'',billing:'',...customer}));
}

function customerName(customer) {
  return [customer.firstName,customer.lastName].filter(Boolean).join(' ');
}

function customerAvatar(customer,className='customer-avatar') {
  return customer.image
    ? `<img class="${className}" src="${escapeHTML(customer.image)}" alt="${escapeHTML(customerName(customer))}">`
    : `<span class="${className} customer-avatar-fallback" aria-label="${escapeHTML(customerName(customer))}">${escapeHTML(initials(customerName(customer)))}</span>`;
}

function customerOrders(customer) {
  return orders.filter(order=>order.customerId===customer.id).sort((a,b)=>a.days-b.days || b.id.localeCompare(a.id));
}

function customerStats(customer) {
  const history=customerOrders(customer);
  const paid=history.filter(order=>order.payment==='Paid' && !['Cancelled','Refunded'].includes(order.status));
  const spent=paid.reduce((sum,order)=>sum+order.amount,0);
  return {history,totalOrders:history.length,paidOrders:paid.length,spent,average:paid.length?spent/paid.length:0,lastPurchase:paid[0] || null};
}

function registrationLabel(customer) {
  return new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(dateAgo(customer.registeredDays));
}

function customerStatusBadge(status) {
  return statusBadge(status);
}

function customerMetric(label,value,icon,description) {
  return `<article class="metric-card customer-metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon"><i class="bi bi-${icon}"></i></span></div><div class="metric-value">${number(value)}</div><p class="catalog-summary-note">${description}</p></article>`;
}

function renderCustomerManagement() {
  $('#section-page').innerHTML=`
    <div class="page-heading customer-heading"><div><div class="eyebrow">STORE MANAGEMENT</div><h1>Customers</h1><p>Manage customer profiles, relationships, and order history.</p></div><button class="primary-button catalog-add" data-customer-action="add"><i class="bi bi-plus-lg"></i> Add customer</button></div>
    <div class="metrics-grid customer-metrics" id="customer-metrics"></div>
    <section class="panel catalog-panel customer-management-panel">
      <div class="catalog-panel-heading customer-panel-heading"><div><h2>All customers</h2><p id="customer-result-count"></p></div><button class="outline-button" data-customer-action="reset"><i class="bi bi-arrow-counterclockwise"></i> Reset filters</button></div>
      <div class="catalog-toolbar customer-toolbar">
        <label class="catalog-search"><i class="bi bi-search"></i><input id="customer-search" type="search" placeholder="Search by name or email..." value="${escapeHTML(customerState.query)}" aria-label="Search customers by name or email"></label>
        <select class="catalog-select" id="customer-filter-status" aria-label="Filter by customer status"><option value="">All statuses</option>${statusOptions(customerStatuses,customerState.status)}</select>
        <select class="catalog-select" id="customer-filter-date" aria-label="Filter by registration date"><option value="">All registration dates</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="specific">Specific date</option></select>
        <input class="catalog-select customer-specific-date" type="date" id="customer-specific-date" aria-label="Specific registration date" value="${escapeHTML(customerState.specificDate)}" max="${localDateValue(today)}" hidden>
        <select class="catalog-select customer-sort" id="customer-sort" aria-label="Sort customers"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="spending">Highest spending</option></select>
      </div>
      <div id="customer-results"></div><div class="catalog-pagination" id="customer-pagination"></div>
    </section>
    <div class="customer-insights" id="customer-insights"></div>`;
  $('#customer-filter-date').value=customerState.date;
  $('#customer-sort').value=customerState.sort;
  $('#customer-specific-date').hidden=customerState.date!=='specific';
  $('#customer-search').addEventListener('input',event=>{
    customerState.query=event.target.value;
    customerState.page=1;
    renderCustomerResults();
  });
  for(const [id,key] of [['customer-filter-status','status'],['customer-filter-date','date'],['customer-specific-date','specificDate'],['customer-sort','sort']]){
    $('#'+id).addEventListener('change',event=>{
      customerState[key]=event.target.value;
      customerState.page=1;
      $('#customer-specific-date').hidden=customerState.date!=='specific';
      if(customerState.date==='specific'&&!customerState.specificDate){
        customerState.specificDate=localDateValue(today);
        $('#customer-specific-date').value=customerState.specificDate;
      }
      renderCustomerResults();
    });
  }
  renderCustomerOverview();
  renderCustomerResults();
}

function renderCustomerOverview() {
  const newCount=customers.filter(customer=>customer.registeredDays<30).length;
  const returning=customers.filter(customer=>customerStats(customer).paidOrders>1).length;
  const active=customers.filter(customer=>customer.status==='Active').length;
  $('#customer-metrics').innerHTML=
    customerMetric('Total customers',customers.length,'people','All registered customers')+
    customerMetric('New customers',newCount,'person-plus','Registered in the last 30 days')+
    customerMetric('Returning customers',returning,'arrow-repeat','Two or more paid orders')+
    customerMetric('Active customers',active,'person-check','Active customer accounts');
  renderCustomerInsights();
}

function filteredCustomers() {
  const query=customerState.query.trim().toLowerCase();
  const results=customers.filter(customer=>{
    const matchesQuery=!query || customerName(customer).toLowerCase().includes(query) || customer.email.toLowerCase().includes(query);
    const matchesStatus=!customerState.status || customer.status===customerState.status;
    let matchesDate=true;
    if(customerState.date==='today') matchesDate=customer.registeredDays===0;
    else if(customerState.date==='specific') matchesDate=!customerState.specificDate || localDateValue(dateAgo(customer.registeredDays))===customerState.specificDate;
    else if(customerState.date) matchesDate=customer.registeredDays<Number(customerState.date);
    return matchesQuery&&matchesStatus&&matchesDate;
  });
  const newest=(a,b)=>a.registeredDays-b.registeredDays || b.id.localeCompare(a.id);
  if(customerState.sort==='oldest') return results.sort((a,b)=>b.registeredDays-a.registeredDays || a.id.localeCompare(b.id));
  if(customerState.sort==='spending') return results.sort((a,b)=>customerStats(b).spent-customerStats(a).spent || newest(a,b));
  return results.sort(newest);
}

function customerAction(action,customer,icon,label,extraClass='') {
  return `<button type="button" class="icon-button catalog-action ${extraClass}" data-customer-action="${action}" data-customer-id="${customer.id}" aria-label="${escapeHTML(label+' '+customerName(customer))}" title="${escapeHTML(label)}"><i class="bi bi-${icon}"></i></button>`;
}

function customerTableRow(customer) {
  const stats=customerStats(customer);
  return `<tr class="managed-customer-row" data-customer-id="${customer.id}">
    <td><button class="customer-table-name" data-customer-action="view" data-customer-id="${customer.id}">${customerAvatar(customer)}<span><strong>${escapeHTML(customerName(customer))}</strong><small>${customer.id}</small></span></button></td>
    <td class="customer-email" title="${escapeHTML(customer.email)}">${escapeHTML(customer.email)}</td>
    <td class="customer-phone">${escapeHTML(customer.phone || '—')}</td>
    <td class="customer-order-number">${number(stats.totalOrders)}</td>
    <td class="amount-cell">${money(stats.spent)}</td>
    <td class="date-cell">${registrationLabel(customer)}</td>
    <td><button class="customer-status-button status-action" data-customer-action="status" data-customer-id="${customer.id}" aria-label="Change status for ${escapeHTML(customerName(customer))}">${customerStatusBadge(customer.status)}<i class="bi bi-chevron-down"></i></button></td>
    <td><div class="catalog-table-actions">${customerAction('view',customer,'eye','View profile')}${customerAction('edit',customer,'pencil','Edit')}${customerAction('delete',customer,'trash3','Delete','danger-action')}</div></td>
  </tr>`;
}

function renderCustomerResults() {
  const results=filteredCustomers();
  const pages=Math.max(1,Math.ceil(results.length/customerState.pageSize));
  customerState.page=Math.max(1,Math.min(customerState.page,pages));
  const start=(customerState.page-1)*customerState.pageSize;
  const visible=results.slice(start,start+customerState.pageSize);
  $('#customer-result-count').textContent=`${results.length} ${results.length===1?'customer':'customers'}`;
  $('#customer-results').innerHTML=visible.length
    ? '<div class="table-responsive customer-table-wrap"><table class="order-table managed-customer-table"><thead><tr><th>Customer</th><th>Email address</th><th>Contact number</th><th>Total orders</th><th>Total spent</th><th>Registration date</th><th>Customer status</th><th>Actions</th></tr></thead><tbody>'+visible.map(customerTableRow).join('')+'</tbody></table></div>'
    : '<div class="catalog-empty"><span class="metric-icon"><i class="bi bi-person-x"></i></span><h3>No customers found</h3><p>Try another search or adjust your filters.</p><button class="outline-button" data-customer-action="reset">Clear filters</button></div>';
  $('#customer-pagination').innerHTML=`<span>Showing ${results.length?start+1:0}–${Math.min(start+visible.length,results.length)} of ${results.length} customers</span><div class="pagination-buttons"><button aria-label="Previous page" data-customer-page="${customerState.page-1}" ${customerState.page===1?'disabled':''}><i class="bi bi-chevron-left"></i></button>${Array.from({length:pages},(_,index)=>`<button data-customer-page="${index+1}" class="${customerState.page===index+1?'active':''}" ${customerState.page===index+1?'aria-current="page"':''}>${index+1}</button>`).join('')}<button aria-label="Next page" data-customer-page="${customerState.page+1}" ${customerState.page===pages?'disabled':''}><i class="bi bi-chevron-right"></i></button></div>`;
}

function customerInsightRow(customer,description,end) {
  return `<button class="recent-customer-item" data-customer-action="view" data-customer-id="${customer.id}">${customerAvatar(customer,'customer-insight-avatar')}<span><strong>${escapeHTML(customerName(customer))}</strong><small>${escapeHTML(description)}</small></span><span class="customer-insight-value">${end}</span><i class="bi bi-chevron-right"></i></button>`;
}

function renderCustomerInsights() {
  const recent=[...customers].sort((a,b)=>a.registeredDays-b.registeredDays || b.id.localeCompare(a.id)).slice(0,3);
  const top=[...customers].sort((a,b)=>customerStats(b).spent-customerStats(a).spent).slice(0,3);
  const active=customers.filter(customer=>customer.status==='Active').length;
  const inactive=customers.length-active;
  const purchased=customers.filter(customer=>customerStats(customer).paidOrders>0).length;
  const noPurchases=customers.length-purchased;
  const returning=customers.filter(customer=>customerStats(customer).paidOrders>1).length;
  const percent=count=>customers.length?Math.round(count/customers.length*100):0;
  $('#customer-insights').innerHTML=`
    <section class="panel customer-insight-panel"><div class="panel-heading"><div><h2>Recent registrations</h2><p>Newest customer accounts</p></div><i class="bi bi-person-plus performance-icon"></i></div><div class="customer-insight-list">${recent.length?recent.map(customer=>customerInsightRow(customer,registrationLabel(customer),customerStatusBadge(customer.status))).join(''):'<div class="empty-state">No customers yet.</div>'}</div></section>
    <section class="panel customer-insight-panel"><div class="panel-heading"><div><h2>Top spending customers</h2><p>Ranked by total spending</p></div><i class="bi bi-trophy performance-icon"></i></div><div class="customer-insight-list">${top.length?top.map(customer=>customerInsightRow(customer,number(customerStats(customer).totalOrders)+' orders',`<strong>${money(customerStats(customer).spent)}</strong>`)).join(''):'<div class="empty-state">No customers yet.</div>'}</div></section>
    <section class="panel customer-insight-panel"><div class="panel-heading"><div><h2>Customer activity</h2><p>Account and purchase engagement</p></div><i class="bi bi-activity performance-icon"></i></div><div class="customer-activity"><div class="customer-activity-head"><span>Account status</span><strong>${percent(active)}% active</strong></div><div class="customer-activity-bar"><span style="width:${percent(active)}%"></span></div><div class="customer-activity-labels"><span><i class="legend-dot customer-active-dot"></i> Active ${active}</span><span><i class="legend-dot customer-inactive-dot"></i> Inactive ${inactive}</span></div><div class="customer-activity-rows">${detailRow('Customers with purchases',number(purchased))}${detailRow('Returning customers',number(returning))}${detailRow('Awaiting first purchase',number(noPurchases))}</div></div></section>`;
}

function customerAddress(customer) {
  if(!customer.shipping&&!customer.city&&!customer.province&&!customer.postalCode) return '';
  return [customer.shipping,customer.city,customer.province,customer.postalCode,customer.country].filter(Boolean).join(', ');
}

function openCustomerModal(title,subtitle,body,footer,compact=false) {
  const element=$('#customer-modal');
  $('.modal-dialog',element).classList.toggle('customer-compact-modal',compact);
  $('#customer-modal-title').textContent=title;
  $('#customer-modal-subtitle').textContent=subtitle;
  $('#customer-modal-subtitle').hidden=!subtitle;
  $('#customer-modal-body').innerHTML=body;
  $('#customer-modal-footer').innerHTML=footer;
  $('#customer-modal-body').scrollTop=0;
  bootstrap.Modal.getOrCreateInstance(element).show();
}

function closeCustomerModal() {
  const element=$('#customer-modal');
  const modal=bootstrap.Modal.getOrCreateInstance(element);
  if(customerModalReady) modal.hide();
  else element.addEventListener('shown.bs.modal',()=>modal.hide(),{once:true});
}

function customerProfileStat(label,value,icon) {
  return `<div class="customer-profile-stat"><span class="metric-icon"><i class="bi bi-${icon}"></i></span><div><small>${label}</small><strong>${value}</strong></div></div>`;
}

function customerPurchaseHistory(customer,history) {
  if(!history.length) return '<div class="customer-no-history"><i class="bi bi-bag"></i><strong>No orders yet</strong><p>Purchase history will appear here when this customer places an order.</p></div>';
  return `<div class="table-responsive customer-history-wrap"><table class="order-table customer-history-table"><thead><tr><th>Order ID</th><th>Order date</th><th>Products</th><th>Total amount</th><th>Payment status</th><th>Order status</th><th>Action</th></tr></thead><tbody>${history.map(order=>`<tr><td><span class="order-id">#${order.id}</span></td><td class="date-cell">${orderDateLabel(order)}</td><td><div class="customer-history-product"><strong>${escapeHTML(order.lines[0].name)}</strong>${order.lines.length>1?`<small>+${order.lines.length-1} more</small>`:''}</div></td><td class="amount-cell">${money(order.amount)}</td><td>${statusBadge(order.payment)}</td><td>${statusBadge(order.status)}</td><td><button class="outline-button customer-view-order" data-customer-action="order" data-customer-id="${customer.id}" data-customer-order="${order.id}">View order <i class="bi bi-arrow-right"></i></button></td></tr>`).join('')}</tbody></table></div>`;
}

function showCustomerProfile(id) {
  const customer=customers.find(item=>item.id===id);
  if(!customer) return;
  const stats=customerStats(customer);
  const fullAddress=customerAddress(customer);
  openCustomerModal('Customer profile',customer.id,`
    <section class="customer-profile-card"><div class="customer-profile-identity">${customerAvatar(customer,'customer-profile-avatar')}<div><div class="customer-profile-name"><h3>${escapeHTML(customerName(customer))}</h3>${customerStatusBadge(customer.status)}</div><p>${escapeHTML(customer.email)}</p><small>Customer since ${registrationLabel(customer)}</small></div></div><div class="customer-profile-contact"><div><i class="bi bi-envelope"></i><span>${escapeHTML(customer.email)}</span></div><div><i class="bi bi-telephone"></i><span>${escapeHTML(customer.phone || 'No contact number')}</span></div><div><i class="bi bi-person-vcard"></i><span>${customer.id}</span></div><div><i class="bi bi-calendar3"></i><span>${registrationLabel(customer)}</span></div></div></section>
    <div class="customer-profile-stats">${customerProfileStat('Total orders',number(stats.totalOrders),'bag')}${customerProfileStat('Total spending',money(stats.spent),'wallet2')}${customerProfileStat('Average order value',money(stats.average),'graph-up')}${customerProfileStat('Last purchase',stats.lastPurchase?orderDateLabel(stats.lastPurchase):'No purchases','calendar-check')}</div>
    <section class="customer-detail-section customer-history-section"><div class="customer-detail-heading"><h3>Purchase history</h3><span>${number(stats.totalOrders)} ${stats.totalOrders===1?'order':'orders'}</span></div>${customerPurchaseHistory(customer,stats.history)}</section>
    <section class="customer-detail-section customer-address-section"><div class="customer-detail-heading"><h3>Address information</h3></div><div class="customer-address-grid"><div class="customer-address-card"><div class="customer-address-title"><i class="bi bi-truck"></i><strong>Default shipping address</strong></div><p>${escapeHTML(fullAddress || 'No shipping address provided.')}</p></div><div class="customer-address-card"><div class="customer-address-title"><i class="bi bi-receipt"></i><strong>Billing address</strong></div><p>${escapeHTML(customer.billing || fullAddress || 'No billing address provided.')}</p>${!customer.billing&&fullAddress?'<small>Same as shipping address</small>':''}</div></div><div class="customer-address-fields">${[['City',customer.city],['Province',customer.province],['Postal code',customer.postalCode],['Country',customer.country]].map(([label,value])=>`<div><small>${label}</small><strong>${escapeHTML(value || '—')}</strong></div>`).join('')}</div></section>`,
    `<button class="outline-button customer-danger-button" data-customer-action="delete" data-customer-id="${customer.id}"><i class="bi bi-trash3"></i> Delete</button><div class="customer-footer-actions"><button class="outline-button" data-bs-dismiss="modal">Close</button><button class="outline-button" data-customer-action="status" data-customer-id="${customer.id}"><i class="bi bi-person-${customer.status==='Active'?'dash':'check'}"></i> ${customer.status==='Active'?'Deactivate':'Activate'}</button><button class="primary-button" data-customer-action="edit" data-customer-id="${customer.id}"><i class="bi bi-pencil"></i> Edit customer</button></div>`);
}

function customerShippingInput(id,label,value='',attributes='') {
  return formField(id,label,value,attributes);
}

function customerImagePreview(customer) {
  const name=customer?customerName(customer):'New customer';
  $('#customer-image-preview').innerHTML=customerImage
    ? `<img class="customer-upload-avatar" src="${escapeHTML(customerImage)}" alt="Profile image preview"><button type="button" class="upload-remove" id="customer-remove-image" aria-label="Remove profile image"><i class="bi bi-x"></i></button>`
    : `<span class="customer-upload-avatar customer-avatar-fallback" aria-label="${escapeHTML(name)}"><i class="bi bi-person"></i></span>`;
}

function bindCustomerUpload(customer) {
  const upload=$('#customer-image-upload');
  const error=$('#customer-upload-error');
  customerImagePreview(customer);
  upload.addEventListener('change',async ()=>{
    const file=upload.files[0];
    if(!file) return;
    error.textContent='';
    if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)||file.size>10*1024*1024){
      error.textContent='Choose a JPG, PNG, WebP, or GIF image under 10 MB.';
      upload.value='';
      return;
    }
    const submit=$('button[type="submit"]',$('#customer-modal-footer'));
    submit.disabled=true;
    try{
      const source=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=reject;
        reader.readAsDataURL(file);
      });
      if(!upload.isConnected) return;
      customerImage=source;
      customerImagePreview(customer);
    }catch{
      if(upload.isConnected) error.textContent='Unable to read the selected image. Please try again.';
    }finally{
      if(upload.isConnected){submit.disabled=false;upload.value='';}
    }
  });
  $('#customer-image-preview').addEventListener('click',event=>{
    if(!event.target.closest('#customer-remove-image')) return;
    customerImage='';
    customerImagePreview(customer);
  });
}

function showCustomerForm(id) {
  const customer=customers.find(item=>item.id===id);
  customerImage=customer?.image || '';
  openCustomerModal(customer?'Edit customer':'Add customer',customer?'Update profile details and account information.':'Create a new customer account for your store.',`
    <form id="customer-form" class="catalog-form customer-form">
      <div class="customer-form-section">
        <div class="customer-form-section-title"><h3>Profile information</h3></div>
        <div class="customer-upload-row"><div class="customer-upload-preview" id="customer-image-preview"></div><div><label for="customer-image-upload" class="outline-button customer-upload-button"><i class="bi bi-cloud-arrow-up"></i> Upload profile image</label><input class="visually-hidden" type="file" id="customer-image-upload" accept="image/jpeg,image/png,image/webp,image/gif"><small>JPG, PNG, WebP or GIF · up to 10 MB</small><p class="field-error" id="customer-upload-error" role="alert"></p></div></div>
        <div class="catalog-form-grid">${customerShippingInput('customer-first-name','First name *',customer?.firstName || '', 'required maxlength="70" placeholder="e.g. Olivia"')}${customerShippingInput('customer-last-name','Last name *',customer?.lastName || '', 'required maxlength="70" placeholder="e.g. Carter"')}${customerShippingInput('customer-email','Email address *',customer?.email || '', 'type="email" required maxlength="150" placeholder="email@example.com"')}${customerShippingInput('customer-phone','Contact number',customer?.phone || '', 'type="tel" maxlength="40" placeholder="+1 (202) 555-0100"')}<div class="catalog-field full-field"><label for="customer-status">Customer status</label><select class="form-select" id="customer-status">${statusOptions(customerStatuses,customer?.status || 'Active')}</select></div></div>
      </div>
      <div class="customer-form-section"><div class="customer-form-section-title"><h3>Address information</h3><p>Shipping and billing details.</p></div><div class="catalog-form-grid"><div class="catalog-field full-field"><label for="customer-shipping">Shipping address</label><textarea id="customer-shipping" class="form-control" rows="2" maxlength="250" placeholder="Street address or apartment">${escapeHTML(customer?.shipping || '')}</textarea></div>${customerShippingInput('customer-city','City',customer?.city || '', 'maxlength="100" placeholder="City"')}${customerShippingInput('customer-province','Province / state',customer?.province || '', 'maxlength="100" placeholder="Province or state"')}${customerShippingInput('customer-postal','Postal code',customer?.postalCode || '', 'maxlength="20" placeholder="Postal code"')}${customerShippingInput('customer-country','Country',customer?.country || 'United States', 'maxlength="100" placeholder="Country"')}<div class="catalog-field full-field"><label for="customer-billing">Billing address (optional)</label><textarea class="form-control" id="customer-billing" rows="2" maxlength="350" placeholder="Leave blank if the same as shipping address.">${escapeHTML(customer?.billing || '')}</textarea></div></div></div>
      <p id="customer-form-error" class="field-error" role="alert"></p>
    </form>`,`<button class="outline-button" data-bs-dismiss="modal">Cancel</button><button type="submit" class="primary-button" form="customer-form"><i class="bi bi-check2"></i> Save customer</button>`,true);
  bindCustomerUpload(customer);
  $('#customer-form').addEventListener('submit',event=>{
    event.preventDefault();
    const firstName=$('#customer-first-name').value.trim();
    const lastName=$('#customer-last-name').value.trim();
    const email=$('#customer-email').value.trim();
    const error=$('#customer-form-error');
    if(!firstName||!lastName||!email){error.textContent='First name, last name, and email address are required.';return;}
    if(customers.some(item=>item.id!==customer?.id && item.email.toLowerCase()===email.toLowerCase())){
      error.textContent='A customer with this email address already exists.';
      return;
    }
    const values={firstName,lastName,email,phone:$('#customer-phone').value.trim(),image:customerImage,status:$('#customer-status').value,shipping:$('#customer-shipping').value.trim(),city:$('#customer-city').value.trim(),province:$('#customer-province').value.trim(),postalCode:$('#customer-postal').value.trim(),country:$('#customer-country').value.trim(),billing:$('#customer-billing').value.trim()};
    if(customer) Object.assign(customer,values);
    else{
      customers.unshift({id:'CU-'+customerSequence++,registeredDays:0,...values});
      Object.assign(customerState,{query:'',status:'',date:'',specificDate:'',sort:'newest',page:1});
    }
    closeCustomerModal();
    refreshCustomers();
    notify(customer?'Customer updated.':'Customer added.');
  });
}

function showCustomerConfirmation(id,action) {
  const customer=customers.find(item=>item.id===id);
  if(!customer) return;
  const deleting=action==='delete';
  const targetStatus=customer.status==='Active'?'Inactive':'Active';
  const label=deleting?'Delete customer':targetStatus==='Active'?'Activate customer':'Deactivate customer';
  const count=customerOrders(customer).length;
  const message=deleting
    ? `Delete <strong>${escapeHTML(customerName(customer))}</strong> from your customer list? This action cannot be undone.${count?` Their ${count} historical ${count===1?'order will':'orders will'} remain in Orders Management.`:''}`
    : `${targetStatus==='Active'?'Activate':'Deactivate'} the account for <strong>${escapeHTML(customerName(customer))}</strong>? The customer’s order history will be preserved.`;
  openCustomerModal(label,customer.id,`<div class="customer-confirmation"><span class="${deleting?'delete-confirm-icon':'metric-icon'}"><i class="bi bi-${deleting?'trash3':targetStatus==='Active'?'person-check':'person-dash'}"></i></span><div><h3>${label}?</h3><p>${message}</p></div></div>`,
    `<button class="outline-button" data-customer-action="view" data-customer-id="${customer.id}">Go back</button><button class="${deleting?'danger-button':'primary-button'}" data-customer-action="${deleting?'confirm-delete':'confirm-status'}" data-customer-id="${customer.id}" data-customer-status="${targetStatus}">${label}</button>`,true);
}

function applyCustomerAction(id,action,status) {
  const customer=customers.find(item=>item.id===id);
  if(!customer) return;
  if(action==='confirm-delete'){
    customers.splice(customers.indexOf(customer),1);
    closeCustomerModal();
    notify('Customer deleted.');
  }else if(customerStatuses.includes(status)){
    customer.status=status;
    showCustomerProfile(id);
    notify(status==='Active'?'Customer activated.':'Customer deactivated.');
  }
  refreshCustomers();
}

function refreshCustomers(){
  renderMetrics();
  if(activePage==='customers') renderCustomerManagement();
}

function openCustomerOrder(customerId,orderId) {
  const element=$('#customer-modal');
  customerOrderReturn=customerId;
  element.addEventListener('hidden.bs.modal',()=>showOrderDetails(orderId),{once:true});
  closeCustomerModal();
}

function returnToCustomerProfile() {
  const id=customerOrderReturn;
  if(!id) return;
  const element=$('#order-modal');
  element.addEventListener('hidden.bs.modal',()=>showCustomerProfile(id),{once:true});
  const modal=bootstrap.Modal.getOrCreateInstance(element);
  if(orderModalReady) modal.hide();
  else element.addEventListener('shown.bs.modal',()=>modal.hide(),{once:true});
}

document.addEventListener('click',event=>{
  const page=event.target.closest('[data-customer-page]');
  if(page&&!page.disabled){
    customerState.page=Number(page.dataset.customerPage);
    renderCustomerResults();
    return;
  }
  const button=event.target.closest('[data-customer-action]');
  if(!button){
    const row=event.target.closest('.managed-customer-row');
    if(row) showCustomerProfile(row.dataset.customerId);
    return;
  }
  const id=button.dataset.customerId;
  const action=button.dataset.customerAction;
  const actions={
    add:()=>showCustomerForm(),
    view:()=>showCustomerProfile(id),
    edit:()=>showCustomerForm(id),
    delete:()=>showCustomerConfirmation(id,'delete'),
    status:()=>showCustomerConfirmation(id,'status'),
    'confirm-delete':()=>applyCustomerAction(id,action),
    'confirm-status':()=>applyCustomerAction(id,action,button.dataset.customerStatus),
    order:()=>openCustomerOrder(id,button.dataset.customerOrder),
    'return-profile':()=>returnToCustomerProfile(),
    reset:()=>{
      Object.assign(customerState,{query:'',status:'',date:'',specificDate:'',sort:'newest',page:1});
      renderCustomerManagement();
    }
  };
  actions[action]?.();
});

const customerModalElement=document.querySelector('#customer-modal');
customerModalElement.addEventListener('show.bs.modal',()=>{customerModalReady=false;});
customerModalElement.addEventListener('shown.bs.modal',()=>{customerModalReady=true;});
customerModalElement.addEventListener('hidden.bs.modal',()=>{customerModalReady=false;});
const customerOrderModal=document.querySelector('#order-modal');
customerOrderModal.addEventListener('show.bs.modal',()=>{orderModalReady=false;});
customerOrderModal.addEventListener('shown.bs.modal',()=>{orderModalReady=true;});
customerOrderModal.addEventListener('hidden.bs.modal',()=>{
  orderModalReady=false;
  customerOrderReturn=null;
});
