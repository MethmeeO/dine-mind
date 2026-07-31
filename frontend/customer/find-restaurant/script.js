const LOCATIONS = [
  { name: "Dine Mind — Kollupitiya", address: "12 Galle Rd, Colombo 03", lat: 6.9147, lng: 79.8410 },
  { name: "Dine Mind — Cinnamon Gardens", address: "45 Independence Ave, Colombo 07", lat: 6.9101, lng: 79.8674 },
  { name: "Dine Mind — Mount Lavinia", address: "8 Hotel Rd, Mount Lavinia", lat: 6.8385, lng: 79.8653 },
  { name: "Dine Mind — Nugegoda", address: "22 High Level Rd, Nugegoda", lat: 6.8721, lng: 79.8890 },
];
 
const DEFAULT_CENTER = [6.9271, 79.8612]; // Colombo
let map, markers = [];
let userPosition = null;
 
function initMap() {
  map = L.map("map").setView(DEFAULT_CENTER, 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  }).addTo(map);
 
  LOCATIONS.forEach((loc) => {
    const marker = L.marker([loc.lat, loc.lng])
      .addTo(map)
      .bindPopup(`<b>${loc.name}</b><br>${loc.address}`);
    markers.push({ loc, marker });
  });
}
 
// Haversine formula — straight-line distance between two lat/lng points, in km
function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
 
function renderList(filterText) {
  const listEl = document.getElementById("locationList");
  let locations = [...LOCATIONS];
 
  if (filterText) {
    const q = filterText.toLowerCase();
    locations = locations.filter(
      (l) => l.name.toLowerCase().includes(q) || l.address.toLowerCase().includes(q)
    );
  }
 
  if (userPosition) {
    locations = locations
      .map((l) => ({ ...l, distance: distanceKm(userPosition.lat, userPosition.lng, l.lat, l.lng) }))
      .sort((a, b) => a.distance - b.distance);
  }
 
  if (locations.length === 0) {
    listEl.innerHTML = `<p class="empty-state">No locations match that search — try a different suburb.</p>`;
    return;
  }
 
  listEl.innerHTML = locations
    .map((l) => {
      const metaText = l.distance != null
        ? `${l.distance.toFixed(1)} km away · ~${Math.round(l.distance * 2.5)} min drive`
        : "Tap Directions for distance";
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;
      return `
      <div class="location-card">
        <div class="location-info">
          <h3>${l.name}</h3>
          <p>${l.address}</p>
          <span class="location-meta">${metaText}</span>
        </div>
        <div class="location-actions">
          <a href="${mapsUrl}" target="_blank" rel="noopener" class="btn-directions">Directions</a>
          <a href="../menu/index.html" class="btn-view-menu">View Menu</a>
        </div>
      </div>`;
    })
    .join("");
}
 
document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  renderList(document.getElementById("searchInput").value.trim());
});
 
document.getElementById("useLocationBtn").addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Your browser doesn't support location access.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userPosition = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      map.setView([userPosition.lat, userPosition.lng], 13);
      L.marker([userPosition.lat, userPosition.lng], {
        icon: L.divIcon({ className: "", html: "📍", iconSize: [24, 24] }),
      })
        .addTo(map)
        .bindPopup("You are here")
        .openPopup();
      renderList(document.getElementById("searchInput").value.trim());
    },
    () => alert("Couldn't get your location — check your browser's location permission for this page.")
  );
});
 
// ---------- Mobile nav toggle (same pattern as every other page) ----------
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}
 
initMap();
renderList();
 