/*
  LIVE-MAP.JS — reusable Leaflet map module
  ------------------------------------------
  Drop this file (+ the ".live-map-pin" / ".map-popup" CSS rules that
  travel with it in style.css) into ANY project to get a free,
  no-API-key live map with colored pins and popups.

  USAGE
  -----
  const myMap = LiveMap.init('some-div-id', {
    center: [20, 60],   // [lat, lng]
    zoom: 2,
    points: [
      { id: 'paris', lat: 48.8566, lng: 2.3522, color: '#0f766e', popupHtml: '<b>Paris</b>' }
    ]
  });

  LiveMap.focus(myMap, 'paris', 6);   // pan/zoom to a point + open its popup
*/

const LiveMap = (function () {

  // Custom teardrop pin built from the ".live-map-pin span" CSS class,
  // colored per-point so every marker can have its own theme color.
  function pinIcon(color) {
    return L.divIcon({
      className: 'live-map-pin',
      html: `<span style="background:${color || '#0f766e'}"></span>`,
      iconSize: [22, 22],
      iconAnchor: [11, 22],
      popupAnchor: [0, -22]
    });
  }

  // Creates a map inside #elementId and drops a pin for every entry
  // in options.points. Returns { map, markers, el } so the caller can
  // keep a handle on it (needed for LiveMap.focus later).
  function init(elementId, options) {
    const el = document.getElementById(elementId);
    if (!el) return null;

    const opts = options || {};

    const map = L.map(elementId, {
      scrollWheelZoom: false // don't hijack page scroll
    }).setView(opts.center || [20, 0], opts.zoom || 2);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(map);

    const markers = {};
    (opts.points || []).forEach(p => {
      const marker = L.marker([p.lat, p.lng], { icon: pinIcon(p.color) }).addTo(map);
      if (p.popupHtml) marker.bindPopup(p.popupHtml);
      markers[p.id] = marker;
    });

    // Leaflet sometimes measures a container before its final size is
    // painted (e.g. inside a grid/flex layout) — nudge it once fonts
    // and layout settle so tiles fill the box correctly.
    setTimeout(() => map.invalidateSize(), 250);

    return { map, markers, el };
  }

  // Pans/zooms an existing map instance to one of its points and opens
  // that point's popup. `zoom` is optional (keeps current zoom if omitted).
  function focus(instance, id, zoom) {
    if (!instance) return;
    const marker = instance.markers[id];
    if (!marker) return;
    instance.map.setView(marker.getLatLng(), zoom || instance.map.getZoom(), { animate: true });
    marker.openPopup();
  }

  return { init, focus };
})();
