
(function () {
  function initSectionReveal() {
    var sections = document.querySelectorAll('section');
    if (!sections.length) return;

    sections.forEach(function (section, index) {
      section.classList.add('slide-reveal');
      if (index % 3 === 1) section.classList.add('slide-left');
      if (index % 3 === 2) section.classList.add('slide-right');
    });

    // First section is visible immediately so the page never looks blank.
    if (sections[0]) sections[0].classList.add('is-visible');

    if (!('IntersectionObserver' in window)) {
      sections.forEach(function (section) { section.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    sections.forEach(function (section, index) {
      if (index !== 0) observer.observe(section);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSectionReveal);
  } else {
    initSectionReveal();
  }
})();
