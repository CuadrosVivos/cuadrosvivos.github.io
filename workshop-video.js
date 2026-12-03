'use strict';
(() => {
  const section = document.getElementById('talleres');
  const background = section.querySelector('.workshop-backdrop');
  const button = document.getElementById('workshop-pause');
  const video = document.createElement('video');
  video.className = 'workshop-background-video';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = 'assets/taller-casa-madre-poster.webp';
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  background.append(video);
  section.classList.add('has-workshop-video');
  document.getElementById('workshop-dots').hidden = true;

  let visible = false;
  let userRequested = false;
  let loaded = false;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  workshopPaused = reduceMotion.matches || Boolean(connection?.saveData);

  function syncButton() {
    button.textContent = workshopPaused ? 'Reproducir fondo ▶' : 'Pausar fondo Ⅱ';
    button.setAttribute('aria-pressed', String(workshopPaused));
  }

  function updatePlayback() {
    const allowed = visible && !document.hidden && !workshopPaused &&
      !document.querySelector('dialog[open]') &&
      (userRequested || (!reduceMotion.matches && !connection?.saveData));
    if (!allowed) {
      video.pause();
      return;
    }
    if (!loaded) {
      video.src = 'assets/taller-casa-madre.mp4';
      loaded = true;
    }
    video.play().catch(() => {
      if (video.error || (visible && !document.hidden && !document.querySelector('dialog[open]'))) {
        workshopPaused = true;
        syncButton();
      }
    });
  }

  button.addEventListener('click', () => {
    userRequested = true;
    syncButton();
    updatePlayback();
  });
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    updatePlayback();
  }, {threshold:0.01}).observe(section);
  document.addEventListener('visibilitychange', updatePlayback);
  reduceMotion.addEventListener('change', updatePlayback);
  connection?.addEventListener('change', updatePlayback);
  const dialogs = new MutationObserver(updatePlayback);
  document.querySelectorAll('dialog').forEach(dialog => {
    dialogs.observe(dialog, {attributes:true, attributeFilter:['open']});
  });
  syncButton();
})();
