(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visibleSelector = [
    '.metric-card', '.panel', '.catalog-panel', '.catalog-card',
    '.category-management-card', '.order-insight-panel', '.customer-insight-panel', '.customer-activity',
    '.merch-insight-list button', 'tbody tr', '.store-section', '.category-tile',
    '.product-card', '.collection-card', '.feature-strip', '.promo-banner',
    '.newsletter', '.detail-layout', '.cart-layout', '.checkout-layout',
    '.account-layout', '.auth-wrap', '.empty-shop'
  ].join(',');
  let observer;
  let typingTimer;
  let valueFrame;

  function typeTitle(root) {
    clearTimeout(typingTimer);
    const heading = root.querySelector('.page-heading h1, .hero h1, .detail-info h1, .auth-wrap h1, .empty-shop h2');
    if (!heading || reduceMotion.matches) return;
    const full = heading.innerText.trim();
    if (!full) return;
    const height = heading.getBoundingClientRect().height;
    heading.style.minHeight = height + 'px';
    heading.setAttribute('aria-label', full.replace(/\s+/g, ' '));
    const span = document.createElement('span');
    span.className = 'motion-typing';
    span.setAttribute('aria-hidden', 'true');
    heading.replaceChildren(span);
    const started = performance.now();
    const duration = Math.min(950, Math.max(450, full.length * 28));
    const tick = () => {
      if (!heading.isConnected) return;
      const index = Math.min(full.length, Math.max(1, Math.ceil((performance.now() - started) / duration * full.length)));
      span.textContent = full.slice(0, index);
      if (index < full.length) typingTimer = setTimeout(tick, 24);
      else typingTimer = setTimeout(() => span.classList.add('motion-typed'), 320);
    };
    tick();
  }

  function reveal(root, options = {}) {
    if (!root) return;
    observer?.disconnect();
    if (options.title !== false) typeTitle(root);
    if (reduceMotion.matches) return;
    const nodes = [...root.querySelectorAll(visibleSelector)].filter(node => !node.closest('[hidden]') && !node.matches('.performance-panel, .order-insight-panel'));
    const currentObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('motion-visible');
        currentObserver.unobserve(entry.target);
      });
    }, {threshold:0.06, rootMargin:'0px 0px 36px 0px'});
    observer = currentObserver;
    nodes.forEach((node, index) => {
      node.classList.remove('motion-visible');
      node.classList.add('motion-pending');
      node.style.setProperty('--motion-delay', Math.min(index % 5 * 45, 180) + 'ms');
    });
    void root.offsetWidth;
    nodes.forEach(node => {
      observer.observe(node);
    });
  }

  function chart(chartElement, valueElement, value) {
    if (reduceMotion.matches) return;
    const line = chartElement?.querySelector('svg path[stroke="#b69d75"]');
    if (line) {
      const length = line.getTotalLength();
      line.style.strokeDasharray = length;
      line.style.strokeDashoffset = length;
      const drawing = line.animate([{strokeDashoffset:length}, {strokeDashoffset:0}], {duration:1100, easing:'cubic-bezier(.22,1,.36,1)', fill:'forwards'});
      drawing.onfinish = () => { line.style.strokeDasharray = ''; line.style.strokeDashoffset = ''; };
    }
    chartElement?.querySelectorAll('.chart-point').forEach((dot, index) => {
      dot.animate([{opacity:0, transform:'scale(.2)'}, {opacity:1, transform:'scale(1)'}], {duration:350, delay:550 + index * 45, fill:'both'});
    });
    if (!valueElement) return;
    cancelAnimationFrame(valueFrame);
    const formatter = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
    const start = performance.now();
    valueElement.setAttribute('aria-label', formatter.format(value));
    const update = now => {
      const progress = Math.min(1, (now - start) / 850);
      const eased = 1 - Math.pow(1 - progress, 3);
      valueElement.textContent = formatter.format(value * eased);
      if (progress < 1) valueFrame = requestAnimationFrame(update);
      else valueElement.textContent = formatter.format(value);
    };
    valueFrame = requestAnimationFrame(update);
  }

  window.pageMotion = {reveal, chart};
})();
