/* Gallery, navigation and copy controls. This site never contacts Google Scholar in the background. */
(() => {
  'use strict';

  const one = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const menu = one('#menu');
  const menuButton = one('.menu-button');
  const mast = one('.mast');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    one('use', menuButton).setAttribute('href', open ? '#i-x' : '#i-bars');
  }
  menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', (event) => {
    if (!menuButton.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', (event) => {
    if (!mast.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });

  function updateNavigation() {
    all('a', menu).forEach((link) => {
      if (link.getAttribute('aria-current') === 'page') return;
      if (link.hash && link.pathname === location.pathname && link.hash === location.hash) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }
  window.addEventListener('hashchange', updateNavigation);
  updateNavigation();
  document.documentElement.classList.add('js');

  const copy = one('#copy-email');
  if (copy) {
    const emailLink = one('#support-email');
    const message = one('#copy-message');
    let resetTimer;
    copy.addEventListener('click', async () => {
      let success = false;
      try {
        await navigator.clipboard.writeText(emailLink.textContent.trim());
        success = true;
      } catch {
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          const range = document.createRange();
          range.selectNodeContents(emailLink);
          selection.addRange(range);
          try { success = document.execCommand('copy'); } catch { /* use the highlighted address */ }
          if (success) selection.removeAllRanges();
        }
      }
      clearTimeout(resetTimer);
      message.textContent = success ? 'Email address copied.' : 'Select the address and use your device’s Copy command.';
      one('span', copy).textContent = success ? 'Copied' : 'Copy';
      one('use', copy).setAttribute('href', success ? '#i-check' : '#i-copy');
      resetTimer = setTimeout(() => {
        one('span', copy).textContent = 'Copy';
        one('use', copy).setAttribute('href', '#i-copy');
        message.textContent = '';
      }, 2800);
    });
  }

  if (!one('#compare-toggle')) return;
  // The comparison is a pair of still images. No extension or account is required.
  const viewSwitch = one('#compare-toggle');
  const preview = one('#result-image');
  const viewLink = one('#compare-link');
  const expandLink = one('#compare-full');
  const caption = one('#compare-caption');
  const enhanced = { src: preview.getAttribute('src'), alt: preview.alt, name: 'Scholar View' };
  const original = {
    src: 'assets/images/original.webp',
    alt: 'The same sample search in the original Google Scholar layout.',
    name: 'Google Scholar'
  };
  viewSwitch.addEventListener('click', () => {
    const enabled = viewSwitch.getAttribute('aria-checked') !== 'true';
    const view = enabled ? enhanced : original;
    viewSwitch.setAttribute('aria-checked', String(enabled));
    preview.src = view.src;
    preview.alt = view.alt;
    viewLink.href = expandLink.href = view.src;
    viewLink.setAttribute('aria-label', 'Enlarge the ' + view.name + ' screenshot');
    viewLink.dataset.label = expandLink.dataset.label = view.name;
    caption.textContent = enabled ? 'Sample results with Scholar View' : 'Sample results in the original layout';
  });

  // Keep a screenshot visible alongside the feature list on large screens.
  const features = all('.feature');
  const desktop = window.matchMedia('(min-width: 56.01rem)');
  features.forEach((feature) => {
    one('summary', feature).addEventListener('click', (event) => {
      if (desktop.matches && feature.open) event.preventDefault();
      else features.forEach((other) => { if (other !== feature) other.open = false; });
    });
  });
  function keepFeatureOpen() {
    if (desktop.matches && !features.some((f) => f.open)) features[0].open = true;
  }
  desktop.addEventListener?.('change', keepFeatureOpen);
  keepFeatureOpen();

  const viewer = one('.viewer');
  const stage = one('.lightbox-frame');
  const photo = one('img', stage);
  const zoom = one('.scale', viewer);
  function setZoom(active, x = .5, y = .5) {
    stage.classList.toggle('zoomed', active);
    zoom.setAttribute('aria-pressed', String(active));
    zoom.textContent = active ? 'Fit image' : 'Zoom in';
    stage.scrollLeft = active ? (photo.clientWidth * x - stage.clientWidth / 2) : 0;
    stage.scrollTop = active ? (photo.clientHeight * y - stage.clientHeight / 2) : 0;
  }
  if (typeof viewer.showModal === 'function') {
    all('[data-enlarge]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        const shot = one('img', link) || preview;
        one('#viewer-title').textContent = link.dataset.label || 'Scholar View';
        photo.src = link.href;
        photo.alt = shot.alt;
        viewer.showModal();
        setZoom(false);
        one('.close', viewer).focus();
      });
    });
    zoom.addEventListener('click', () => setZoom(!stage.classList.contains('zoomed')));
    photo.addEventListener('click', (event) => {
      const box = photo.getBoundingClientRect();
      setZoom(!stage.classList.contains('zoomed'), (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
    });
    one('.close', viewer).addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener('close', () => { setZoom(false); photo.removeAttribute('src'); });
  }
})();
