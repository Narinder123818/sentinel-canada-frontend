/* =========================================================
   MAP  (Phase 4)  —  Leaflet with a dark basemap
   ========================================================= */

const map = L.map('map', { zoomControl: true }).setView([58, -96], 3);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  attribution: '© OpenStreetMap © CARTO',
  maxZoom: 12
}).addTo(map);

let markers = {};   // id -> Leaflet marker

// Draw one coloured marker per alert. onClick(id) is called when a marker is clicked.
function drawMarkers(alerts, onClick) {
  Object.values(markers).forEach(m => m.remove());
  markers = {};

  alerts.forEach(a => {
    const colour = { fire:'#ff7a3d', flood:'#4dabf7', storm:'#a58bff', heat:'#fcc419' }[a.type];
    markers[a.id] = L.circleMarker([a.lat, a.lon], {
      radius: 5 + a.sev * 2,
      color: '#0b1424', weight: 2,
      fillColor: colour, fillOpacity: 0.95
    })
      .bindTooltip(a.place)
      .on('click', () => onClick(a.id))
      .addTo(map);
  });
  // TODO (later): replace circleMarker with L.divIcon + CSS pulse animation
}

// Fly the map to one alert
function focusAlert(a) {
  map.flyTo([a.lat, a.lon], 7, { duration: 0.8 });
}

// TODO (Phase 6): focusRegion(bounds) using map.flyToBounds()
