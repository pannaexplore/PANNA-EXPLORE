/*
  SITE-ENHANCE.JS — small, additive engagement touches
  ------------------------------------------------------
  Purely cosmetic and self-contained: it only *adds* CSS classes based
  on scroll position, it never reads or rewrites anything the other
  scripts render. Safe to include on any page.
*/

(function () {

  // ---------- Sticky header gains a shadow once the page scrolls ----------
  function wireHeaderShadow() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---------- Sections fade/slide into view as they enter the viewport ----------
  function wireScrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    targets.forEach(el => observer.observe(el));
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireHeaderShadow();
    wireScrollReveal();
  });
})();
