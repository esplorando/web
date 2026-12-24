/**
 * Esplorando Mapbox GL Controller
 * Riusato su Indice Città, Dettaglio POI e Dettaglio Itinerario
 */
window.initEsplorandoMap = function (config) {
  const {
    containerId,
    token,
    markers = [],
    lang = 'it',
    center,
    zoom = 13.5,
    fitAllMarkers = false,
    drawWalkingRoute = false,
    showStepPrefix = false,
  } = config;

  const container = document.getElementById(containerId);
  if (!container || !window.mapboxgl || !token || markers.length === 0) return;

  mapboxgl.accessToken = token;

  const initialCenter = center || [markers[0].lng, markers[0].lat];

  const map = new mapboxgl.Map({
    container: containerId,
    style: 'mapbox://styles/fmanc73/cmcsvm03o051s01r1fvwfdwqy',
    center: initialCenter,
    zoom: zoom,
    language: lang,
    scrollZoom: false,
  });

  map.addControl(new mapboxgl.NavigationControl());

  let selectedPinEl = null;
  let selectedPinBase = null;
  let activePopup = null;

  function selectPinElement(el, iconBase) {
    if (selectedPinEl && selectedPinBase) {
      selectedPinEl.classList.remove('selected');
      selectedPinEl.style.backgroundImage = `url('/images/markers/${selectedPinBase}_off.png')`;
    }
    el.classList.add('selected');
    el.style.backgroundImage = `url('/images/markers/${iconBase}_on.png')`;
    selectedPinEl = el;
    selectedPinBase = iconBase;
  }

  async function fetchWalkingRoute(stops) {
    if (stops.length < 2) return null;
    const coordsString = stops.map((s) => `${s.lng},${s.lat}`).join(';');
    const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${coordsString}?geometries=geojson&overview=full&access_token=${token}`;

    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      if (data.routes && data.routes.length > 0) {
        return data.routes[0].geometry.coordinates;
      }
    } catch (err) {
      console.warn('Directions API fallback:', err);
    }
    return stops.map((s) => [s.lng, s.lat]);
  }

  function animateRouteLine(coordinates) {
    if (!coordinates || coordinates.length < 2) return;

    const sourceData = {
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [coordinates[0]],
      },
    };

    map.addSource('itinerary-route', {
      type: 'geojson',
      data: sourceData,
    });

    map.addLayer({
      id: 'itinerary-route-line',
      type: 'line',
      source: 'itinerary-route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#2ED3B7',
        'line-width': 5,
        'line-opacity': 0.88,
      },
    });

    const totalPoints = coordinates.length;
    const step = Math.max(1, Math.ceil(totalPoints / 110));
    let currentIndex = 1;

    function drawNextFrame() {
      currentIndex = Math.min(totalPoints, currentIndex + step);
      sourceData.geometry.coordinates = coordinates.slice(0, currentIndex);
      const src = map.getSource('itinerary-route');
      if (src) src.setData(sourceData);

      if (currentIndex < totalPoints) {
        requestAnimationFrame(drawNextFrame);
      }
    }

    setTimeout(function () {
      requestAnimationFrame(drawNextFrame);
    }, 750);
  }

  map.on('load', async function () {
    const bounds = new mapboxgl.LngLatBounds();

    markers.forEach(function (item, i) {
      bounds.extend([item.lng, item.lat]);

      const el = document.createElement('div');
      el.className = `esplorando-pin ${item.isCurrent ? 'selected' : ''}`;
      el.style.backgroundImage = `url('/images/markers/${item.iconBase}_${item.isCurrent ? 'on' : 'off'}.png')`;
      el.style.animationDelay = `${100 + ((i % 12) * 50)}ms`;

      const displayTitle =
        showStepPrefix && item.stepNumber ? `→ ${item.stepNumber} · ${item.name}` : item.name;
      el.title = displayTitle;

      if (item.isCurrent) {
        selectedPinEl = el;
        selectedPinBase = item.iconBase;
      }

      const badgesHtml = (item.badges || [])
        .map((b) => `<span class="badge ${b.badgeClass}">${b.label}</span>`)
        .join('');

      const imgSrc = item.thumb || item.image || '';
      const popupHtml = `
        <a href="${item.url}" class="popup-card-link">
          <div style="width:100%;height:110px;border-radius:10px;overflow:hidden;margin-bottom:8px;background:#F2F4F7;">
            <img src="${imgSrc}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;display:block;" />
          </div>
          <strong class="popup-title" style="font-family:var(--font-display);font-size:1.2rem;display:block;margin:0 0 4px;color:#181D27;line-height:1.25;">
            ${displayTitle}
          </strong>
          <p class="popup-intro-clamp" style="margin-bottom:10px;">${item.intro || ''}</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${badgesHtml}
          </div>
        </a>
      `;

      el.addEventListener('click', function (e) {
        e.stopPropagation();

        if (activePopup) {
          activePopup.remove();
          activePopup = null;
        }

        selectPinElement(el, item.iconBase);

        const popup = new mapboxgl.Popup({
          anchor: 'right',
          offset: [-22, -18],
          maxWidth: '260px',
          closeOnClick: true,
          focusAfterOpen: false,
        })
          .setLngLat([item.lng, item.lat])
          .setHTML(popupHtml)
          .addTo(map);

        popup.on('close', function () {
          if (!item.isCurrent && selectedPinEl === el) {
            el.classList.remove('selected');
            el.style.backgroundImage = `url('/images/markers/${item.iconBase}_off.png')`;
            selectedPinEl = null;
            selectedPinBase = null;
          }
          if (activePopup === popup) activePopup = null;
        });

        activePopup = popup;

        map.easeTo({
          center: [item.lng, item.lat],
          zoom: Math.max(map.getZoom(), 15.0),
          offset: [130, 0],
          duration: 500,
        });
      });

      new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([item.lng, item.lat])
        .addTo(map);
    });

    if (drawWalkingRoute && markers.length >= 2) {
      const roadCoords = await fetchWalkingRoute(markers);
      if (roadCoords && roadCoords.length > 0) {
        roadCoords.forEach((c) => bounds.extend(c));
      }
      map.fitBounds(bounds, { padding: 56, maxZoom: 15.2, duration: 900 });
      if (roadCoords && roadCoords.length >= 2) {
        animateRouteLine(roadCoords);
      }
    } else if (fitAllMarkers && markers.length > 1) {
      map.fitBounds(bounds, { padding: 48, maxZoom: 14.5, duration: 0 });
    }
  });
};