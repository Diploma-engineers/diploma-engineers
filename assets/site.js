/* Diploma Engineers — shared website UI */
(() => {
  'use strict';
  function initUI() {
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link-custom').forEach(link => {
      const active = link.getAttribute('href') === page;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const navbar = document.querySelector('.navbar-glass');
    if (navbar) {
      const update = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
      window.addEventListener('scroll', update, {passive:true});
      update();
    }
    const items = document.querySelectorAll('.reveal-on-scroll');
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, {threshold:0.08});
      items.forEach(item => observer.observe(item));
    } else items.forEach(item => item.classList.add('is-visible'));
  }
  async function loadPart(id, file) {
    const target = document.getElementById(id);
    if (!target) return;
    try {
      const response = await fetch(file);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      target.innerHTML = await response.text();
    } catch (error) { console.error('Unable to load ' + file, error); }
  }
  async function start() {
    await Promise.all([loadPart('site-header','header.html'), loadPart('site-footer','footer.html')]);
    initUI();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
