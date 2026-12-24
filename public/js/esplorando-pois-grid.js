/**
 * Esplorando POI Mosaic Grid (1 grande + 4 piccole + Mostra altri + Filtri tag)
 * Riusato su Indice Città e Dettaglio POI
 */
document.addEventListener('DOMContentLoaded', function () {
  const grid = document.getElementById('city-pois-grid');
  if (!grid) return;

  const INITIAL_POI_LIMIT = Number(grid.dataset.initialLimit) || 5;
  let isExpanded = false;
  const activeTags = new Set();

  const poiCards = Array.from(grid.querySelectorAll('.poi-grid-card'));
  const filterChips = Array.from(document.querySelectorAll('#poi-tag-filters .app-filter-chip'));
  const allChip = filterChips.find(function (c) {
    return c.dataset.tag === 'all';
  });
  const emptyState = document.getElementById('pois-empty-state');
  const loadMoreWrap = document.getElementById('pois-load-more-wrap');
  const loadMoreBtn = document.getElementById('btn-load-more-city-pois');

  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      const tag = chip.dataset.tag;
      if (tag === 'all') {
        activeTags.clear();
        filterChips.forEach(function (c) {
          c.classList.remove('is-selected');
        });
        chip.classList.add('is-selected');
      } else {
        if (activeTags.has(tag)) {
          activeTags.delete(tag);
          chip.classList.remove('is-selected');
        } else {
          activeTags.add(tag);
          chip.classList.add('is-selected');
        }
        if (allChip) {
          allChip.classList.toggle('is-selected', activeTags.size === 0);
        }
      }
      isExpanded = false;
      renderPois();
    });
  });

  loadMoreBtn?.addEventListener('click', function () {
    isExpanded = true;
    renderPois();
  });

  function renderPois() {
    const matched = poiCards.filter(function (card) {
      if (activeTags.size === 0) return true;
      const cardTags = (card.dataset.tags || '').split(',').filter(Boolean);
      return Array.from(activeTags).some(function (t) {
        return cardTags.includes(t);
      });
    });

    poiCards.forEach(function (card) {
      card.style.display = 'none';
      card.classList.remove('is-featured-hero');
    });

    const visibleList = isExpanded ? matched : matched.slice(0, INITIAL_POI_LIMIT);
    visibleList.forEach(function (card, idx) {
      card.style.display = 'flex';
      if (idx === 0) {
        card.classList.add('is-featured-hero');
      }
    });

    if (emptyState) {
      emptyState.style.display = matched.length === 0 ? 'block' : 'none';
    }
    if (loadMoreWrap) {
      loadMoreWrap.style.display = !isExpanded && matched.length > INITIAL_POI_LIMIT ? 'flex' : 'none';
    }
  }

  // Frecce barra tag orizzontale
  const tagsTrack = document.getElementById('poi-tag-filters');
  const tagsPrevBtn = document.getElementById('poi-tags-prev');
  const tagsNextBtn = document.getElementById('poi-tags-next');

  function updateFilterArrows() {
    if (!tagsTrack || !tagsPrevBtn || !tagsNextBtn) return;
    const maxScroll = tagsTrack.scrollWidth - tagsTrack.clientWidth;
    if (maxScroll <= 2) {
      tagsPrevBtn.style.display = 'none';
      tagsNextBtn.style.display = 'none';
      return;
    }
    tagsPrevBtn.style.display = 'inline-flex';
    tagsNextBtn.style.display = 'inline-flex';
    tagsPrevBtn.disabled = tagsTrack.scrollLeft <= 2;
    tagsNextBtn.disabled = tagsTrack.scrollLeft >= maxScroll - 2;
  }

  tagsPrevBtn?.addEventListener('click', function () {
    tagsTrack?.scrollBy({ left: -240, behavior: 'smooth' });
  });
  tagsNextBtn?.addEventListener('click', function () {
    tagsTrack?.scrollBy({ left: 240, behavior: 'smooth' });
  });
  tagsTrack?.addEventListener('scroll', updateFilterArrows, { passive: true });
  window.addEventListener('resize', updateFilterArrows);
  requestAnimationFrame(updateFilterArrows);
  window.addEventListener('load', updateFilterArrows);

  renderPois();
});