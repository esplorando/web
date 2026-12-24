/**
 * Esplorando UI Helpers
 * - Caroselli orizzontali ([data-carousel-prev], [data-carousel-next])
 * - Pulsanti "Mostra altri" ([data-load-more])
 * - Scroll fluido ([data-smooth-scroll])
 * - Dropdown filtri a pillola ([data-pill-dropdown])
 */
document.addEventListener('DOMContentLoaded', function () {
  // 1. Scroll fluido su ancore
  document.querySelectorAll('[data-smooth-scroll]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const targetSelector = link.getAttribute('href') || link.dataset.smoothScroll;
      if (!targetSelector || !targetSelector.startsWith('#')) return;
      const target = document.querySelector(targetSelector);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 2. Caroselli orizzontali generici
  document.querySelectorAll('[data-carousel-prev]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const track = document.getElementById(btn.dataset.carouselPrev || '');
      if (!track) return;
      const step = Number(btn.dataset.carouselStep) || track.clientWidth * 0.85 || 360;
      track.scrollBy({ left: -step, behavior: 'smooth' });
    });
  });

  // 2b. Dragging con il mouse sui caroselli orizzontali (desktop)
  const dragSelectors = [
    '.ng-home-it-carousel',
    '.ng-it-fullwidth-track',
    '.ng-poi-gallery-track',
    '.poi-tag-filters',
    '.carousel-track',
    '.ng-carousel-track',
    '[data-carousel-track]',
  ].join(', ');

  document.querySelectorAll(dragSelectors).forEach(function (track) {
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let hasDragged = false;

    track.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return; // solo tasto sinistro
      isDown = true;
      hasDragged = false;
      startX = e.pageX - track.offsetLeft;
      scrollStart = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    window.addEventListener('mouseup', function () {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
    });

    track.addEventListener('mouseleave', function () {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
    });

    track.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      const x = e.pageX - track.offsetLeft;
      const walk = x - startX;
      if (Math.abs(walk) > 5) hasDragged = true;
      if (hasDragged) {
        e.preventDefault();
        track.scrollLeft = scrollStart - walk * 1.2;
      }
    });

    // Evita di aprire un link/card quando l'utente ha appena trascinato
    track.addEventListener(
      'click',
      function (e) {
        if (hasDragged) {
          e.preventDefault();
          e.stopPropagation();
          hasDragged = false;
        }
      },
      true
    );
  });

  // 2c. Touch & Drag per l'Hero Carosello della Home (crossfade)
  const heroTrack = document.getElementById('home-hero-track');
  const heroPrev = document.getElementById('home-hero-prev');
  const heroNext = document.getElementById('home-hero-next');

  if (heroTrack && heroPrev && heroNext) {
    let startX = 0;
    let isDragging = false;
    let didSwipe = false;

    function handleStart(x) {
      startX = x;
      isDragging = true;
      didSwipe = false;
    }

    function handleEnd(x) {
      if (!isDragging) return;
      isDragging = false;
      const diff = startX - x;

      if (Math.abs(diff) > 45) {
        didSwipe = true;
        if (diff > 0) heroNext.click();
        else heroPrev.click();
      }
    }

    // Touch (mobile / tablet)
    heroTrack.addEventListener('touchstart', (e) => {
      handleStart(e.changedTouches[0].clientX);
    }, { passive: true });

    heroTrack.addEventListener('touchend', (e) => {
      handleEnd(e.changedTouches[0].clientX);
    }, { passive: true });

    // Mouse drag (desktop)
    heroTrack.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('a, button')) return;
      handleStart(e.clientX);
    });

    window.addEventListener('mouseup', (e) => {
      if (!isDragging) return;
      handleEnd(e.clientX);
    });

    // Evita di aprire il link della slide se l'utente ha appena trascinato
    heroTrack.addEventListener('click', (e) => {
      if (didSwipe) {
        e.preventDefault();
        e.stopPropagation();
        didSwipe = false;
      }
    }, true);
  }

  document.querySelectorAll('[data-carousel-next]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const track = document.getElementById(btn.dataset.carouselNext || '');
      if (!track) return;
      const step = Number(btn.dataset.carouselStep) || track.clientWidth * 0.85 || 360;
      track.scrollBy({ left: step, behavior: 'smooth' });
    });
  });

  // 3. Pulsanti "Mostra altri" generici
  document.querySelectorAll('[data-load-more-target]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const selector = btn.dataset.loadMoreTarget;
      const batchSize = Number(btn.dataset.loadMoreBatch) || Infinity;
      const wrapId = btn.dataset.loadMoreWrap;
      if (!selector) return;

      const hiddenItems = Array.from(document.querySelectorAll(selector));
      hiddenItems.slice(0, batchSize).forEach(function (el) {
        el.classList.remove('is-hidden-city', 'is-hidden-poi', 'is-extra-poi');
        el.style.display = '';
      });

      if (hiddenItems.length <= batchSize) {
        const wrap = wrapId ? document.getElementById(wrapId) : btn.parentElement;
        if (wrap) wrap.style.display = 'none';
      }
    });
  });

  // 4. Chiusura globale dropdown filtri
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.dropdown-wrap')) {
      document.querySelectorAll('.dropdown-menu').forEach(function (m) {
        m.classList.remove('is-open');
      });
    }
  });
});

/**
 * Helper globale per inizializzare un filtro dropdown a pillola
 */
window.initEsplorandoPillFilter = function (wrapSelector, onSelect) {
  const wrap = document.querySelector(wrapSelector);
  if (!wrap) return;
  const btn = wrap.querySelector('.filter-pill-btn');
  const labelEl = btn?.querySelector('.pill-label');
  const iconEl = btn?.querySelector('.pill-icon');
  const menu = wrap.querySelector('.dropdown-menu');
  const defaultLabel = btn?.dataset.defaultLabel || '';

  if (!btn || !menu) return;

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (btn.classList.contains('is-active')) {
      btn.classList.remove('is-active');
      if (labelEl) labelEl.textContent = defaultLabel;
      if (iconEl) iconEl.src = '/images/ico_chevron_down.png';
      menu.classList.remove('is-open');
      onSelect('all');
      return;
    }
    const wasOpen = menu.classList.contains('is-open');
    document.querySelectorAll('.dropdown-menu').forEach(function (m) {
      m.classList.remove('is-open');
    });
    if (!wasOpen) menu.classList.add('is-open');
  });

  menu.querySelectorAll('.dropdown-option').forEach(function (opt) {
    opt.addEventListener('click', function (e) {
      e.stopPropagation();
      const val = opt.dataset.value || 'all';
      const lbl = opt.dataset.label || '';
      btn.classList.add('is-active');
      if (labelEl) labelEl.textContent = lbl;
      if (iconEl) iconEl.src = '/images/ico_close.png';
      menu.classList.remove('is-open');
      onSelect(val);
    });
  });
};