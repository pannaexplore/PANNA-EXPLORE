

function starString(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function initialsOf(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}



let allDestinations = [];
let selectedDestId = null;


async function loadData() {
  const [config, destinations, testimonials] = await Promise.all([
    fetch('data/site-config.json').then(r => r.json()),
    fetch('data/destinations.json').then(r => r.json()),
    fetch('data/testimonials.json').then(r => r.json())
  ]);
  return { config, destinations, testimonials };
}


function renderNav(config) {
  const nav = document.getElementById('main-nav');
  nav.innerHTML = config.nav.map(item => {
    if (item.hasDropdown) {
      return `
        <div class="nav-item-dropdown">
          <a href="${item.href}" class="active">${item.label} <span class="caret">▾</span></a>
          <div class="dropdown-panel" id="nav-dropdown-panel"></div>
        </div>`;
    }
    return `<a href="${item.href}">${item.label}</a>`;
  }).join('');
}

function renderHero(config) {
  document.getElementById('hero-title').innerHTML = `
    ${config.hero.titleLine1}<br/>
    <span class="line2"><span class="plain">${config.hero.titleLine2Regular}</span>${config.hero.titleLine2Accent}</span>
  `;
}

function renderWhereDropdown(destinations) {
  const targets = [document.getElementById('where-dropdown'), document.getElementById('nav-dropdown-panel')];
  const html = destinations.map(d => `<li><a href="#destinations" data-dest="${d.id}">${d.name}</a></li>`).join('');
  targets.forEach(el => { if (el) el.innerHTML = html; });
}

function renderFeatures(config) {
  const icons = { hotel: '🏨', map: '🗺️', support: '🎧' };
  document.getElementById('features-grid').innerHTML = config.features.map(f => `
    <div class="feature-card">
      <div class="card-head">${f.title}</div>
      <div class="card-body">
        <div class="feature-icon">${icons[f.icon] || '⭐'}</div>
        <p>${f.text}</p>
        ${f.rating ? `<div class="rating"><span class="stars">${starString(f.rating)}</span> ${f.rating}</div>` : ''}
      </div>
    </div>
  `).join('');
}

function renderDestinations(destinations) {
  document.getElementById('destinations-grid').innerHTML = destinations.map(d => `
    <div class="destination-card" data-dest="${d.id}">
      <div class="destination-photo" style="background-image: linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%), url('${d.image}')">
        <span class="rating-badge">${d.rating}</span>
        ${d.name}
      </div>
      <div class="destination-info">
        <div class="price">${d.priceLabel}</div>
        <button class="btn btn-primary" data-action="view-details" data-dest="${d.id}">View Details</button>
      </div>
    </div>
  `).join('');
}

function renderFeedList(destinations) {
  document.getElementById('feed-list').innerHTML = destinations.map(d => `
    <div class="feed-item" data-dest="${d.id}">
      <div class="feed-title">${d.name} — ${d.category}</div>
      <div class="feed-coords">${d.lat.toFixed(4)}° N, ${d.lng.toFixed(4)}° E</div>
      <div class="rating"><span class="stars">${starString(d.rating)}</span> ${d.rating}</div>
    </div>
  `).join('');
}

function renderSocialPhotos(destinations) {
  document.getElementById('social-photos').innerHTML = destinations.slice(0, 5).map(d => `
    <img class="thumb" src="${d.image}" alt="${d.name}" title="${d.name}" data-dest="${d.id}" />
  `).join('');
}

function renderTestimonials(testimonials) {
  document.getElementById('testimonials-grid').innerHTML = testimonials.map(t => `
    <div class="testimonial-card">
      <div class="testimonial-head">
        <div class="avatar">${t.initials}</div>
        <div>
          <div class="testimonial-name">${t.name}</div>
          <div class="rating"><span class="stars">${starString(t.rating)}</span></div>
        </div>
      </div>
      <blockquote>"${t.quote}"</blockquote>
      <div class="testimonial-time">${t.timeAgo}</div>
    </div>
  `).join('');
}

function renderFooter(config) {
  document.getElementById('footer-columns').innerHTML = config.footer.columns.map(col => `
    <div class="footer-col">
      <h4>${col.heading}</h4>
      <ul>${col.links.map(l => `<li><a href="${l.href}">${l.label}</a></li>`).join('')}</ul>
    </div>
  `).join('') + document.getElementById('footer-columns').innerHTML; // keep newsletter col already in HTML

  document.getElementById('hq-label').textContent = config.footer.headquarters.label;
  document.getElementById('hq-note').textContent = config.footer.headquarters.note;
  document.getElementById('footer-bottom').textContent = config.footer.copyright;
}


function openModal(innerHtml) {
  document.getElementById('modal-body').innerHTML = innerHtml;
  document.getElementById('modal-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function openDestinationModal(destId) {
  const d = allDestinations.find(x => x.id === destId);
  if (!d) return;
  openModal(`
    <div class="modal-photo" style="background-image:url('${d.image}')"></div>
    <div class="modal-content">
      <h3>${d.name}</h3>
      <div class="rating"><span class="stars">${starString(d.rating)}</span> ${d.rating}</div>
      <p class="modal-desc">${d.description || ''}</p>
      ${d.highlights ? `<ul class="modal-highlights">${d.highlights.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
      <div class="modal-meta">
        <span>${d.duration || ''}</span>
        <span class="modal-price">${d.priceLabel}</span>
      </div>
      <button class="btn btn-primary modal-book-btn" data-dest="${d.id}">Book This Trip</button>
    </div>
  `);
}

function openBookingModal(destId) {
  const d = allDestinations.find(x => x.id === destId);
  const guestsField = document.getElementById('guests-count');
  const dateField = document.querySelector('.search-field input[type="date"]');
  const options = allDestinations.map(x => `<option value="${x.id}" ${d && x.id === d.id ? 'selected' : ''}>${x.name}</option>`).join('');

  openModal(`
    <h3>Book Your Trip</h3>
    <form class="booking-form" id="booking-form">
      <label>Destination
        <select name="destination" required>
          <option value="" disabled ${!d ? 'selected' : ''}>Choose a destination</option>
          ${options}
        </select>
      </label>
      <label>Full Name
        <input type="text" name="name" required placeholder="Jane Doe" />
      </label>
      <label>Email
        <input type="email" name="email" required placeholder="jane@example.com" />
      </label>
      <div class="form-row">
        <label>Travel Date
          <input type="date" name="date" required value="${dateField && dateField.value ? dateField.value : ''}" />
        </label>
        <label>Guests
          <input type="number" name="guests" min="1" required value="${guestsField ? guestsField.textContent : 2}" />
        </label>
      </div>
      <button type="submit" class="btn btn-primary">Confirm Booking</button>
    </form>
  `);

  document.getElementById('booking-form').addEventListener('submit', handleBookingSubmit);
}

function handleBookingSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form).entries());
  const dest = allDestinations.find(x => x.id === data.destination);
  const confirmationCode = 'GE-' + Math.random().toString(36).slice(2, 8).toUpperCase();

  openModal(`
    <div class="modal-confirm">
      <div class="confirm-icon">✔</div>
      <h3>Booking Confirmed</h3>
      <p>Thanks, ${data.name}! Your trip to <strong>${dest ? dest.name : 'your destination'}</strong> is booked for ${data.guests} guest(s) on ${data.date}.</p>
      <p class="confirm-code">Confirmation: ${confirmationCode}</p>
      <p class="confirm-note">A confirmation email will be sent to ${data.email}.</p>
      <button class="btn btn-primary" id="modal-done-btn">Done</button>
    </div>
  `);
  document.getElementById('modal-done-btn').addEventListener('click', closeModal);
}

function wireModal() {
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  document.getElementById('book-now-btn').addEventListener('click', () => openBookingModal(null));

  document.getElementById('find-adventure-btn').addEventListener('click', () => {
    if (selectedDestId) {
      openDestinationModal(selectedDestId);
    } else {
      document.getElementById('destinations').scrollIntoView({ behavior: 'smooth' });
    }
  });

  document.getElementById('destinations-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.destination-card');
    if (card) openDestinationModal(card.dataset.dest);
  });

  document.getElementById('social-photos').addEventListener('click', (e) => {
    const img = e.target.closest('img[data-dest]');
    if (img) openDestinationModal(img.dataset.dest);
  });

  document.getElementById('modal-body').addEventListener('click', (e) => {
    const bookBtn = e.target.closest('.modal-book-btn');
    if (bookBtn) openBookingModal(bookBtn.dataset.dest);
  });
}


function wireDropdowns() {
  const whereField = document.getElementById('where-field');
  whereField.addEventListener('click', (e) => {
    whereField.classList.toggle('open');
    e.stopPropagation();
  });

  const guestsField = document.getElementById('guests-field');
  guestsField.addEventListener('click', (e) => {
    guestsField.classList.toggle('open');
    e.stopPropagation();
  });

  document.addEventListener('click', () => {
    whereField.classList.remove('open');
    guestsField.classList.remove('open');
  });

  document.getElementById('where-dropdown').addEventListener('click', (e) => {
    const link = e.target.closest('a[data-dest]');
    if (!link) return;
    document.getElementById('where-value').textContent = link.textContent;
    selectedDestId = link.dataset.dest;
  });

  let guests = 2;
  document.querySelectorAll('.stepper button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const step = parseInt(btn.dataset.step, 10);
      guests = Math.max(1, guests + step);
      document.getElementById('guests-count').textContent = guests;
      document.getElementById('guests-value').textContent = `${guests} Guest${guests > 1 ? 's' : ''}`;
    });
  });
}

function wireNewsletterForm() {
  document.getElementById('newsletter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thanks for subscribing! (Hook this up to your email service.)');
    e.target.reset();
  });
}

function popupHtmlFor(d) {
  return `
    <div class="map-popup">
      <div class="popup-title">${d.name}</div>
      <div class="popup-price">${d.priceLabel}</div>
      <button class="btn btn-primary" onclick="window.openDestinationModal('${d.id}')">View Details</button>
    </div>`;
}

function wireMaps(destinations) {
  const points = destinations.map(d => ({
    id: d.id,
    lat: d.lat,
    lng: d.lng,
    color: d.colorTo,
    popupHtml: popupHtmlFor(d)
  }));

  const mainMap = LiveMap.init('main-map', {
    center: [20, 60],
    zoom: 2,
    points
  });

  document.getElementById('feed-list').addEventListener('click', (e) => {
    const item = e.target.closest('.feed-item');
    if (!item) return;
    document.querySelectorAll('.feed-item.active').forEach(el => el.classList.remove('active'));
    item.classList.add('active');
    LiveMap.focus(mainMap, item.dataset.dest, 6);
  });
}

function wireHqMap(config) {
  const hq = config.footer.headquarters;
  LiveMap.init('hq-map', {
    center: [hq.lat, hq.lng],
    zoom: 10,
    points: [{ id: 'hq', lat: hq.lat, lng: hq.lng, popupHtml: `<b>${hq.label}</b>` }]
  });
}

async function init() {
  const { config, destinations, testimonials } = await loadData();
  allDestinations = destinations;

  renderNav(config);
  renderHero(config);
  renderWhereDropdown(destinations);
  renderFeatures(config);
  renderDestinations(destinations);
  renderFeedList(destinations);
  renderSocialPhotos(destinations);
  renderTestimonials(testimonials);
  renderFooter(config);

  wireDropdowns();
  wireNewsletterForm();
  wireModal();
  wireMaps(destinations);
  wireHqMap(config);
  window.openDestinationModal = openDestinationModal;
}

document.addEventListener('DOMContentLoaded', init);
