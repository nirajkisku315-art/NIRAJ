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
  const sections = document.querySelectorAll('.snap-section');
  const navLinks = document.querySelectorAll('.nav-link');
  const dotButtons = document.querySelectorAll('.dot-btn');
  const heroSection = document.getElementById('hero');
  const hero3dWrapper = document.getElementById('hero3dWrapper');
  const heroTitle = document.getElementById('heroTitle');
  const heroLogoPng = document.querySelector('.hero-3d-png');
  const creatorCards = document.querySelectorAll('.creator-card');


  /* ----------------------------------------------------------------------------
     1. 3D MOUSE PARALLAX & INTERACTIVE SPARKLE BURST TRAIL ON HERO LOGO
     ---------------------------------------------------------------------------- */
  const mouse = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  };

  const pointerFineQuery = window.matchMedia('(pointer: fine)');
  let parallaxRafId = null;
  let isLogoHovered = false;

  function onWindowMouseMove(e) {
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;
    mouse.targetX = (e.clientX - windowHalfX) / windowHalfX;
    mouse.targetY = (e.clientY - windowHalfY) / windowHalfY;
  }

  // Smooth lerp loop with requestAnimationFrame (runs strictly on Desktop PC)
  function render3dParallax() {
    if (!pointerFineQuery.matches) return;

    mouse.x += (mouse.targetX - mouse.x) * 0.08;
    mouse.y += (mouse.targetY - mouse.y) * 0.08;

    if (hero3dWrapper) {
      const rotX = -mouse.y * 14; // Subtle 14 deg tilt on X
      const rotY = mouse.x * 18;  // Subtle 18 deg tilt on Y
      const transZ = 20;

      hero3dWrapper.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${transZ}px)`;

      // Dynamic depth shadow & lifted frosted-ice rim glow while hovered
      if (heroTitle) {
        const shadowX = -mouse.x * 14;
        const shadowY = -mouse.y * 14 + 18;
        if (isLogoHovered) {
          heroTitle.style.filter = `drop-shadow(${shadowX}px ${shadowY}px 40px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 34px rgba(125, 211, 252, 0.55))`;
        } else {
          heroTitle.style.filter = `drop-shadow(${shadowX}px ${shadowY}px 36px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 24px rgba(125, 211, 252, 0.3))`;
        }
      }
    }

    parallaxRafId = requestAnimationFrame(render3dParallax);
  }

  function setupParallax() {
    if (pointerFineQuery.matches) {
      window.addEventListener('mousemove', onWindowMouseMove, { passive: true });
      if (!parallaxRafId) {
        render3dParallax();
      }
    } else {
      window.removeEventListener('mousemove', onWindowMouseMove);
      if (parallaxRafId) {
        cancelAnimationFrame(parallaxRafId);
        parallaxRafId = null;
      }
      isLogoHovered = false;
      if (hero3dWrapper) {
        hero3dWrapper.style.transform = 'none';
      }
      if (heroTitle) {
        heroTitle.style.filter = '';
      }
    }
  }

  setupParallax();
  if (typeof pointerFineQuery.addEventListener === 'function') {
    pointerFineQuery.addEventListener('change', setupParallax);
  } else if (typeof pointerFineQuery.addListener === 'function') {
    pointerFineQuery.addListener(setupParallax);
  }

  // Lightweight 4-Point Star & Chrome Bokeh Particle Spawner
  if (heroLogoPng && heroSection) {
    const SPARKLE_COLORS = ['#FFFFFF', '#E9D5FF', '#A5F3FC', '#FDE68A'];
    let lastSparkleTime = 0;

    function spawnChromeSparkle(clientX, clientY, isBurst = false) {
      const heroRect = heroSection.getBoundingClientRect();
      const x = clientX - heroRect.left;
      const y = clientY - heroRect.top;

      const particle = document.createElement('span');
      const isStar = Math.random() < 0.5;
      particle.className = `chrome-sparkle ${isStar ? 'is-star' : 'is-orb'}`;

      const size = 6 + Math.random() * 12; // 6px to 18px
      const color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
      const duration = (0.65 + Math.random() * 0.25).toFixed(2); // 0.65s to 0.9s
      const angle = Math.random() * Math.PI * 2;
      const speed = isBurst ? 22 + Math.random() * 44 : 10 + Math.random() * 26;
      const dx = (Math.cos(angle) * speed).toFixed(1);
      const dy = (Math.sin(angle) * speed - 8).toFixed(1); // Subtle upward bias
      const rot = (Math.random() * 120 - 60).toFixed(0);

      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.width = `${size.toFixed(1)}px`;
      particle.style.height = `${size.toFixed(1)}px`;
      particle.style.setProperty('--sparkle-color', color);
      particle.style.setProperty('--dur', `${duration}s`);
      particle.style.setProperty('--dx', `${dx}px`);
      particle.style.setProperty('--dy', `${dy}px`);
      particle.style.setProperty('--rot', `${rot}deg`);

      particle.addEventListener('animationend', () => {
        particle.remove();
      }, { once: true });

      heroSection.appendChild(particle);
    }

    heroLogoPng.addEventListener('mouseenter', (e) => {
      isLogoHovered = true;
      for (let i = 0; i < 3; i++) {
        spawnChromeSparkle(e.clientX, e.clientY, false);
      }
    });

    heroLogoPng.addEventListener('mouseleave', () => {
      isLogoHovered = false;
    });

    heroLogoPng.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastSparkleTime >= 28) {
        lastSparkleTime = now;
        spawnChromeSparkle(e.clientX, e.clientY, false);
      }
    }, { passive: true });

    heroLogoPng.addEventListener('pointerdown', (e) => {
      for (let i = 0; i < 10; i++) {
        spawnChromeSparkle(e.clientX, e.clientY, true);
      }
    });
  }


  /* ----------------------------------------------------------------------------
     2. VERTICAL SCROLL-SNAP & NAVIGATION SYNCHRONIZATION
     ---------------------------------------------------------------------------- */
  let currentActiveIndex = 0;

  function updateActiveNavigation(index) {
    if (index === currentActiveIndex) return;
    currentActiveIndex = index;

    // Update Navbar Links
    navLinks.forEach((link, i) => {
      link.classList.toggle('active', i === index);
    });

    // Update Right Indicator Dots
    dotButtons.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  // Detect which section is currently snapped/visible
  if (scrollContainer) {
    scrollContainer.addEventListener('scroll', () => {
      let activeIndex = 0;
      const scrollPos = scrollContainer.scrollTop + window.innerHeight * 0.4;

      sections.forEach((sec, idx) => {
        if (sec.offsetTop <= scrollPos) {
          activeIndex = idx;
        }
      });

      updateActiveNavigation(activeIndex);
    }, { passive: true });
  }

  // Click handler for Navbar links and Indicator dots
  function scrollToSection(index) {
    if (sections[index]) {
      sections[index].scrollIntoView({ behavior: 'smooth' });
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const index = parseInt(link.getAttribute('data-index') || '0', 10);
      scrollToSection(index);
    });
  });

  dotButtons.forEach((dot) => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.getAttribute('data-index') || '0', 10);
      scrollToSection(index);
    });
  });

  const heroBookBtn = document.getElementById('heroBookBtn');
  if (heroBookBtn) {
    heroBookBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }


  /* ----------------------------------------------------------------------------
     3. INTERACTIVE TOUCH / TAP BEHAVIOR FOR OVERLAPPING CREATOR CARDS
     ---------------------------------------------------------------------------- */
  creatorCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      // If clicking directly on an anchor link inside, let it navigate
      if (e.target.closest('a')) return;

      const isActive = card.classList.contains('is-active');
      // Remove active state from other cards
      creatorCards.forEach(c => c.classList.remove('is-active'));

      // Toggle current card
      if (!isActive) {
        card.classList.add('is-active');
      }
    });
  });

  // Clicking anywhere outside cards removes active focus
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.creator-card')) {
      creatorCards.forEach(c => c.classList.remove('is-active'));
    }
  });


  /* ----------------------------------------------------------------------------
     4. GRACEFUL VIDEO ERROR / FALLBACK HANDLING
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

  // Subtle high-frequency crystalline ice-crack snap when audio is enabled
  function playIceCrackSnap() {
    if (!isAudioEnabled) return;
    unlockAudioContext();
    if (!audioCtx || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;

    // Short high-pass crystalline noise burst
    const sampleCount = Math.floor(audioCtx.sampleRate * 0.045);
    const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.22));
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const highpass = audioCtx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(2800, now);

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.055, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    noise.connect(highpass);
    highpass.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noise.start(now);

    // Crisp crystalline overtone ticks
    const tickA = audioCtx.createOscillator();
    const tickB = audioCtx.createOscillator();
    const tickGain = audioCtx.createGain();

    tickA.type = 'triangle';
    tickA.frequency.setValueAtTime(3250, now);
    tickA.frequency.exponentialRampToValueAtTime(1650, now + 0.055);

    tickB.type = 'sine';
    tickB.frequency.setValueAtTime(4820, now);
    tickB.frequency.exponentialRampToValueAtTime(2400, now + 0.05);

    tickGain.gain.setValueAtTime(0.0001, now);
    tickGain.gain.linearRampToValueAtTime(0.032, now + 0.004);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    tickA.connect(tickGain);
    tickB.connect(tickGain);
    tickGain.connect(audioCtx.destination);

    tickA.start(now);
    tickB.start(now);
    tickA.stop(now + 0.07);
    tickB.stop(now + 0.07);
  }

  // Soft hiss / puff sound when extinguishing the bonfire
  function playBonfireExtinguishHiss() {
    if (!isAudioEnabled) return;
    unlockAudioContext();
    if (!audioCtx || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const duration = 0.34;
    const sampleCount = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      const env = Math.exp(-i / (sampleCount * 0.34));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.1, now);
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
  }

  // Subtle cartoon bonk / pop SFX when poking the character
  function playCharPokeBonk() {
    if (!isAudioEnabled) return;
    unlockAudioContext();
    if (!audioCtx || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const popOsc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.035);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.12);

    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(780, now);
    popOsc.frequency.exponentialRampToValueAtTime(320, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    osc.connect(gain);
    popOsc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    popOsc.start(now);
    osc.stop(now + 0.14);
    popOsc.stop(now + 0.14);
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
  function openShowreelModal() {
    if (!showreelModal) return;
    wasMusicPlayingBeforeModal = isMusicPlaying;
    if (isMusicPlaying) {
      pauseMusic();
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
    openShowreelBtn.addEventListener('click', openShowreelModal);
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

    // Exact upper letter contours across bg1.png ('N-i-r-a-j')
    const PERCH_SPOTS = [
      { rx: 0.19, ry: 0.34, tilt: -8 },
      { rx: 0.34, ry: 0.31, tilt: 6 },
      { rx: 0.56, ry: 0.38, tilt: -4 },
      { rx: 0.72, ry: 0.38, tilt: 7 },
      { rx: 0.83, ry: 0.31, tilt: -6 },
    ];

    const state = {
      hp: MAX_HEALTH,
      mode: 'flying', // 'flying' | 'perched' | 'fleeing' | 'falling' | 'respawning'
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
      seekingPerch: false,
      perchSpot: PERCH_SPOTS[0],
      perchUntil: 0,
      nextPerchAt: performance.now() + 7000 + Math.random() * 4000,
      lastDustTime: 0,
      lastHitTime: 0,
      lastPointerDownTime: 0,
      lastTouchTime: 0,
      hitTimeoutId: null,
      respawnTimeoutId: null,
    };

    function scheduleNextPerch(fromNow) {
      state.nextPerchAt = fromNow + 7000 + Math.random() * 4000;
    }

    function getPerchTargetCoords(spot) {
      if (!heroLogoPng) return null;
      const rect = heroLogoPng.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      // Only perch if the logo is actually visible inside the Hero viewport
      if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return null;
      return {
        x: rect.left + rect.width * spot.rx,
        y: rect.top + rect.height * spot.ry - 14,
      };
    }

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
      state.seekingPerch = false;
      state.spinAngle = 0;
      state.spinVel = 0;
      state.headingDeg = 0;
      scheduleNextPerch(performance.now());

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
      state.seekingPerch = false;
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
        scheduleNextPerch(now + 1000);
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

        // Periodically (every 7-11s during unharmed flight) fly to perch on the 'Niraj' 3D logo
        if (
          state.mode === 'flying' &&
          state.hp === MAX_HEALTH &&
          !state.seekingPerch &&
          currentActiveIndex === 0 &&
          now >= state.nextPerchAt
        ) {
          const spot = PERCH_SPOTS[Math.floor(Math.random() * PERCH_SPOTS.length)];
          const coords = getPerchTargetCoords(spot);
          if (coords) {
            state.seekingPerch = true;
            state.perchSpot = spot;
            state.targetX = coords.x;
            state.targetY = coords.y;
          } else {
            scheduleNextPerch(now);
          }
        }

        // Track floating/tilting letter coordinates dynamically while approaching perch
        if (state.seekingPerch) {
          const coords = getPerchTargetCoords(state.perchSpot);
          if (coords && currentActiveIndex === 0) {
            state.targetX = coords.x;
            state.targetY = coords.y;
          } else {
            state.seekingPerch = false;
            scheduleNextPerch(now);
            pickWaypoint(220);
          }
        }

        const dx = state.targetX - state.x;
        const dy = state.targetY - state.y;
        const dist = Math.hypot(dx, dy);

        if (state.seekingPerch && dist < 20) {
          // Arrived at the 'Niraj' logo letter: settle into perched resting state
          state.mode = 'perched';
          state.seekingPerch = false;
          state.perchUntil = now + 1500 + Math.random() * 700; // 1.5s to 2.2s
          state.vx = 0;
          state.vy = 0;
          butterflyEl.classList.add('is-perched');
        } else {
          if (!state.seekingPerch && dist < 75) {
            pickWaypoint(220);
          }

          const isFleeing = state.mode === 'fleeing';
          const maxSpeed = isFleeing ? 430 : state.seekingPerch ? 135 : 125;
          const steerForce = isFleeing ? 9.5 : state.seekingPerch ? 4.2 : 2.8;

          // Organic curved weave perpendicular to steering vector (tightens when landing)
          const t = now / 1000;
          const normX = dist > 1 ? dx / dist : 1;
          const normY = dist > 1 ? dy / dist : 0;
          const weave = (isFleeing || state.seekingPerch) ? 0 : Math.sin(t * 2.1) * 42;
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
        }
      } else if (state.mode === 'perched') {
        const coords = getPerchTargetCoords(state.perchSpot);
        if (!coords || currentActiveIndex !== 0 || now >= state.perchUntil) {
          // Take off gracefully after resting (or if Hero scrolled out of view)
          butterflyEl.classList.remove('is-perched');
          state.mode = 'flying';
          state.vx = (Math.random() - 0.5) * 140;
          state.vy = -85;
          scheduleNextPerch(now);
          pickWaypoint(220);
        } else {
          // Stay gently anchored to the letter's floating contour & settle tilt
          state.x += (coords.x - state.x) * Math.min(1, 10 * dt);
          state.y += (coords.y - state.y) * Math.min(1, 10 * dt);
          state.headingDeg += (state.perchSpot.tilt - state.headingDeg) * Math.min(1, 7 * dt);

          butterflyEl.style.opacity = '1';
          butterflyEl.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) rotate(${state.headingDeg.toFixed(1)}deg)`;
        }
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
  const bonfireCanvasEl = document.getElementById('bonfireCanvas');
  const winterCharImgEl = document.getElementById('winterCharImg');
  const fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  function initCustomCursor() {
    if (!customCursor || !customCursorLabel) return;

    const cursorPos = { x: -100, y: -100, targetX: -100, targetY: -100 };
    let cursorRafId = null;
    let cursorVisible = false;
    let hoveredInteractive = false;
    let lastStateKey = '';

    const INTERACTIVE_SELECTOR = 'a, button, .creator-card, .package-card, .contact-btn, .dot-btn';

    function setCursorMode(mode, labelText) {
      const nextKey = `${mode}:${labelText}`;
      if (nextKey === lastStateKey) return;
      lastStateKey = nextKey;

      customCursor.classList.remove('is-catch', 'is-logo-3d', 'is-extinguish', 'is-poke', 'is-interactive');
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
        } else if (winterCharImgEl && winterCharImgEl.matches(':hover')) {
          setCursorMode('is-poke', 'POKE');
        } else if (bonfireCanvasEl && bonfireCanvasEl.matches(':hover')) {
          setCursorMode('is-extinguish', 'EXTINGUISH');
        } else if (heroLogoPng && heroLogoPng.matches(':hover')) {
          setCursorMode('is-logo-3d', '3D');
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

    creatorCards.forEach((card) => {
      const inner = card.querySelector('.card-inner');
      if (inner) {
        tiltPairs.push({ trigger: card, target: inner, maxTilt: 6 });
      }
    });

    document.querySelectorAll('.package-card').forEach((card) => {
      tiltPairs.push({ trigger: card, target: card, maxTilt: 6 });
    });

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
     10. HARDWARE-ACCELERATED WINTER CANVAS: SNOWFALL + CLICK ICE CRACKS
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
    const CRACK_HOLD_MS = 1300;
    const CRACK_FADE_MS = 800;
    const CRACK_TOTAL_MS = CRACK_HOLD_MS + CRACK_FADE_MS;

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

    const activeCracks = [];
    const iceShards = [];
    let lastCrackTime = 0;

    function createProceduralCrack(cx, cy, now) {
      const rayCount = 7 + Math.floor(Math.random() * 4); // 7 to 10 primary fracture lines
      const primaryRays = [];
      const subBranches = [];
      const angleStep = (Math.PI * 2) / rayCount;

      for (let i = 0; i < rayCount; i++) {
        const baseAngle = i * angleStep + (Math.random() - 0.5) * angleStep * 0.55;
        const maxRadius = 55 + Math.random() * 60; // 55px to 115px
        const segCount = 4 + Math.floor(Math.random() * 2);
        const pts = [{ x: cx, y: cy }];

        let curAngle = baseAngle;
        let curDist = 0;

        for (let s = 1; s <= segCount; s++) {
          curDist = (maxRadius * s) / segCount;
          curAngle += (Math.random() - 0.5) * 0.42; // Jagged angular kink
          const px = cx + Math.cos(curAngle) * curDist;
          const py = cy + Math.sin(curAngle) * curDist;
          pts.push({ x: px, y: py });
        }

        primaryRays.push(pts);

        // 2-3 sharp secondary spider-web branch cracks sprouting along each primary ray
        const branchCount = 2 + Math.floor(Math.random() * 2);
        for (let b = 0; b < branchCount; b++) {
          const anchorIdx = 1 + (b % (pts.length - 1));
          const origin = pts[anchorIdx];
          const side = b % 2 === 0 ? 1 : -1;
          const branchAngle = baseAngle + side * (0.48 + Math.random() * 0.58);
          const branchLen = 16 + Math.random() * 26;
          const midX = origin.x + Math.cos(branchAngle) * (branchLen * 0.55);
          const midY = origin.y + Math.sin(branchAngle) * (branchLen * 0.55);
          const endAngle = branchAngle + (Math.random() - 0.5) * 0.55;
          const endX = midX + Math.cos(endAngle) * (branchLen * 0.55);
          const endY = midY + Math.sin(endAngle) * (branchLen * 0.55);

          subBranches.push([
            { x: origin.x, y: origin.y },
            { x: midX, y: midY },
            { x: endX, y: endY },
          ]);
        }
      }

      // Add subtle angular web links between inner primary vertices
      for (let i = 0; i < primaryRays.length; i++) {
        if (Math.random() < 0.7) {
          const a = primaryRays[i][1];
          const b = primaryRays[(i + 1) % primaryRays.length][1];
          subBranches.push([
            { x: a.x, y: a.y },
            { x: b.x, y: b.y },
          ]);
        }
      }

      activeCracks.push({
        x: cx,
        y: cy,
        createdAt: now,
        primaryRays,
        subBranches,
      });

      // Burst 8 tiny flying ice shard particles
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.45;
        const speed = 1.8 + Math.random() * 3.2;
        iceShards.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.9,
          size: 2.2 + Math.random() * 2.6,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 0,
          maxLife: 480 + Math.random() * 240,
        });
      }
    }

    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && e.target.closest('#showreelModal, #bonfireCanvas, #winterCharImg')) return;

      const now = performance.now();
      if (now - lastCrackTime < 65) return;
      lastCrackTime = now;

      createProceduralCrack(e.clientX, e.clientY, now);
      playIceCrackSnap();
    }, { passive: true });

    let prevTime = performance.now();

    function renderWinterFx(now) {
      const dtMs = Math.min(48, now - prevTime);
      prevTime = now;
      const dtFactor = dtMs / 16.6667;

      ctx.clearRect(0, 0, viewW, viewH);

      // 1. Update & Draw 55 Continuous Snowflakes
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

      // 2. Update & Draw Active Ice Cracks
      for (let i = activeCracks.length - 1; i >= 0; i--) {
        const crack = activeCracks[i];
        const age = now - crack.createdAt;

        if (age >= CRACK_TOTAL_MS) {
          activeCracks.splice(i, 1);
          continue;
        }

        let alpha = 1;
        if (age > CRACK_HOLD_MS) {
          alpha = Math.max(0, 1 - (age - CRACK_HOLD_MS) / CRACK_FADE_MS);
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#38BDF8';

        // Secondary spider-web branch cracks
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        for (let b = 0; b < crack.subBranches.length; b++) {
          const pts = crack.subBranches[b];
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let p = 1; p < pts.length; p++) {
            ctx.lineTo(pts[p].x, pts[p].y);
          }
        }
        ctx.stroke();

        // Primary jagged fracture lines
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let r = 0; r < crack.primaryRays.length; r++) {
          const pts = crack.primaryRays[r];
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let p = 1; p < pts.length; p++) {
            ctx.lineTo(pts[p].x, pts[p].y);
          }
        }
        ctx.stroke();

        // Small bright crystalline impact center
        const centerGrad = ctx.createRadialGradient(crack.x, crack.y, 0, crack.x, crack.y, 11);
        centerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        centerGrad.addColorStop(0.45, 'rgba(186, 230, 253, 0.55)');
        centerGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = centerGrad;
        ctx.beginPath();
        ctx.arc(crack.x, crack.y, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // 3. Update & Draw Flying Ice Shard Particles
      for (let i = iceShards.length - 1; i >= 0; i--) {
        const shard = iceShards[i];
        shard.life += dtMs;
        if (shard.life >= shard.maxLife) {
          iceShards.splice(i, 1);
          continue;
        }

        shard.vy += 0.14 * dtFactor;
        shard.x += shard.vx * dtFactor;
        shard.y += shard.vy * dtFactor;
        shard.rot += shard.vRot * dtFactor;

        const shardAlpha = Math.max(0, 1 - shard.life / shard.maxLife);

        ctx.save();
        ctx.globalAlpha = shardAlpha;
        ctx.translate(shard.x, shard.y);
        ctx.rotate(shard.rot);
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#38BDF8';
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(0, -shard.size);
        ctx.lineTo(shard.size * 0.72, 0);
        ctx.lineTo(0, shard.size * 0.85);
        ctx.lineTo(-shard.size * 0.65, 0.2 * shard.size);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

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


  /* ----------------------------------------------------------------------------
     12. INTERACTIVE PARTICLE BONFIRE CANVAS (#bonfireCanvas)
     ---------------------------------------------------------------------------- */
  function initBonfireCanvas() {
    const sceneEl = document.getElementById('winter-bonfire-scene');
    const charWrapEl = document.getElementById('winterCharWrap');
    const charImgEl = document.getElementById('winterCharImg');
    const charRedMarkEl = document.getElementById('charRedMark');
    const charReactionTextEl = document.getElementById('charReactionText');
    const canvas = document.getElementById('bonfireCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const LOGICAL_W = 165;
    const LOGICAL_H = 185;
    const FIRE_X = 82;
    const FIRE_BASE_Y = 162;
    const RELIGHT_DELAY_MS = 4500;
    const HURT_HEAL_DELAY_MS = 2500;

    let isFireLit = true;
    let isCharHurt = false;
    let relightTimerId = null;
    let hurtTimerId = null;
    let ignitionFlash = 0; // 0..1 spark ignition flash intensity

    // Preload calm & angry character sprites (PNG primary, JPG fallback) so swaps have zero flicker
    let calmCharSrc = 'char.png';
    let angryCharSrc = 'char-angry.png';

    const preloadCalm = new Image();
    preloadCalm.onload = () => {
      calmCharSrc = 'char.png';
    };
    preloadCalm.onerror = () => {
      const calmFallback = new Image();
      calmFallback.onload = () => {
        calmCharSrc = 'char.jpg';
      };
      calmFallback.src = 'char.jpg';
    };
    preloadCalm.src = 'char.png';

    const preloadAngry = new Image();
    preloadAngry.onload = () => {
      angryCharSrc = 'char-angry.png';
    };
    preloadAngry.onerror = () => {
      const angryFallback = new Image();
      angryFallback.onload = () => {
        angryCharSrc = 'char-angry.jpg';
      };
      angryFallback.src = 'char-angry.jpg';
    };
    preloadAngry.src = 'char-angry.png';

    function setCharacterMood(isAngry) {
      if (!charImgEl) return;
      if (isAngry) {
        charImgEl.onerror = () => {
          charImgEl.onerror = null;
          angryCharSrc = 'char-angry.jpg';
          charImgEl.classList.add('is-angry-jpg');
          charImgEl.src = 'char-angry.jpg';
        };
        charImgEl.classList.toggle('is-angry-jpg', angryCharSrc.endsWith('.jpg'));
        charImgEl.src = angryCharSrc;
      } else {
        charImgEl.onerror = () => {
          charImgEl.onerror = null;
          calmCharSrc = 'char.jpg';
          charImgEl.src = 'char.jpg';
        };
        charImgEl.classList.remove('is-angry-jpg');
        charImgEl.src = calmCharSrc;
      }
    }

    function syncBonfireCanvasSize() {
      const rect = canvas.getBoundingClientRect();
      const cssW = rect.width || LOGICAL_W;
      const cssH = rect.height || LOGICAL_H;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      ctx.setTransform((dpr * cssW) / LOGICAL_W, 0, 0, (dpr * cssH) / LOGICAL_H, 0, 0);
    }

    syncBonfireCanvasSize();
    window.addEventListener('resize', syncBonfireCanvasSize, { passive: true });
    if (typeof ResizeObserver === 'function') {
      const bonfireResizeObserver = new ResizeObserver(syncBonfireCanvasSize);
      bonfireResizeObserver.observe(canvas);
    }

    const flames = [];
    const embers = [];
    const smokeWisps = [];

    function spawnFlameParticle(boost = 1) {
      const spreadX = (Math.random() - 0.5) * 34;
      flames.push({
        x: FIRE_X + spreadX,
        y: FIRE_BASE_Y - Math.random() * 8,
        vx: (Math.random() - 0.5) * 0.34 - spreadX * 0.016,
        vy: -(1.45 + Math.random() * 1.55) * boost,
        radius: 13 + Math.random() * 10,
        life: 0,
        maxLife: 28 + Math.random() * 24,
        seed: Math.random() * Math.PI * 2,
      });
    }

    function spawnEmberSpark(speedScale = 1) {
      embers.push({
        x: FIRE_X + (Math.random() - 0.5) * 38,
        y: FIRE_BASE_Y - 12 - Math.random() * 34,
        vx: (Math.random() - 0.5) * 0.65 * speedScale,
        vy: -(0.85 + Math.random() * 1.25) * speedScale,
        size: 1.3 + Math.random() * 1.9,
        life: 0,
        maxLife: 58 + Math.random() * 48,
        seed: Math.random() * Math.PI * 2,
        isGold: Math.random() < 0.48,
      });
    }

    function spawnSmokeWisp(isPuff = false) {
      smokeWisps.push({
        x: FIRE_X + (Math.random() - 0.5) * (isPuff ? 32 : 20),
        y: FIRE_BASE_Y - 4 - Math.random() * 10,
        vx: (Math.random() - 0.5) * (isPuff ? 0.65 : 0.22),
        vy: -(isPuff ? 0.95 + Math.random() * 0.85 : 0.55 + Math.random() * 0.55),
        radius: isPuff ? 9 + Math.random() * 7 : 6 + Math.random() * 5,
        life: 0,
        maxLife: isPuff ? 75 + Math.random() * 35 : 95 + Math.random() * 45,
        seed: Math.random() * Math.PI * 2,
      });
    }

    function extinguishFire() {
      if (!isFireLit) return;
      isFireLit = false;

      if (sceneEl) {
        sceneEl.classList.add('is-freezing-angry');
      }
      if (charReactionTextEl && !isCharHurt) {
        charReactionTextEl.textContent = 'B-B-Brrr! Hey!!';
      }
      setCharacterMood(true);

      // Immediate puff of gray-white smoke and embers
      for (let i = 0; i < 14; i++) {
        spawnSmokeWisp(true);
      }
      playBonfireExtinguishHiss();

      clearTimeout(relightTimerId);
      relightTimerId = setTimeout(relightFire, RELIGHT_DELAY_MS);
    }

    function relightFire() {
      isFireLit = true;
      ignitionFlash = 1;

      if (sceneEl) {
        sceneEl.classList.remove('is-freezing-angry');
      }
      if (!isCharHurt) {
        setCharacterMood(false);
      }

      // Spark ignition burst + rapid flame re-ignition
      for (let i = 0; i < 18; i++) {
        spawnEmberSpark(1.65);
      }
      for (let i = 0; i < 24; i++) {
        spawnFlameParticle(1.22);
      }
    }

    function triggerCharHurt(clientX, clientY) {
      isCharHurt = true;
      setCharacterMood(true);

      if (charRedMarkEl && charWrapEl && typeof clientX === 'number' && typeof clientY === 'number') {
        const wrapRect = charWrapEl.getBoundingClientRect();
        if (wrapRect.width > 0 && wrapRect.height > 0) {
          const markX = Math.max(18, Math.min(wrapRect.width - 18, clientX - wrapRect.left));
          const markY = Math.max(18, Math.min(wrapRect.height - 18, clientY - wrapRect.top));
          charRedMarkEl.style.left = `${markX.toFixed(1)}px`;
          charRedMarkEl.style.top = `${markY.toFixed(1)}px`;
        }
      }

      if (charReactionTextEl) {
        charReactionTextEl.textContent = 'Ouch! Hey!! 💢';
      }

      if (sceneEl) {
        sceneEl.classList.remove('is-hurt-flinch');
        void sceneEl.offsetWidth; // Force reflow so repeated pokes re-trigger flinch
        sceneEl.classList.add('is-hurt', 'is-hurt-flinch');
      }

      playCharPokeBonk();

      clearTimeout(hurtTimerId);
      hurtTimerId = setTimeout(() => {
        isCharHurt = false;
        if (sceneEl) {
          sceneEl.classList.remove('is-hurt', 'is-hurt-flinch');
        }
        if (isFireLit) {
          setCharacterMood(false);
        } else if (charReactionTextEl) {
          charReactionTextEl.textContent = 'B-B-Brrr! Hey!!';
        }
      }, HURT_HEAL_DELAY_MS);
    }

    if (charImgEl) {
      charImgEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.stopPropagation();
        triggerCharHurt(e.clientX, e.clientY);
      });
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.stopPropagation();
      if (isFireLit) {
        extinguishFire();
      }
    });

    // Seed initial plasma flames so fire is roaring from frame 1
    for (let i = 0; i < 34; i++) {
      spawnFlameParticle();
      const p = flames[flames.length - 1];
      p.life = Math.random() * p.maxLife * 0.8;
      p.y += p.vy * p.life;
    }

    function drawCrossedLogs(now) {
      const pulse = 0.75 + Math.sin(now * 0.008) * 0.25;
      const heatScale = isFireLit ? 1 : 0.36;

      // Circular base glow under wood (warmer when lit, faint smoldering glow when out)
      const baseGlow = ctx.createRadialGradient(FIRE_X, FIRE_BASE_Y + 4, 3, FIRE_X, FIRE_BASE_Y + 4, 46);
      baseGlow.addColorStop(0, `rgba(251, 146, 60, ${(0.52 * pulse * heatScale).toFixed(2)})`);
      baseGlow.addColorStop(0.55, `rgba(220, 38, 38, ${(0.28 * pulse * (isFireLit ? 1 : 0.6)).toFixed(2)})`);
      baseGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = baseGlow;
      ctx.beginPath();
      ctx.arc(FIRE_X, FIRE_BASE_Y + 4, 46, 0, Math.PI * 2);
      ctx.fill();

      function drawSingleLog(cx, cy, len, thickness, angleRad, fillCol) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angleRad);
        ctx.fillStyle = fillCol;
        ctx.strokeStyle = '#090605';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-len / 2, -thickness / 2, len, thickness, thickness / 2);
        ctx.fill();
        ctx.stroke();

        // Glowing ember seam on wood (turns smoldering crimson-orange when extinguished)
        ctx.strokeStyle = isFireLit
          ? `rgba(251, 146, 60, ${(0.82 * pulse).toFixed(2)})`
          : `rgba(234, 88, 12, ${(0.52 * pulse).toFixed(2)})`;
        ctx.lineWidth = isFireLit ? 1.6 : 1.2;
        ctx.beginPath();
        ctx.moveTo(-len * 0.25, -thickness * 0.22);
        ctx.lineTo(len * 0.25, -thickness * 0.22);
        ctx.stroke();
        ctx.restore();
      }

      // Crossed rustic charred wooden logs scaled to 165x185 canvas
      drawSingleLog(FIRE_X - 3, FIRE_BASE_Y + 6, 72, 11.5, 0.26, '#261710');
      drawSingleLog(FIRE_X + 4, FIRE_BASE_Y + 6, 72, 11.5, -0.28, '#1C110C');
      drawSingleLog(FIRE_X, FIRE_BASE_Y + 10, 56, 10, 0.04, '#2E1C13');

      // Glowing hot coals at the base (remain subtly visible while smoldering)
      const coals = [
        { x: FIRE_X - 12, y: FIRE_BASE_Y + 9, r: 3.0, c: isFireLit ? '#F97316' : '#DC2626' },
        { x: FIRE_X + 1,  y: FIRE_BASE_Y + 10, r: 3.4, c: isFireLit ? '#FACC15' : '#EA580C' },
        { x: FIRE_X + 13, y: FIRE_BASE_Y + 8, r: 2.6, c: '#EA580C' },
        { x: FIRE_X - 4,  y: FIRE_BASE_Y + 5, r: 2.4, c: isFireLit ? '#FEF08A' : '#F97316' },
      ];
      for (let i = 0; i < coals.length; i++) {
        const coal = coals[i];
        ctx.fillStyle = coal.c;
        ctx.globalAlpha = (isFireLit ? 0.65 : 0.35) + (isFireLit ? 0.35 : 0.22) * Math.sin(now * 0.01 + i * 1.4);
        ctx.beginPath();
        ctx.arc(coal.x, coal.y, coal.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function lerpRGB(c1, c2, t) {
      return [
        Math.round(c1[0] + (c2[0] - c1[0]) * t),
        Math.round(c1[1] + (c2[1] - c1[1]) * t),
        Math.round(c1[2] + (c2[2] - c1[2]) * t),
      ];
    }

    const COL_CORE = [254, 249, 195];   // #FEF9C3
    const COL_GOLD = [250, 204, 21];    // #FACC15
    const COL_ORANGE = [249, 115, 22];  // #F97316
    const COL_RED = [220, 38, 38];      // #DC2626

    let prevTick = performance.now();

    function renderBonfire(now) {
      const dtMs = Math.min(48, now - prevTick);
      prevTick = now;
      const dtFactor = dtMs / 16.6667;

      if (!document.hidden) {
        ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

        // 1. Crossed rustic logs & pulsing hot coals
        drawCrossedLogs(now);

        // 2. Spawn flames & embers ONLY when lit, or curling smoke when extinguished
        if (isFireLit) {
          if (flames.length < 75) {
            for (let i = 0; i < 3; i++) {
              spawnFlameParticle();
            }
          }
          if (embers.length < 22 && Math.random() < 0.28 * dtFactor) {
            spawnEmberSpark();
          }
        } else if (smokeWisps.length < 28 && Math.random() < 0.32 * dtFactor) {
          spawnSmokeWisp(false);
        }

        // 3. Draw rising grayish-white smoke wisps when smoldering
        for (let i = smokeWisps.length - 1; i >= 0; i--) {
          const w = smokeWisps[i];
          w.life += dtFactor;
          if (w.life >= w.maxLife) {
            smokeWisps.splice(i, 1);
            continue;
          }

          const progress = w.life / w.maxLife;
          w.x += (w.vx + Math.sin(now * 0.005 + w.seed + progress * 3.5) * 0.32) * dtFactor;
          w.y += w.vy * dtFactor;

          const curRadius = w.radius + progress * 16;
          const smokeAlpha = Math.sin(Math.min(1, progress) * Math.PI) * 0.34;
          const grad = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, curRadius);
          grad.addColorStop(0, `rgba(226, 232, 240, ${smokeAlpha.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(148, 163, 184, ${(smokeAlpha * 0.55).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(148, 163, 184, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(w.x, w.y, curRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // 4. Composite luminous rising fire flames, ignition flash & flying embers
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        if (ignitionFlash > 0.01) {
          const flashGrad = ctx.createRadialGradient(FIRE_X, FIRE_BASE_Y - 8, 2, FIRE_X, FIRE_BASE_Y - 8, 54);
          flashGrad.addColorStop(0, `rgba(254, 249, 195, ${(0.9 * ignitionFlash).toFixed(2)})`);
          flashGrad.addColorStop(0.4, `rgba(251, 146, 60, ${(0.55 * ignitionFlash).toFixed(2)})`);
          flashGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = flashGrad;
          ctx.beginPath();
          ctx.arc(FIRE_X, FIRE_BASE_Y - 8, 54, 0, Math.PI * 2);
          ctx.fill();
          ignitionFlash = Math.max(0, ignitionFlash - 0.055 * dtFactor);
        }

        for (let i = flames.length - 1; i >= 0; i--) {
          const p = flames[i];
          p.life += dtFactor * (isFireLit ? 1 : 2.6); // Fade quickly if extinguished
          if (p.life >= p.maxLife) {
            flames.splice(i, 1);
            continue;
          }

          const progress = p.life / p.maxLife;
          const turbX = Math.sin(now * 0.012 + p.seed + progress * 4) * 0.32;
          p.vx += ((FIRE_X - p.x) * 0.004 + turbX * 0.14) * dtFactor;
          p.x += p.vx * dtFactor;
          p.y += p.vy * dtFactor;

          const curRadius = Math.max(1.2, p.radius * (1 - progress * 0.78));
          const alpha = (1 - progress) * 0.56;

          let rgb;
          if (progress < 0.28) {
            rgb = lerpRGB(COL_CORE, COL_GOLD, progress / 0.28);
          } else if (progress < 0.62) {
            rgb = lerpRGB(COL_GOLD, COL_ORANGE, (progress - 0.28) / 0.34);
          } else {
            rgb = lerpRGB(COL_ORANGE, COL_RED, (progress - 0.62) / 0.38);
          }

          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, curRadius);
          grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * 0.48).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, curRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tiny glowing sparks floating up
        for (let i = embers.length - 1; i >= 0; i--) {
          const s = embers[i];
          s.life += dtFactor;
          if (s.life >= s.maxLife) {
            embers.splice(i, 1);
            continue;
          }

          const progress = s.life / s.maxLife;
          s.x += (s.vx + Math.sin(now * 0.008 + s.seed) * 0.26) * dtFactor;
          s.y += s.vy * dtFactor;

          const sparkAlpha = Math.max(0, (1 - progress) * (progress < 0.15 ? progress / 0.15 : 1));
          ctx.fillStyle = s.isGold
            ? `rgba(253, 224, 71, ${sparkAlpha.toFixed(2)})`
            : `rgba(251, 146, 60, ${sparkAlpha.toFixed(2)})`;
          ctx.shadowBlur = 5;
          ctx.shadowColor = '#FB923C';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * (1 - progress * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      requestAnimationFrame(renderBonfire);
    }

    requestAnimationFrame(renderBonfire);
  }

  initBonfireCanvas();

})();
