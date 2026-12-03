/**
 * TEMPLATE 07 — COASTAL SERENITY (ANASTASIA & DMITRY)
 * Aqua Fluid Opening Animation
 * Auto-Reveal Scroll Flip Cards (Hero / Cameos / Polaroids / Locket)
 * Click-to-Flip Wedding Photo Album Cards
 */
document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const coverGate = document.getElementById('coastal-cover-gate');
  const openBtn = document.getElementById('coastal-open-btn');
  const gateCard = document.getElementById('coastal-gate-card');
  const replayIntroBtn = document.getElementById('btn-replay-intro');

  const weddingMusic = document.getElementById('wedding-music');
  const audioToggleBtn = document.getElementById('btn-audio-toggle');
  const audioLabel = document.getElementById('coastal-audio-label');

  const mobileNavBtn = document.getElementById('btn-mobile-nav');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  const toastEl = document.getElementById('coastal-toast');

  let isOpened = false;
  let toastTimer = null;
  let autoObserver = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function updateAudioUi() {
    if (!weddingMusic || !audioToggleBtn) return;
    const playing = !weddingMusic.paused;
    audioToggleBtn.classList.toggle('is-playing', playing);
    audioToggleBtn.setAttribute('aria-pressed', String(playing));
    if (audioLabel) {
      const songTitle = weddingMusic.getAttribute('data-song-title') || 'Ocean of Us';
      audioLabel.textContent = playing ? songTitle : `${songTitle} · Off`;
    }
  }

  function startMusic() {
    if (!weddingMusic) return;
    weddingMusic.volume = 0.85;
    weddingMusic.play().then(updateAudioUi).catch(() => {
      updateAudioUi();
    });
  }

  // ---------------------------------------------------------------------------
  // 1. AUTO-REVEAL SCROLL FLIP CARDS (Non-Album Photos)
  // ---------------------------------------------------------------------------
  const autoFlipCards = Array.from(document.querySelectorAll('.auto-flip-card'));

  function startAutoRevealObserver() {
    if (!autoFlipCards.length) return;
    if (autoObserver) {
      autoObserver.disconnect();
      autoObserver = null;
    }

    if (!('IntersectionObserver' in window)) {
      autoFlipCards.forEach((card) => card.classList.add('is-revealed'));
      return;
    }

    autoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          const delay = Number(card.getAttribute('data-auto-delay') || 180);
          setTimeout(() => {
            if (body.classList.contains('invitation-opened') || body.classList.contains('kismet-direct-edit')) {
              card.classList.add('is-revealed');
            }
          }, delay);
          if (autoObserver) autoObserver.unobserve(card);
        });
      },
      { threshold: 0.24 }
    );

    autoFlipCards.forEach((card) => {
      if (!card.classList.contains('is-revealed')) {
        autoObserver.observe(card);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 2. AQUA FLUID OPENING ANIMATION -> TAP TO ENTER INVITATION
  // ---------------------------------------------------------------------------
  function openInvitation() {
    if (isOpened) return;
    isOpened = true;
    startMusic();

    if (coverGate) {
      coverGate.classList.add('is-opening');
    }

    setTimeout(() => {
      body.classList.remove('invitation-closed');
      body.classList.add('invitation-opened');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      startAutoRevealObserver();
    }, 520);

    setTimeout(() => {
      if (coverGate && isOpened) {
        coverGate.style.display = 'none';
      }
    }, 1150);
  }

  if (openBtn) {
    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openInvitation();
    });
  }

  if (gateCard) {
    gateCard.addEventListener('click', () => {
      if (!isOpened) openInvitation();
    });
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', () => {
      isOpened = false;
      if (autoObserver) {
        autoObserver.disconnect();
        autoObserver = null;
      }
      autoFlipCards.forEach((card) => card.classList.remove('is-revealed'));
      if (coverGate) {
        coverGate.style.display = 'flex';
        coverGate.classList.remove('is-opening');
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
    startAutoRevealObserver();
  }

  // ---------------------------------------------------------------------------
  // 3. AUDIO TOGGLE
  // ---------------------------------------------------------------------------
  if (audioToggleBtn && weddingMusic) {
    audioToggleBtn.addEventListener('click', () => {
      if (weddingMusic.paused) {
        startMusic();
        showToast('♪ Playing Ocean of Us');
      } else {
        weddingMusic.pause();
        updateAudioUi();
        showToast('Music paused');
      }
    });

    weddingMusic.addEventListener('play', updateAudioUi);
    weddingMusic.addEventListener('pause', updateAudioUi);
    weddingMusic.addEventListener('ended', updateAudioUi);
  }

  // ---------------------------------------------------------------------------
  // 4. MOBILE NAVIGATION DRAWER
  // ---------------------------------------------------------------------------
  if (mobileNavBtn && mobileDrawer) {
    mobileNavBtn.addEventListener('click', () => {
      const isHidden = mobileDrawer.hasAttribute('hidden');
      if (isHidden) {
        mobileDrawer.removeAttribute('hidden');
        mobileNavBtn.setAttribute('aria-expanded', 'true');
      } else {
        mobileDrawer.setAttribute('hidden', '');
        mobileNavBtn.setAttribute('aria-expanded', 'false');
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.setAttribute('hidden', '');
        mobileNavBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 5. CLICK-TO-FLIP PHOTO ALBUM CARDS (ONLY Album Section Requires Tap)
  // ---------------------------------------------------------------------------
  const albumFlipCards = Array.from(document.querySelectorAll('.album-flip-card'));
  const toggleAllBtn = document.getElementById('btn-toggle-all-cards');

  function setCardRevealed(card, revealed) {
    card.classList.toggle('is-revealed', revealed);
    card.setAttribute('aria-pressed', String(revealed));
  }

  function updateToggleAllLabel() {
    if (!toggleAllBtn || !albumFlipCards.length) return;
    const allRevealed = albumFlipCards.every((c) => c.classList.contains('is-revealed'));
    toggleAllBtn.textContent = allRevealed ? 'Hide All Memories' : 'Reveal All Memories';
  }

  albumFlipCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target && e.target.closest('.btn-zoom-photo')) return;
      const next = !card.classList.contains('is-revealed');
      setCardRevealed(card, next);
      updateToggleAllLabel();
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const next = !card.classList.contains('is-revealed');
        setCardRevealed(card, next);
        updateToggleAllLabel();
      }
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const allRevealed = albumFlipCards.every((c) => c.classList.contains('is-revealed'));
      const targetState = !allRevealed;
      albumFlipCards.forEach((card) => setCardRevealed(card, targetState));
      updateToggleAllLabel();
    });
  }

  // If opened inside Studio Customizer edit mode, reveal all cards automatically for easy photo replacement
  function revealForStudioEditor() {
    autoFlipCards.forEach((card) => card.classList.add('is-revealed'));
    albumFlipCards.forEach((card) => setCardRevealed(card, true));
    updateToggleAllLabel();
  }

  if (body.classList.contains('kismet-direct-edit')) {
    revealForStudioEditor();
  } else {
    const classObserver = new MutationObserver(() => {
      if (body.classList.contains('kismet-direct-edit')) {
        revealForStudioEditor();
        classObserver.disconnect();
      }
    });
    classObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------------------------------------------------------------------------
  // 6. LIVE COASTAL WEDDING COUNTDOWN
  // ---------------------------------------------------------------------------
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');

  function updateCountdown() {
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;
    const now = new Date();
    let target = new Date(now.getFullYear(), 5, 21, 16, 30, 0);
    if (target.getTime() <= now.getTime()) {
      target = new Date(now.getFullYear() + 1, 5, 21, 16, 30, 0);
    }
    const diff = Math.max(0, target.getTime() - now.getTime());
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(d).padStart(2, '0');
    hoursEl.textContent = String(h).padStart(2, '0');
    minsEl.textContent = String(m).padStart(2, '0');
    secsEl.textContent = String(s).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---------------------------------------------------------------------------
  // 7. RSVP FORM SUBMISSION
  // ---------------------------------------------------------------------------
  const rsvpForm = document.getElementById('coastal-rsvp-form');
  const rsvpConfirmBox = document.getElementById('rsvp-confirm-box');
  const rsvpSummary = document.getElementById('rsvp-confirm-summary');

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

      const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value || 'yes';
      rsvpForm.hidden = true;
      if (rsvpConfirmBox) {
        rsvpConfirmBox.hidden = false;
      }
      if (rsvpSummary) {
        rsvpSummary.textContent =
          attendance === 'yes'
            ? `Thank you, ${guestName}! We cannot wait to raise a glass with you on the Amalfi Coast.`
            : `Thank you for letting us know, ${guestName}. You will be warmly missed on our wedding day.`;
      }
      showToast('❦ Your RSVP has been recorded');
    });
  }

  // ---------------------------------------------------------------------------
  // 8. PHOTO ALBUM LIGHTBOX (via Zoom Button on Revealed Cards)
  // ---------------------------------------------------------------------------
  const zoomBtns = Array.from(document.querySelectorAll('.btn-zoom-photo'));
  const lightbox = document.getElementById('coastal-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  let activePhotoIdx = 0;

  function renderLightboxPhoto(idx) {
    if (!albumFlipCards.length || !lbImg || !lbCaption) return;
    activePhotoIdx = (idx + albumFlipCards.length) % albumFlipCards.length;
    const card = albumFlipCards[activePhotoIdx];
    const img = card.querySelector('.album-photo-img');
    const caption = card.querySelector('.album-card-caption');
    if (img) {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
    }
    lbCaption.textContent = caption ? caption.textContent : '';
  }

  zoomBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute('data-zoom-index') || 0);
      renderLightboxPhoto(idx);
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

  if (lbPrev) lbPrev.addEventListener('click', () => renderLightboxPhoto(activePhotoIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => renderLightboxPhoto(activePhotoIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.open) return;
    if (e.key === 'ArrowLeft') renderLightboxPhoto(activePhotoIdx - 1);
    if (e.key === 'ArrowRight') renderLightboxPhoto(activePhotoIdx + 1);
  });

  // ---------------------------------------------------------------------------
  // 9. UNDERWATER DEEP-SEA AIR BUBBLES GENERATOR
  // ---------------------------------------------------------------------------
  function populateBubbles(container, count) {
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const bubble = document.createElement('span');
      bubble.className = 'sea-bubble';
      const size = 6 + ((i * 7) % 18); // 6px..23px varied bubbles
      const left = ((i * 37 + 11) % 94) + 3; // 3%..97%
      const dur = 8.5 + ((i * 3) % 8); // 8.5s..15.5s
      const delay = -((i * 1.9) % 14);
      const sway = (i % 2 === 0 ? 1 : -1) * (10 + (i % 14));
      const alpha = (0.42 + ((i % 5) * 0.1)).toFixed(2);

      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      bubble.style.left = `${left}%`;
      bubble.style.setProperty('--dur', `${dur}s`);
      bubble.style.setProperty('--delay', `${delay}s`);
      bubble.style.setProperty('--sway', `${sway}px`);
      bubble.style.setProperty('--alpha', alpha);
      frag.appendChild(bubble);
    }
    container.appendChild(frag);
  }

  populateBubbles(document.querySelector('.gate-bubbles'), 18);
  populateBubbles(document.getElementById('undersea-bubbles-layer'), 28);
});
