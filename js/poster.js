'use strict';

(() => {
  const dialog = document.getElementById('poster-dialog');
  const panel = dialog?.querySelector('.poster-dialog-panel');
  const openButton = document.getElementById('poster-open');
  const closeButton = document.getElementById('poster-close');
  const image = document.getElementById('poster-lightbox-image');
  const viewport = dialog?.querySelector('.poster-lightbox-viewport');
  const fullscreenButton = document.getElementById('poster-fullscreen');
  const status = document.getElementById('poster-fullscreen-status');
  const zoomButtons = {
    in: document.getElementById('poster-zoom-in'),
    out: document.getElementById('poster-zoom-out'),
    reset: document.getElementById('poster-zoom-reset'),
  };

  if (!dialog || !panel || !openButton || !closeButton || !image || !viewport || !fullscreenButton || !status) {
    console.error('[Poster] Poster viewer markup is incomplete.');
    return;
  }

  let zoom = 1;

  function setZoom(value) {
    zoom = Math.min(3, Math.max(0.75, value));
    image.style.width = `${zoom * 100}%`;
    image.style.maxWidth = zoom > 1 ? 'none' : '100%';
    image.style.maxHeight = zoom > 1 ? 'none' : '';
    if (zoom === 1) viewport.scrollTo({ top: 0, left: 0 });
  }

  openButton.addEventListener('click', () => {
    setZoom(1);
    status.textContent = '';
    dialog.showModal();
    closeButton.focus();
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  zoomButtons.in?.addEventListener('click', () => setZoom(zoom + 0.25));
  zoomButtons.out?.addEventListener('click', () => setZoom(zoom - 0.25));
  zoomButtons.reset?.addEventListener('click', () => setZoom(1));

  fullscreenButton.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement && panel.contains(document.fullscreenElement)) {
        await document.exitFullscreen();
      } else {
        await panel.requestFullscreen();
      }
    } catch (error) {
      console.warn('[Poster] Fullscreen mode is unavailable:', error);
      status.textContent = window.SGH_Lang?.t('poster_fullscreen_error')
        || 'Fullscreen mode is unavailable in this browser.';
    }
  });

  dialog.addEventListener('close', () => {
    if (document.fullscreenElement && panel.contains(document.fullscreenElement)) {
      document.exitFullscreen().catch(error => {
        console.warn('[Poster] Could not exit fullscreen after closing:', error);
      });
    }
  });

  document.addEventListener('fullscreenchange', () => {
    fullscreenButton.setAttribute(
      'aria-pressed',
      String(Boolean(document.fullscreenElement && panel.contains(document.fullscreenElement)))
    );
    if (!document.fullscreenElement) status.textContent = '';
  });
})();
