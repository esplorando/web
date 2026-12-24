/**
 * Esplorando Hero Gallery
 * Attivato su qualsiasi contenitore [data-esplorando-gallery]
 */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-esplorando-gallery]').forEach(function (gallery) {
    const track = gallery.querySelector('.ng-poi-gallery-track');
    const prevBtn = gallery.querySelector('.ng-poi-gallery-arrow.is-prev');
    const nextBtn = gallery.querySelector('.ng-poi-gallery-arrow.is-next');
    const dots = Array.from(gallery.querySelectorAll('.ng-poi-dot'));
    const creditsEl = gallery.querySelector('.ng-poi-credits');

    if (!track || dots.length <= 1) return;

    let currentSlide = 0;
    const totalSlides = dots.length;
    let creditsData = [];

    if (creditsEl && creditsEl.dataset.credits) {
      try {
        creditsData = JSON.parse(creditsEl.dataset.credits);
      } catch (_) {}
    }

    function updateUI(index) {
      currentSlide = index;
      dots.forEach(function (dot, i) {
        const active = i === index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (creditsEl && creditsData.length > 0) {
        const item = creditsData[index] || creditsData[0];
        if (item && item.author) {
          const prefix = creditsEl.dataset.prefix || '';
          creditsEl.textContent =
            prefix + ': ' + item.author + (item.license ? ' (' + item.license + ')' : '');
        }
      }
    }

    function goToSlide(index) {
      const target = ((index % totalSlides) + totalSlides) % totalSlides;
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: 'smooth',
      });
      updateUI(target);
    }

    prevBtn?.addEventListener('click', function () {
      goToSlide(currentSlide - 1);
    });
    nextBtn?.addEventListener('click', function () {
      goToSlide(currentSlide + 1);
    });

    dots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        goToSlide(idx);
      });
    });

    let scrollTimeout;
    track.addEventListener(
      'scroll',
      function () {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(function () {
          const width = track.clientWidth || 1;
          const idx = Math.round(track.scrollLeft / width);
          if (idx !== currentSlide && idx >= 0 && idx < totalSlides) {
            updateUI(idx);
          }
        }, 60);
      },
      { passive: true }
    );
  });
});