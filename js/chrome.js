

(function () {

  function renderNav(config, currentHref) {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    nav.innerHTML = config.nav.map(item => {
      const isActive = item.href === currentHref;
      if (item.hasDropdown) {
        return `<a href="index.html${item.href}" class="${isActive ? 'active' : ''}">${item.label}</a>`;
      }
      const href = item.href.startsWith('#') ? `index.html${item.href}` : item.href;
      return `<a href="${href}" class="${isActive ? 'active' : ''}">${item.label}</a>`;
    }).join('');
  }

  function renderFooter(config) {
    const columnsEl = document.getElementById('footer-columns');
    if (columnsEl) {
      columnsEl.innerHTML = config.footer.columns.map(col => `
        <div class="footer-col">
          <h4>${col.heading}</h4>
          <ul>${col.links.map(l => {
            const href = l.href.startsWith('#') ? `index.html${l.href}` : l.href;
            return `<li><a href="${href}">${l.label}</a></li>`;
          }).join('')}</ul>
        </div>
      `).join('');
    }

    const bottom = document.getElementById('footer-bottom');
    if (bottom) bottom.textContent = config.footer.copyright;

    const hqLabel = document.getElementById('hq-label');
    const hqNote = document.getElementById('hq-note');
    if (hqLabel) hqLabel.textContent = config.footer.headquarters.label;
    if (hqNote) hqNote.textContent = config.footer.headquarters.note;

    if (document.getElementById('hq-map') && window.LiveMap) {
      const hq = config.footer.headquarters;
      LiveMap.init('hq-map', {
        center: [hq.lat, hq.lng],
        zoom: 10,
        points: [{ id: 'hq', lat: hq.lat, lng: hq.lng, popupHtml: `<b>${hq.label}</b>` }]
      });
    }
  }

  function wireNewsletterForm() {
    const form = document.getElementById('newsletter-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thanks for subscribing! (Hook this up to your email service.)');
      form.reset();
    });
  }

  async function initChrome() {
    const currentHref = document.body.dataset.navHref || '';
    try {
      const config = await fetch('data/site-config.json').then(r => r.json());
      renderNav(config, currentHref);
      renderFooter(config);
    } catch (err) {
      console.error('Could not load site-config.json', err);
    }
    wireNewsletterForm();
  }

  document.addEventListener('DOMContentLoaded', initChrome);
})();
