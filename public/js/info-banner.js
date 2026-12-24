/**
 * Crea e monta un banner informativo chiudibile riutilizzabile.
 * @param {Object} options
 * @param {string|HTMLElement} options.target - Selettore CSS o elemento DOM dove inserire il banner
 * @param {string} options.title - Testo principale (text-md-bold)
 * @param {string} options.subtitle - Testo descrittivo (text-md-regular)
 * @param {string} [options.storageKey] - Chiave opzionale sessionStorage per ricordare la chiusura
 * @param {string} [options.iconPath='./images/ico_info_banner.png']
 * @param {string} [options.closeIconPath='./images/ico_close.png']
 */
function renderInfoBanner({
  target,
  title,
  subtitle,
  storageKey = null,
  iconPath = './images/ico_info_banner.png',
  closeIconPath = './images/ico_close.png'
}) {
  const container = typeof target === 'string' ? document.querySelector(target) : target;
  if (!container) return;

  if (storageKey && sessionStorage.getItem(storageKey) === 'dismissed') {
    return;
  }

  const banner = document.createElement('div');
  banner.className = 'esplorando-info-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', title);

  banner.innerHTML = `
    <div class="esplorando-info-banner__left">
      <div class="esplorando-info-banner__icon-box">
        <img src="${iconPath}" alt="" aria-hidden="true">
      </div>
     <div class="esplorando-info-banner__content">
        <p class="esplorando-info-banner__title">${title}</p>
        <p class="esplorando-info-banner__subtitle">${subtitle}</p>
      </div>
    </div>
    <button type="button" class="esplorando-info-banner__close" aria-label="Close">
      <img src="${closeIconPath}" alt="" aria-hidden="true">
    </button>
  `;

  const closeBtn = banner.querySelector('.esplorando-info-banner__close');
  closeBtn.addEventListener('click', () => {
    banner.classList.add('is-closing');
    if (storageKey) {
      sessionStorage.setItem(storageKey, 'dismissed');
    }
    setTimeout(() => banner.remove(), 250);
  });

  container.prepend(banner);
}