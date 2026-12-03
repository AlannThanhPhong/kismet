/**
 * TEMPLATE 08 — MONOCHROME PHOTOBOOTH (MAYA & ERIC)
 * Photobooth Print Strip Opening + Vinyl Player + Monochrome Gallery
 */
document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const coverGate = document.getElementById('photobooth-cover-gate');
  const pbOpenBtn = document.getElementById('pb-open-btn');
  const pbStatusLine = document.getElementById('pb-status-line');
  const shutterFlash = document.getElementById('shutter-flash');
  const replayBtn = document.getElementById('btn-replay-photobooth');

  const weddingMusic = document.getElementById('wedding-music');
  const vinylBtn = document.getElementById('btn-vinyl-play');
  const vinylPlayGlyph = document.getElementById('vinyl-play-glyph');
  const dockAudioBtn = document.getElementById('btn-dock-audio');
  const dockAudioLabel = document.getElementById('mono-audio-label');

  const toastEl = document.getElementById('mono-toast');

  let isPrinting = false;
  let isOpened = false;
  let printTimers = [];
  let toastTimer = null;
  let fallbackUsed = false;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // Graceful audio fallback if user hasn't placed custom Matthew Ifield MP3 yet
  if (weddingMusic) {
    weddingMusic.addEventListener('error', () => {
      if (fallbackUsed) return;
      const fallback = weddingMusic.getAttribute('data-fallback-src');
      if (fallback && weddingMusic.getAttribute('src') !== fallback) {
        fallbackUsed = true;
        weddingMusic.src = fallback;
        weddingMusic.load();
        if (isOpened) {
          weddingMusic.play().then(syncAudioUi).catch(() => {});
        }
      }
    });
  }

  function syncAudioUi() {
    if (!weddingMusic) return;
    const playing = !weddingMusic.paused;
    if (vinylBtn) {
      vinylBtn.classList.toggle('is-playing', playing);
      vinylBtn.setAttribute('aria-pressed', String(playing));
    }
    if (vinylPlayGlyph) {
      vinylPlayGlyph.textContent = playing ? '⏸' : '▶';
    }
    if (dockAudioBtn) {
      dockAudioBtn.classList.toggle('is-playing', playing);
      dockAudioBtn.setAttribute('aria-pressed', String(playing));
    }
    if (dockAudioLabel) {
      const title = weddingMusic.getAttribute('data-song-title') || 'I Think They Call This Love';
      dockAudioLabel.textContent = playing ? title : `${title} · Off`;
    }
  }

  function startMusic() {
    if (!weddingMusic) return;
    weddingMusic.volume = 0.85;
    weddingMusic.play().then(syncAudioUi).catch(() => {
      // Fallback if initial source failed before error fired
      const fallback = weddingMusic.getAttribute('data-fallback-src');
      if (!fallbackUsed && fallback) {
        fallbackUsed = true;
        weddingMusic.src = fallback;
        weddingMusic.load();
        weddingMusic.play().then(syncAudioUi).catch(syncAudioUi);
      } else {
        syncAudioUi();
      }
    });
  }

  function clearPrintTimers() {
    printTimers.forEach(clearTimeout);
    printTimers = [];
  }

  // ---------------------------------------------------------------------------
  // 1. PHOTOBOOTH B&W STRIP PRINT -> REVEAL INVITATION
  // ---------------------------------------------------------------------------
  function triggerPhotoboothSequence() {
    if (isPrinting || isOpened) return;
    isPrinting = true;
    clearPrintTimers();

    startMusic();

    if (shutterFlash) {
      shutterFlash.classList.remove('is-flashing');
      void shutterFlash.offsetWidth;
      shutterFlash.classList.add('is-flashing');
    }

    if (coverGate) {
      coverGate.classList.add('is-printing');
    }
    if (pbStatusLine) {
      pbStatusLine.textContent = 'PRINTING PHOTOBOOTH STRIP...';
    }

    const t1 = setTimeout(() => {
      if (pbStatusLine) pbStatusLine.textContent = 'DEVELOPED · OPENING INVITATION';
    }, 2350);

    const t2 = setTimeout(() => {
      isOpened = true;
      isPrinting = false;
      body.classList.remove('invitation-closed');
      body.classList.add('invitation-opened');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 3050);

    const t3 = setTimeout(() => {
      if (coverGate && isOpened) {
        coverGate.style.display = 'none';
      }
    }, 3900);

    printTimers = [t1, t2, t3];
  }

  if (pbOpenBtn) {
    pbOpenBtn.addEventListener('click', triggerPhotoboothSequence);
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      clearPrintTimers();
      isOpened = false;
      isPrinting = false;
      if (coverGate) {
        coverGate.style.display = 'flex';
        coverGate.classList.remove('is-printing');
      }
      if (pbStatusLine) {
        pbStatusLine.textContent = 'TAP TO OPEN';
      }
      body.classList.remove('invitation-opened');
      body.classList.add('invitation-closed');
    });
  }

  if (window.location.search.includes('open=true')) {
    isOpened = true;
    body.classList.remove('invitation-closed');
    body.classList.add('invitation-opened');
    if (coverGate) coverGate.style.display = 'none';
  }

  // ---------------------------------------------------------------------------
  // 2. VINYL & DOCK AUDIO CONTROLS
  // ---------------------------------------------------------------------------
  function toggleAudio() {
    if (!weddingMusic) return;
    if (weddingMusic.paused) {
      startMusic();
      showToast('♪ I Think They Call This Love');
    } else {
      weddingMusic.pause();
      syncAudioUi();
      showToast('Music paused');
    }
  }

  if (vinylBtn) vinylBtn.addEventListener('click', toggleAudio);
  if (dockAudioBtn) dockAudioBtn.addEventListener('click', toggleAudio);

  if (weddingMusic) {
    weddingMusic.addEventListener('play', syncAudioUi);
    weddingMusic.addEventListener('pause', syncAudioUi);
    weddingMusic.addEventListener('ended', syncAudioUi);
  }

  // ---------------------------------------------------------------------------
  // 3. RSVP FORM SUBMISSION
  // ---------------------------------------------------------------------------
  const rsvpForm = document.getElementById('mono-rsvp-form');
  const rsvpDone = document.getElementById('mono-rsvp-done');
  const rsvpSummary = document.getElementById('mono-rsvp-summary');

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('rsvp-name');
      const guestName = nameInput ? nameInput.value.trim() : '';
      if (!guestName) {
        showToast('Please enter your name');
        if (nameInput) nameInput.focus();
        return;
      }

      const attending = rsvpForm.querySelector('input[name="attending"]:checked')?.value || 'yes';
      rsvpForm.hidden = true;
      if (rsvpDone) rsvpDone.hidden = false;
      if (rsvpSummary) {
        rsvpSummary.textContent =
          attending === 'yes'
            ? `Thank you, ${guestName}. We cannot wait to celebrate with you on September 19, 2026.`
            : `Thank you for replying, ${guestName}. We will miss having you with us.`;
      }
      showToast('♥ RSVP confirmed');
    });
  }

  // ---------------------------------------------------------------------------
  // 4. MONOCHROME PHOTO LIGHTBOX
  // ---------------------------------------------------------------------------
  const galleryBtns = Array.from(document.querySelectorAll('.mono-photo-card'));
  const lightbox = document.getElementById('mono-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  let activeIdx = 0;

  function renderLightbox(idx) {
    if (!galleryBtns.length || !lbImg || !lbCaption) return;
    activeIdx = (idx + galleryBtns.length) % galleryBtns.length;
    const btn = galleryBtns[activeIdx];
    const img = btn.querySelector('img');
    const caption = btn.querySelector('span');
    if (img) {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
    }
    lbCaption.textContent = caption ? caption.textContent : '';
  }

  galleryBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      renderLightbox(idx);
      if (lightbox && typeof lightbox.showModal === 'function') {
        lightbox.showModal();
      }
    });
  });

  if (lbClose && lightbox) {
    lbClose.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(activeIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => renderLightbox(activeIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.open) return;
    if (e.key === 'ArrowLeft') renderLightbox(activeIdx - 1);
    if (e.key === 'ArrowRight') renderLightbox(activeIdx + 1);
  });
});
