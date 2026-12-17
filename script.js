/**
 * ==============================================================================
 * NIRAJ — MINIMAL 3-SECTION VERTICAL SCROLL-SNAP PORTFOLIO
 * Features:
 * - 3D Mouse Parallax on 'NIRAJ' Hero Title (smooth lerp interpolation)
 * - Scroll-Snap Synchronization (Navbar links & right vertical indicator dots)
 * - Mobile Touch/Tap Support for Overlapping Creator Cards
 * - Seamless Video Loop / Graceful Fallback Handling
 * ==============================================================================
 */

(function () {
  'use strict';

  // Cached DOM Elements
  const scrollContainer = document.getElementById('scrollContainer');
  const trackedSectionIds = ['hero', 'worked-with-section', 'featured-videos-section', 'contact'];
  const trackedSections = trackedSectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll('.nav-link');
  const dotButtons = document.querySelectorAll('.dot-btn');
  const pointerFineQuery = window.matchMedia('(pointer: fine)');


  /* ----------------------------------------------------------------------------
     2. SCROLL & NAVIGATION SYNCHRONIZATION
     ---------------------------------------------------------------------------- */
  let currentActiveIndex = 0;
  let currentActiveId = 'hero';

  function updateActiveNavigation(index, activeId) {
    if (index === currentActiveIndex && activeId === currentActiveId) return;
    currentActiveIndex = index;
    currentActiveId = activeId;

    // Highlight matching navbar link
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-target') === activeId);
    });

    // Update Right Indicator Dots
    dotButtons.forEach((dot) => {
      dot.classList.toggle('active', dot.getAttribute('data-target') === activeId);
    });
  }

  // Detect which section is currently visible in scrollContainer
  if (scrollContainer && trackedSections.length) {
    scrollContainer.addEventListener('scroll', () => {
      let activeIndex = 0;
      let activeId = trackedSections[0].id;
      const triggerY = window.innerHeight * 0.42;

      trackedSections.forEach((sec, idx) => {
        if (sec.getBoundingClientRect().top <= triggerY) {
          activeIndex = idx;
          activeId = sec.id;
        }
      });

      updateActiveNavigation(activeIndex, activeId);
    }, { passive: true });
  }

  function scrollToTargetId(targetId) {
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target') || 'hero';
      scrollToTargetId(targetId);
    });
  });

  dotButtons.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetId = dot.getAttribute('data-target') || 'hero';
      scrollToTargetId(targetId);
    });
  });

  const scrollHintLink = document.querySelector('.scroll-hint');
  if (scrollHintLink) {
    scrollHintLink.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTargetId('worked-with-section');
    });
  }

  const heroBookBtn = document.getElementById('heroBookBtn');
  if (heroBookBtn) {
    heroBookBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTargetId('contact');
    });
  }


  /* ----------------------------------------------------------------------------
     3. CLEAN IMAGE ONERROR FALLBACKS (WORKED WITH & FEATURED VIDEOS)
     ---------------------------------------------------------------------------- */
  function attachCleanImageFallback(imgSelector, parentSelector) {
    document.querySelectorAll(imgSelector).forEach((img) => {
      const parent = img.closest(parentSelector);
      if (!parent) return;

      const triggerFallback = () => {
        parent.classList.add('is-fallback');
      };

      img.addEventListener('error', triggerFallback, { once: true });
      img.addEventListener('load', () => {
        parent.classList.remove('is-fallback');
      });

      if (img.complete && img.naturalWidth === 0) {
        triggerFallback();
      }
    });
  }

  attachCleanImageFallback('.polaroid-avatar-img', '.polaroid-photo-window');


  /* ----------------------------------------------------------------------------
     4. GRACEFUL HERO VIDEO ERROR / LOOP HANDLING (bg1.mp4 ONLY)
     ---------------------------------------------------------------------------- */
  const bgVideos = document.querySelectorAll('.bg-video');
  bgVideos.forEach((video) => {
    // If video fails to load (e.g., bg2.mp4 or bg3.mp4 not present in folder),
    // hide the video tag cleanly so the dark-warm gradient fallback shows seamlessly.
    video.addEventListener('error', () => {
      video.style.display = 'none';
    });

    // Ensure loop playback continues smoothly
    video.addEventListener('ended', () => {
      video.currentTime = 0;
      video.play().catch(() => {});
    });
  });


  /* ----------------------------------------------------------------------------
     5. BACKGROUND MUSIC (#bgMusic), SHOWREEL MODAL & CRYSTAL BUTTERFLY SFX
     ---------------------------------------------------------------------------- */
  const bgMusic = document.getElementById('bgMusic');
  const audioToggle = document.getElementById('audioToggle');
  const showreelModal = document.getElementById('showreelModal');
  const showreelVideo = document.getElementById('showreelVideo');
  const openShowreelBtn = document.getElementById('openShowreelBtn');
  const closeShowreelBtn = document.getElementById('closeShowreelBtn');

  let isMusicPlaying = false;
  let isAudioEnabled = true; // Active once unlocked until muted via #audioToggle
  let userInteracted = false;
  let audioCtx = null;
  let wasMusicPlayingBeforeModal = false;

  // Set smooth, pleasant default volume (0.35)
  if (bgMusic) {
    bgMusic.volume = 0.35;
  }

  function unlockAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  // Delicate crystal chime / pop when touching or hitting the Blue Morpho butterfly
  function playButterflyChime(hpRemaining) {
    if (!isAudioEnabled || !audioCtx || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const pitchLadder = [1318.51, 1174.66, 1046.5, 987.77]; // E6, D6, C6, B5
    const freq = pitchLadder[Math.max(0, Math.min(pitchLadder.length - 1, hpRemaining))];

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.08);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.34);
    osc2.stop(now + 0.34);
  }

  // Soft downward shimmer tone when the butterfly is defeated (0 HP)
  function playButterflyDefeatTone() {
    if (!isAudioEnabled || !audioCtx || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.55);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(1174, now);
    overtone.frequency.exponentialRampToValueAtTime(420, now + 0.55);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    osc.connect(gain);
    overtone.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.6);
    overtone.stop(now + 0.6);
  }

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    if (audioToggle) {
      audioToggle.classList.toggle('is-playing', playing);
      audioToggle.setAttribute('title', playing ? 'Mute Music' : 'Play Music');
      audioToggle.setAttribute('aria-label', playing ? 'Mute background music' : 'Play background music');
    }
  }

  function playMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.35;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateMusicUI(true);
        })
        .catch((err) => {
          console.log('Background audio playback pending user interaction or file placement:', err.message);
          updateMusicUI(false);
        });
    }
  }

  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    updateMusicUI(false);
  }

  // Unlock AudioContext & start ambient music on first user interaction
  function handleFirstInteraction() {
    unlockAudioContext();
    if (userInteracted) return;
    userInteracted = true;

    ['click', 'touchstart', 'pointerdown', 'scroll', 'wheel', 'keydown'].forEach((evt) => {
      window.removeEventListener(evt, handleFirstInteraction, { capture: true });
      if (scrollContainer) {
        scrollContainer.removeEventListener(evt, handleFirstInteraction, { capture: true });
      }
    });

    if (isAudioEnabled && (!showreelModal || !showreelModal.classList.contains('is-open'))) {
      playMusic();
    }
  }

  ['click', 'touchstart', 'pointerdown', 'scroll', 'wheel', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, handleFirstInteraction, { capture: true, passive: true });
  });

  if (scrollContainer) {
    ['scroll', 'wheel', 'touchstart'].forEach((evt) => {
      scrollContainer.addEventListener(evt, handleFirstInteraction, { capture: true, passive: true });
    });
  }

  // Navbar Liquid-Glass Equalizer Toggle Click
  if (audioToggle) {
    audioToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      userInteracted = true;
      unlockAudioContext();
      if (isMusicPlaying) {
        isAudioEnabled = false;
        pauseMusic();
      } else {
        isAudioEnabled = true;
        playMusic();
      }
    });
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', () => updateMusicUI(true));
    bgMusic.addEventListener('pause', () => updateMusicUI(false));
  }

  // Showreel Popup Modal Controls
  const showreelTitleEl = document.getElementById('showreelTitle');

  function openShowreelModal(customTitle) {
    if (!showreelModal) return;
    wasMusicPlayingBeforeModal = isMusicPlaying;
    if (isMusicPlaying) {
      pauseMusic();
    }

    if (showreelTitleEl) {
      showreelTitleEl.textContent = typeof customTitle === 'string' && customTitle
        ? `NIRAJ — ${customTitle.toUpperCase()}`
        : 'NIRAJ — SHOWREEL';
    }

    showreelModal.hidden = false;
    // Allow layout pass so CSS transition fades cleanly
    requestAnimationFrame(() => {
      showreelModal.classList.add('is-open');
    });

    if (showreelVideo) {
      showreelVideo.currentTime = 0;
      showreelVideo.play().catch(() => {});
    }
  }

  function closeShowreelModal() {
    if (!showreelModal || showreelModal.hidden) return;
    showreelModal.classList.remove('is-open');

    if (showreelVideo) {
      showreelVideo.pause();
    }

    setTimeout(() => {
      if (!showreelModal.classList.contains('is-open')) {
        showreelModal.hidden = true;
      }
    }, 300);

    if (wasMusicPlayingBeforeModal && isAudioEnabled) {
      playMusic();
    }
    wasMusicPlayingBeforeModal = false;
  }

  if (openShowreelBtn) {
    openShowreelBtn.addEventListener('click', () => openShowreelModal());
  }
  if (closeShowreelBtn) {
    closeShowreelBtn.addEventListener('click', closeShowreelModal);
  }
  if (showreelModal) {
    showreelModal.addEventListener('click', (e) => {
      if (e.target === showreelModal) {
        closeShowreelModal();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && showreelModal && showreelModal.classList.contains('is-open')) {
      closeShowreelModal();
    }
  });

  // Featured Videos Floating YouTube Popup Player (#ytVideoModal)
  const ytVideoModal = document.getElementById('ytVideoModal');
  const ytModalIframe = document.getElementById('ytModalIframe');
  const ytModalExternal = document.getElementById('ytModalExternal');
  const ytModalClose = document.getElementById('ytModalClose');
  const featuredYtCards = document.querySelectorAll('.featured-yt-card');
  let wasMusicPlayingBeforeYtModal = false;

  // Automatic YouTube Thumbnail Loader (maxresdefault.jpg -> hqdefault.jpg -> clean fallback)
  featuredYtCards.forEach((card) => {
    const videoId = (card.getAttribute('data-video-id') || '').trim();
    const img = card.querySelector('.featured-yt-thumb');
    if (!img || !videoId) return;

    const maxResUrl = `https://img.youtube.com/vi/${encodeURIComponent(videoId)}/maxresdefault.jpg`;
    const hqUrl = `https://img.youtube.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;

    img.addEventListener('error', () => {
      if (!img.dataset.triedHq) {
        img.dataset.triedHq = 'true';
        img.src = hqUrl;
      } else {
        card.classList.add('is-fallback');
      }
    });

    img.addEventListener('load', () => {
      // YouTube returns a 120x90 gray placeholder when maxresdefault does not exist
      if (img.naturalWidth <= 120 && !img.dataset.triedHq) {
        img.dataset.triedHq = 'true';
        img.src = hqUrl;
        return;
      }
      if (img.naturalWidth > 0) {
        card.classList.remove('is-fallback');
      }
    });

    if (img.getAttribute('src') !== maxResUrl) {
      img.src = maxResUrl;
    } else if (img.complete && img.naturalWidth === 0 && !img.dataset.triedHq) {
      img.dataset.triedHq = 'true';
      img.src = hqUrl;
    }
  });

  function openYtModal(videoId) {
    if (!ytVideoModal || !ytModalIframe || !videoId) return;

    wasMusicPlayingBeforeYtModal = isMusicPlaying;
    if (isMusicPlaying) {
      pauseMusic();
    }

    const encodedId = encodeURIComponent(videoId);
    ytModalIframe.src = `https://www.youtube.com/embed/${encodedId}?autoplay=1&rel=0`;
    if (ytModalExternal) {
      ytModalExternal.href = `https://www.youtube.com/watch?v=${encodedId}`;
    }

    ytVideoModal.hidden = false;
    requestAnimationFrame(() => {
      ytVideoModal.classList.add('is-open');
    });
  }

  function closeYtModal() {
    if (!ytVideoModal || ytVideoModal.hidden) return;
    ytVideoModal.classList.remove('is-open');

    if (ytModalIframe) {
      ytModalIframe.src = '';
    }

    setTimeout(() => {
      if (!ytVideoModal.classList.contains('is-open')) {
        ytVideoModal.hidden = true;
      }
    }, 280);

    if (wasMusicPlayingBeforeYtModal && isAudioEnabled) {
      playMusic();
    }
    wasMusicPlayingBeforeYtModal = false;
  }

  featuredYtCards.forEach((card) => {
    card.addEventListener('click', () => {
      const videoId = (card.getAttribute('data-video-id') || '').trim();
      if (videoId) {
        openYtModal(videoId);
      }
    });
  });

  if (ytModalClose) {
    ytModalClose.addEventListener('click', closeYtModal);
  }
  if (ytVideoModal) {
    ytVideoModal.addEventListener('click', (e) => {
      if (e.target === ytVideoModal) {
        closeYtModal();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ytVideoModal && ytVideoModal.classList.contains('is-open')) {
      closeYtModal();
    }
  });


  /* ----------------------------------------------------------------------------
     6. INTERACTIVE BLUE MORPHO BUTTERFLY (Flight, 4 HP, Defeat & Respawn)
     ---------------------------------------------------------------------------- */
  const butterflyEl = document.getElementById('interactive-butterfly');

  function initInteractiveButterfly() {
    if (!butterflyEl) return;

    const MAX_HEALTH = 4;
    const HIT_COOLDOWN_MS = 450;
    const RED_FLASH_MS = 280;
    const RESPAWN_DELAY_MS = 2500;
    const DUST_COLORS = ['#38BDF8', '#7DD3FC', '#C084FC', '#A855F7', '#FFFFFF'];

    const state = {
      hp: MAX_HEALTH,
      mode: 'flying', // 'flying' | 'fleeing' | 'falling' | 'respawning'
      x: -95,
      y: window.innerHeight * 0.35,
      vx: 115,
      vy: 20,
      targetX: window.innerWidth * 0.55,
      targetY: window.innerHeight * 0.38,
      headingDeg: 0,
      spinAngle: 0,
      spinVel: 0,
      fleeUntil: 0,
      lastDustTime: 0,
      lastHitTime: 0,
      lastPointerDownTime: 0,
      lastTouchTime: 0,
      hitTimeoutId: null,
      respawnTimeoutId: null,
    };

    function spawnFairyDust(count = 1, isFleeingBurst = false) {
      if (document.hidden) return;

      const speed = Math.hypot(state.vx, state.vy) || 1;
      const backX = -(state.vx / speed) * 18;
      const backY = -(state.vy / speed) * 18;

      for (let i = 0; i < count; i++) {
        const dust = document.createElement('span');
        dust.className = 'fairy-dust';

        const size = 4 + Math.random() * 5; // 4px to 9px
        const color = DUST_COLORS[Math.floor(Math.random() * DUST_COLORS.length)];
        const dur = (0.8 + Math.random() * 0.4).toFixed(2); // 0.8s to 1.2s
        const jitterX = (Math.random() - 0.5) * (isFleeingBurst ? 42 : 28);
        const jitterY = (Math.random() - 0.5) * (isFleeingBurst ? 34 : 22);
        const dx = ((Math.random() - 0.5) * 32 + backX * 0.6).toFixed(1);
        const dy = (14 + Math.random() * 22 + backY * 0.4).toFixed(1);

        dust.style.left = `${(state.x + backX + jitterX).toFixed(1)}px`;
        dust.style.top = `${(state.y + backY + jitterY).toFixed(1)}px`;
        dust.style.width = `${size.toFixed(1)}px`;
        dust.style.height = `${size.toFixed(1)}px`;
        dust.style.color = color;
        dust.style.setProperty('--dx', `${dx}px`);
        dust.style.setProperty('--dy', `${dy}px`);
        dust.style.setProperty('--dust-dur', `${dur}s`);

        dust.addEventListener('animationend', () => {
          dust.remove();
        }, { once: true });

        document.body.appendChild(dust);
      }
    }

    function pickWaypoint(minDistFromCurrent = 180) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const padX = Math.min(110, vw * 0.14);
      const padTop = Math.min(110, vh * 0.15);
      const padBottom = Math.min(125, vh * 0.17);

      let tx = padX + Math.random() * Math.max(40, vw - padX * 2);
      let ty = padTop + Math.random() * Math.max(40, vh - padTop - padBottom);

      for (let attempt = 0; attempt < 6; attempt++) {
        if (Math.hypot(tx - state.x, ty - state.y) >= minDistFromCurrent) break;
        tx = padX + Math.random() * Math.max(40, vw - padX * 2);
        ty = padTop + Math.random() * Math.max(40, vh - padTop - padBottom);
      }

      state.targetX = tx;
      state.targetY = ty;
    }

    function spawnSparks(cx, cy, count, palette, speedRange = [24, 64], durRange = [0.42, 0.7]) {
      for (let i = 0; i < count; i++) {
        const spark = document.createElement('span');
        spark.className = 'butterfly-spark';

        const size = 5 + Math.random() * 7;
        const color = palette[Math.floor(Math.random() * palette.length)];
        const angle = Math.random() * Math.PI * 2;
        const speed = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
        const dur = (durRange[0] + Math.random() * (durRange[1] - durRange[0])).toFixed(2);

        spark.style.left = `${cx}px`;
        spark.style.top = `${cy}px`;
        spark.style.width = `${size.toFixed(1)}px`;
        spark.style.height = `${size.toFixed(1)}px`;
        spark.style.background = color;
        spark.style.boxShadow = `0 0 10px ${color}`;
        spark.style.setProperty('--sx', `${(Math.cos(angle) * speed).toFixed(1)}px`);
        spark.style.setProperty('--sy', `${(Math.sin(angle) * speed).toFixed(1)}px`);
        spark.style.setProperty('--spark-dur', `${dur}s`);

        spark.addEventListener('animationend', () => {
          spark.remove();
        }, { once: true });

        document.body.appendChild(spark);
      }
    }

    function respawnButterfly() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const edge = Math.random();

      if (edge < 0.34) {
        // Enter from left edge
        state.x = -95;
        state.y = vh * (0.2 + Math.random() * 0.45);
        state.vx = 130;
        state.vy = -15;
      } else if (edge < 0.68) {
        // Enter from right edge
        state.x = vw + 95;
        state.y = vh * (0.2 + Math.random() * 0.45);
        state.vx = -130;
        state.vy = -15;
      } else {
        // Enter from top edge
        state.x = vw * (0.2 + Math.random() * 0.6);
        state.y = -95;
        state.vx = (Math.random() - 0.5) * 90;
        state.vy = 110;
      }

      state.hp = MAX_HEALTH;
      state.mode = 'flying';
      state.spinAngle = 0;
      state.spinVel = 0;
      state.headingDeg = 0;

      butterflyEl.classList.remove('is-defeated', 'is-hit', 'is-perched');
      butterflyEl.style.opacity = '1';
      butterflyEl.style.pointerEvents = 'auto';
      butterflyEl.style.setProperty('--flap-speed', '0.32s');
      pickWaypoint(220);

      // Shimmering electric-blue sparkle aura on entry
      const auraX = Math.max(24, Math.min(vw - 24, state.x));
      const auraY = Math.max(24, Math.min(vh - 24, state.y));
      spawnSparks(auraX, auraY, 14, ['#FFFFFF', '#7DD3FC', '#0EA5E9', '#E0F2FE'], [28, 72], [0.55, 0.9]);
    }

    function handleButterflyHit(hitClientX, hitClientY) {
      if (state.mode === 'falling' || state.mode === 'respawning') return;

      const now = performance.now();
      state.lastHitTime = now;
      state.hp = Math.max(0, state.hp - 1);
      butterflyEl.classList.remove('is-perched');

      // Immediate 280ms red damage flash + micro-shake
      butterflyEl.classList.remove('is-hit');
      void butterflyEl.offsetWidth;
      butterflyEl.classList.add('is-hit');
      clearTimeout(state.hitTimeoutId);
      state.hitTimeoutId = setTimeout(() => {
        butterflyEl.classList.remove('is-hit');
      }, RED_FLASH_MS);

      // Red/pink damage sparks at impact point
      const sparkX = typeof hitClientX === 'number' ? hitClientX : state.x;
      const sparkY = typeof hitClientY === 'number' ? hitClientY : state.y;
      spawnSparks(sparkX, sparkY, 9, ['#FF1E42', '#FB7185', '#FDA4AF', '#FFFFFF'], [22, 65], [0.35, 0.6]);

      if (state.hp > 0) {
        playButterflyChime(state.hp);
        // Panic & dart away fast to a distant spot
        state.mode = 'fleeing';
        state.fleeUntil = now + 1000;
        pickWaypoint(Math.max(260, window.innerWidth * 0.35));

        const dx = state.targetX - state.x;
        const dy = state.targetY - state.y;
        const dist = Math.hypot(dx, dy) || 1;
        const burstSpeed = 420;
        state.vx = (dx / dist) * burstSpeed;
        state.vy = (dy / dist) * burstSpeed;
        butterflyEl.style.setProperty('--flap-speed', '0.12s');
        spawnFairyDust(5, true);
      } else {
        playButterflyDefeatTone();
        // Defeated: partially fold wings, red tint, tumble & fall with gravity
        state.mode = 'falling';
        butterflyEl.classList.add('is-defeated');
        butterflyEl.style.pointerEvents = 'none';
        state.vy = -55;
        state.vx *= 0.45;
        state.spinAngle = state.headingDeg;
        state.spinVel = (Math.random() < 0.5 ? -1 : 1) * (160 + Math.random() * 110);
      }
    }

    butterflyEl.addEventListener('mouseenter', (e) => {
      const now = performance.now();
      if (now - state.lastTouchTime < 600) return;
      if (now - state.lastHitTime < HIT_COOLDOWN_MS) return;
      handleButterflyHit(e.clientX, e.clientY);
    });

    butterflyEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const now = performance.now();
      if (e.pointerType === 'touch') {
        state.lastTouchTime = now;
      }
      if (now - state.lastPointerDownTime < 180) return;
      state.lastPointerDownTime = now;
      handleButterflyHit(e.clientX, e.clientY);
    });

    butterflyEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleButterflyHit(state.x, state.y);
      }
    });

    let prevTick = performance.now();

    function tickButterfly(now) {
      const dt = Math.min(0.05, (now - prevTick) / 1000);
      prevTick = now;
      const vh = window.innerHeight;

      if (state.mode === 'flying' || state.mode === 'fleeing') {
        if (state.mode === 'fleeing' && now >= state.fleeUntil) {
          state.mode = 'flying';
        }

        const dx = state.targetX - state.x;
        const dy = state.targetY - state.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 75) {
          pickWaypoint(220);
        }

        const isFleeing = state.mode === 'fleeing';
        const maxSpeed = isFleeing ? 430 : 125;
        const steerForce = isFleeing ? 9.5 : 2.8;

        // Organic curved weave perpendicular to steering vector
        const t = now / 1000;
        const normX = dist > 1 ? dx / dist : 1;
        const normY = dist > 1 ? dy / dist : 0;
        const weave = isFleeing ? 0 : Math.sin(t * 2.1) * 42;
        const desiredVx = normX * maxSpeed - normY * weave;
        const desiredVy = normY * maxSpeed + normX * weave;

        state.vx += (desiredVx - state.vx) * Math.min(1, steerForce * dt);
        state.vy += (desiredVy - state.vy) * Math.min(1, steerForce * dt);

        state.x += state.vx * dt;
        state.y += state.vy * dt;

        // Smooth heading & subtle directional bank tilt
        const targetHeading = Math.max(-42, Math.min(42, state.vx * 0.22));
        state.headingDeg += (targetHeading - state.headingDeg) * Math.min(1, 6 * dt);

        // Flap faster when climbing or fleeing
        if (!isFleeing) {
          const flapDur = state.vy < -35 ? 0.21 : 0.34;
          butterflyEl.style.setProperty('--flap-speed', `${flapDur}s`);
        }

        // Emit glowing cyan & violet fairy-dust trail every ~45ms (extra burst when fleeing)
        if (now - state.lastDustTime >= 45) {
          state.lastDustTime = now;
          spawnFairyDust(isFleeing ? 3 : 1, isFleeing);
        }

        butterflyEl.style.opacity = '1';
        butterflyEl.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) rotate(${state.headingDeg.toFixed(1)}deg)`;
      } else if (state.mode === 'falling') {
        // Gravity fall with gentle spin and fade below 85vh
        state.vy += 680 * dt;
        state.vx *= 0.985;
        state.x += state.vx * dt;
        state.y += state.vy * dt;
        state.spinAngle += state.spinVel * dt;

        const fadeStart = vh * 0.82;
        const fadeEnd = vh * 1.05;
        let opacity = 1;
        if (state.y >= fadeStart) {
          opacity = Math.max(0, 1 - (state.y - fadeStart) / (fadeEnd - fadeStart));
        }

        butterflyEl.style.opacity = opacity.toFixed(3);
        butterflyEl.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) rotate(${state.spinAngle.toFixed(1)}deg)`;

        if (state.y >= fadeEnd) {
          state.mode = 'respawning';
          butterflyEl.style.opacity = '0';
          clearTimeout(state.respawnTimeoutId);
          state.respawnTimeoutId = setTimeout(respawnButterfly, RESPAWN_DELAY_MS);
        }
      }

      requestAnimationFrame(tickButterfly);
    }

    pickWaypoint(220);
    requestAnimationFrame(tickButterfly);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInteractiveButterfly, { once: true });
  } else {
    initInteractiveButterfly();
  }


  /* ----------------------------------------------------------------------------
     7. INTERACTIVE LIQUID-GLASS CUSTOM CURSOR RING (#customCursor)
     ---------------------------------------------------------------------------- */
  const customCursor = document.getElementById('customCursor');
  const customCursorLabel = document.getElementById('customCursorLabel');
  const fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  function initCustomCursor() {
    if (!customCursor || !customCursorLabel) return;

    const cursorPos = { x: -100, y: -100, targetX: -100, targetY: -100 };
    let cursorRafId = null;
    let cursorVisible = false;
    let hoveredInteractive = false;
    let lastStateKey = '';

    const INTERACTIVE_SELECTOR = 'a, button, .polaroid-card, .featured-yt-card, .contact-btn, .dot-btn';

    function setCursorMode(mode, labelText) {
      const nextKey = `${mode}:${labelText}`;
      if (nextKey === lastStateKey) return;
      lastStateKey = nextKey;

      customCursor.classList.remove('is-catch', 'is-interactive');
      if (mode) {
        customCursor.classList.add(mode);
      }
      customCursorLabel.textContent = labelText;
    }

    function onCursorMouseMove(e) {
      cursorPos.targetX = e.clientX;
      cursorPos.targetY = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        cursorPos.x = e.clientX;
        cursorPos.y = e.clientY;
        customCursor.classList.add('is-visible');
      }
    }

    function onCursorMouseOver(e) {
      hoveredInteractive = Boolean(e.target && e.target.closest(INTERACTIVE_SELECTOR));
    }

    function onCursorMouseLeave() {
      cursorVisible = false;
      hoveredInteractive = false;
      customCursor.classList.remove('is-visible');
      setCursorMode('', '');
    }

    function tickCustomCursor() {
      if (!fineHoverQuery.matches) return;

      cursorPos.x += (cursorPos.targetX - cursorPos.x) * 0.22;
      cursorPos.y += (cursorPos.targetY - cursorPos.y) * 0.22;

      customCursor.style.transform = `translate3d(${cursorPos.x.toFixed(1)}px, ${cursorPos.y.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (cursorVisible) {
        if (butterflyEl && butterflyEl.matches(':hover')) {
          setCursorMode('is-catch', 'CATCH');
        } else if (hoveredInteractive) {
          setCursorMode('is-interactive', '');
        } else {
          setCursorMode('', '');
        }
      }

      cursorRafId = requestAnimationFrame(tickCustomCursor);
    }

    function setupCustomCursor() {
      if (fineHoverQuery.matches) {
        window.addEventListener('mousemove', onCursorMouseMove, { passive: true });
        document.addEventListener('mouseover', onCursorMouseOver, { passive: true });
        document.addEventListener('mouseleave', onCursorMouseLeave);
        if (!cursorRafId) {
          tickCustomCursor();
        }
      } else {
        window.removeEventListener('mousemove', onCursorMouseMove);
        document.removeEventListener('mouseover', onCursorMouseOver);
        document.removeEventListener('mouseleave', onCursorMouseLeave);
        if (cursorRafId) {
          cancelAnimationFrame(cursorRafId);
          cursorRafId = null;
        }
        customCursor.classList.remove('is-visible');
      }
    }

    setupCustomCursor();
    if (typeof fineHoverQuery.addEventListener === 'function') {
      fineHoverQuery.addEventListener('change', setupCustomCursor);
    } else if (typeof fineHoverQuery.addListener === 'function') {
      fineHoverQuery.addListener(setupCustomCursor);
    }
  }

  initCustomCursor();


  /* ----------------------------------------------------------------------------
     8. 3D PERSPECTIVE TILT + HOLOGRAPHIC BORDER GLARE ON CARDS
     ---------------------------------------------------------------------------- */
  function initCardTiltAndGlare() {
    const tiltPairs = [];

    document.querySelectorAll('.panel-box').forEach((panel) => {
      tiltPairs.push({ trigger: panel, target: panel, maxTilt: 4.5 });
    });

    tiltPairs.forEach(({ trigger, target, maxTilt }) => {
      trigger.addEventListener('mousemove', (e) => {
        if (!pointerFineQuery.matches) return;
        const rect = target.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const relX = e.clientX - rect.left;
        const relY = e.clientY - rect.top;
        const normX = Math.max(-1, Math.min(1, (relX / rect.width) * 2 - 1));
        const normY = Math.max(-1, Math.min(1, (relY / rect.height) * 2 - 1));

        const tiltX = (-normY * maxTilt).toFixed(2);
        const tiltY = (normX * maxTilt).toFixed(2);

        trigger.classList.add('is-tilting');
        target.style.setProperty('--mouse-x', `${relX.toFixed(1)}px`);
        target.style.setProperty('--mouse-y', `${relY.toFixed(1)}px`);
        target.style.setProperty('--tilt-x', `${tiltX}deg`);
        target.style.setProperty('--tilt-y', `${tiltY}deg`);
      }, { passive: true });

      trigger.addEventListener('mouseleave', () => {
        trigger.classList.remove('is-tilting');
        target.style.setProperty('--tilt-x', '0deg');
        target.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  initCardTiltAndGlare();


  /* ----------------------------------------------------------------------------
     9. CINEMATIC CAMERA RACK-FOCUS SCROLL REVEAL
     ---------------------------------------------------------------------------- */
  function initRackFocusReveal() {
    const revealEls = Array.from(document.querySelectorAll('.rack-reveal'));
    if (!revealEls.length) return;

    document.documentElement.classList.add('js-reveal');

    function revealElement(el) {
      el.classList.add('is-revealed');
    }

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach(revealElement);
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        root: scrollContainer || null,
        threshold: 0.06,
        rootMargin: '0px 0px -4% 0px',
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    // Safety fallback check on scroll so fast snaps never leave visible elements unrevealed
    function checkVisibleFallback() {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > 0) {
          revealElement(el);
          revealObserver.unobserve(el);
        }
      });
    }

    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', checkVisibleFallback, { passive: true });
    }
    checkVisibleFallback();
  }

  initRackFocusReveal();


  /* ----------------------------------------------------------------------------
     10. HARDWARE-ACCELERATED GENTLE SNOWFALL CANVAS (#winterFxCanvas)
     ---------------------------------------------------------------------------- */
  function initWinterFxCanvas() {
    let canvas = document.getElementById('winterFxCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'winterFxCanvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const SNOWFLAKE_COUNT = 55;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resizeCanvas() {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    // Initialize 55 continuous snowflakes distributed across viewport
    const snowflakes = [];
    for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
      snowflakes.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        radius: 1.5 + Math.random() * 3.0, // 1.5px to 4.5px
        vy: 0.7 + Math.random() * 1.5,     // 0.7 to 2.2 px/frame
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.015 + Math.random() * 0.025,
      });
    }

    let prevTime = performance.now();

    function renderWinterFx(now) {
      const dtMs = Math.min(48, now - prevTime);
      prevTime = now;
      const dtFactor = dtMs / 16.6667;

      ctx.clearRect(0, 0, viewW, viewH);

      // Update & Draw 55 Continuous Snowflakes
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.shadowBlur = 6;
      ctx.shadowColor = 'rgba(186, 230, 253, 0.8)';

      for (let i = 0; i < snowflakes.length; i++) {
        const flake = snowflakes[i];
        flake.phase += flake.phaseSpeed * dtFactor;
        const vx = Math.sin(flake.phase) * 0.45;

        flake.x += vx * dtFactor;
        flake.y += flake.vy * dtFactor;

        if (flake.x < -10) flake.x = viewW + 10;
        if (flake.x > viewW + 10) flake.x = -10;

        if (flake.y > viewH + 10) {
          flake.y = -10;
          flake.x = Math.random() * viewW;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      requestAnimationFrame(renderWinterFx);
    }

    requestAnimationFrame(renderWinterFx);
  }

  initWinterFxCanvas();


  /* ----------------------------------------------------------------------------
     11. TINY ICE-DUST SPARKLES ON MOUSE MOVE (DESKTOP POINTER)
     ---------------------------------------------------------------------------- */
  function initIceDustCursorTrail() {
    const ICE_COLORS = ['#FFFFFF', '#BAE6FD'];
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastIceTime = 0;

    function spawnIceDust(clientX, clientY) {
      const count = Math.random() < 0.45 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const dust = document.createElement('span');
        dust.className = 'ice-dust-sparkle';

        const size = 3 + Math.random() * 2; // 3px - 5px
        const color = ICE_COLORS[Math.floor(Math.random() * ICE_COLORS.length)];
        const jitterX = (Math.random() - 0.5) * 12;
        const jitterY = (Math.random() - 0.5) * 8;
        const driftX = (Math.random() - 0.5) * 14;
        const driftY = 14 + Math.random() * 12; // Gentle downward drift

        dust.style.left = `${(clientX + jitterX).toFixed(1)}px`;
        dust.style.top = `${(clientY + jitterY).toFixed(1)}px`;
        dust.style.width = `${size.toFixed(1)}px`;
        dust.style.height = `${size.toFixed(1)}px`;
        dust.style.setProperty('--ice-color', color);
        dust.style.setProperty('--ice-dx', `${driftX.toFixed(1)}px`);
        dust.style.setProperty('--ice-dy', `${driftY.toFixed(1)}px`);

        dust.addEventListener('animationend', () => {
          dust.remove();
        }, { once: true });

        document.body.appendChild(dust);
      }
    }

    function onIceMouseMove(e) {
      if (!pointerFineQuery.matches || reducedMotionQuery.matches) return;
      const now = performance.now();
      if (now - lastIceTime < 50) return;
      lastIceTime = now;
      spawnIceDust(e.clientX, e.clientY);
    }

    window.addEventListener('mousemove', onIceMouseMove, { passive: true });
  }

  initIceDustCursorTrail();

})();
