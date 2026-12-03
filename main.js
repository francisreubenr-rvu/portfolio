(function () {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Sticky Topbar Scrolled State & Mobile Drawer
  const topbar = document.querySelector('.topbar');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function syncTopbar() {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 28);
  }
  syncTopbar();
  window.addEventListener('scroll', syncTopbar, { passive: true });

  if (menuToggle && mobileDrawer) {
    const closeDrawer = (restoreFocus) => {
      if (mobileDrawer.hidden) return;
      mobileDrawer.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
      if (restoreFocus) menuToggle.focus();
    };

    menuToggle.addEventListener('click', () => {
      const opening = mobileDrawer.hidden;
      mobileDrawer.hidden = !opening;
      menuToggle.setAttribute('aria-expanded', String(opening));
      menuToggle.setAttribute('aria-label', opening ? 'Close navigation menu' : 'Open navigation menu');
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) closeDrawer(true);
    });

    document.addEventListener('click', (e) => {
      if (!mobileDrawer.hidden && topbar && !topbar.contains(e.target)) {
        closeDrawer(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && !mobileDrawer.hidden) closeDrawer(false);
    }, { passive: true });
  }

  // 2. Native Scroll Progress Fallback (Only if CSS scroll() is unsupported)
  const progressBar = document.getElementById('scrollProgress');
  if (progressBar && !CSS.supports('animation-timeline', 'scroll()') && !reducedMotion) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  // 3. Native View-Timeline Reveal Fallback (Only if CSS view() is unsupported)
  const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  if (!supportsViewTimeline && !reducedMotion) {
    root.classList.add('js-reveal-ready');
    const revealObs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

    document.querySelectorAll('.scroll-reveal').forEach((el) => revealObs.observe(el));
  }

  // 4. Active Nav Section Highlight (Clears cleanly at Hero, pins Contact at page bottom)
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length) {
    let navRaf = 0;
    const syncNavActive = () => {
      navRaf = 0;
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      let activeHash = null;

      if (scrollY + vh >= docHeight - 36) {
        activeHash = '#' + observedSections[observedSections.length - 1].id;
      } else {
        const triggerY = vh * 0.36;
        for (const sec of observedSections) {
          const top = sec.getBoundingClientRect().top;
          if (top <= triggerY) {
            activeHash = '#' + sec.id;
          }
        }
      }

      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === activeHash));
    };

    const scheduleNavSync = () => {
      if (!navRaf) navRaf = requestAnimationFrame(syncNavActive);
    };

    syncNavActive();
    window.addEventListener('scroll', scheduleNavSync, { passive: true });
    window.addEventListener('resize', scheduleNavSync, { passive: true });
  }

  // 5. Orbital Project Gallery (Reference 3 Interactive Arc + Carbon Ledger Sync)
  const PROJECTS = [
    {
      id: 'emet',
      title: 'EMET',
      badge: 'CyberShield 2026 / 1st Place',
      desc: 'Vulnerability intelligence platform merging Nmap, Nuclei, and Nikto findings into one model, ranked by EPSS and CISA KEV risk with evidence-grounded fixes via a LangChain RAG pipeline.',
      stack: ['Python', 'LangChain', 'RAG'],
      codeUrl: 'https://github.com/francisreubenr-rvu/Emet',
      liveUrl: null
    },
    {
      id: 'shocktwin',
      title: 'ShockTwin',
      badge: 'SAP HackFest 2026',
      desc: 'Supply-chain digital twin: a GraphSAGE link predictor uncovers hidden tier-2 suppliers, simulates cascading disruption shocks, and ranks spare capacity.',
      stack: ['GraphSAGE', 'PyTorch', 'Python'],
      codeUrl: 'https://github.com/francisreubenr-rvu/ShockTwin',
      liveUrl: null
    },
    {
      id: 'signbridge',
      title: 'SignBridge',
      badge: '94.8% Accuracy / <50 ms',
      desc: 'Real-time ASL sign-language recognition across 31 classes from MediaPipe hand landmarks with sliding-window voting, outputting directly to a Raspberry Pi Pico and OLED display.',
      stack: ['MediaPipe', 'RPi Pico', 'OLED'],
      codeUrl: 'https://github.com/francisreubenr-rvu/SignBridge',
      liveUrl: null
    },
    {
      id: 'strings',
      title: 'Strings',
      badge: 'Audio + Vision',
      desc: 'Webcam guitar tutor combining live finger tracking with FFT-chromagram chord recognition, running fully client-side in the browser.',
      stack: ['Next.js', 'MediaPipe', 'FFT'],
      codeUrl: 'https://github.com/francisreubenr-rvu/strings-guitar',
      liveUrl: null
    },
    {
      id: 'verdict',
      title: 'The Verdict Room',
      badge: 'Live Agent',
      desc: 'Turns one purchase query into a sourced verdict: ranked options, evidence links, and a clear sponsored-versus-organic split.',
      stack: ['Next.js', 'Prisma', 'Groq'],
      codeUrl: 'https://github.com/francisreubenr-rvu/verdict-room',
      liveUrl: 'https://verdict-room.vercel.app'
    },
    {
      id: 'quorum',
      title: 'Quorum',
      badge: 'Multi-Agent LLM',
      desc: 'An advisory boardroom of AI agents that argue a decision from opposing angles and surface what you actually need to hear.',
      stack: ['TypeScript', 'Agents'],
      codeUrl: 'https://github.com/francisreubenr-rvu/quorum',
      liveUrl: null
    },
    {
      id: 'suzune',
      title: 'suzune',
      badge: 'Local-First / macOS',
      desc: 'Press a key, speak, get clean text in any app. Fast local-first voice dictation that never leaves the machine.',
      stack: ['Rust', 'Tauri', 'macOS'],
      codeUrl: 'https://github.com/francisreubenr-rvu/suzune',
      liveUrl: null
    },
    {
      id: 'pumps',
      title: 'PUMPS',
      badge: 'Full-Stack / Live',
      desc: 'Offline-first strength-training app featuring crash-safe workout logging, progress tracking, and a schema-validated AI coaching layer.',
      stack: ['Next.js', 'Supabase'],
      codeUrl: 'https://github.com/francisreubenr-rvu/pumps',
      liveUrl: null
    }
  ];

  const orbitalArc = document.getElementById('orbitalArc');
  const orbitTiles = Array.from(document.querySelectorAll('.orbit-tile'));
  const orbitPrev = document.getElementById('orbitPrev');
  const orbitNext = document.getElementById('orbitNext');
  const ledgerRows = Array.from(document.querySelectorAll('.ledger-row'));
  const orbitalSpotlight = document.getElementById('orbitalSpotlight');
  const spotCounter = document.getElementById('spotCounter');
  const spotBadge = document.getElementById('spotBadge');
  const spotTitle = document.getElementById('spotTitle');
  const spotDesc = document.getElementById('spotDesc');
  const spotStack = document.getElementById('spotStack');
  const spotLinks = document.getElementById('spotLinks');

  let activeProjectIndex = 0;

  function arrowSvg() {
    return '<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3.5 8h9m0 0L8.5 4m4 4-4 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function renderOrbitalPositions() {
    if (!orbitalArc || !orbitTiles.length) return;
    const isDesktopArc = window.innerWidth > 820;
    const total = orbitTiles.length;
    const arcWidth = orbitalArc.clientWidth || 1000;

    // Show 5 symmetric tiles on intermediate widths (821-1159px) and 7 on wide screens
    // so circular prev/next arrows always have clear horizontal separation from outer tiles.
    const compactArc = arcWidth < 1140;
    const maxVisibleDiff = compactArc ? 2 : 3;
    const angleStep = compactArc ? 28 : 26;
    const maxSin = Math.sin((maxVisibleDiff * angleStep * Math.PI) / 180);
    const edgeReserve = compactArc ? 168 : 176;
    const maxSafeRadiusX = Math.max(210, ((arcWidth / 2) - edgeReserve) / maxSin);
    const radiusX = Math.min(compactArc ? 390 : 470, maxSafeRadiusX);
    const radiusY = Math.min(205, Math.max(145, radiusX * 0.44));

    orbitTiles.forEach((tile, idx) => {
      const active = idx === activeProjectIndex;
      tile.classList.toggle('is-active', active);
      tile.setAttribute('aria-selected', String(active));
      tile.tabIndex = active ? 0 : -1;

      if (!isDesktopArc) {
        tile.style.transform = '';
        tile.style.opacity = '';
        tile.style.pointerEvents = '';
        tile.style.zIndex = '';
        return;
      }

      // Shortest signed offset around the ring [-3, +4]
      let diff = idx - activeProjectIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      const absDiff = Math.abs(diff);
      const isHiddenBack = absDiff > maxVisibleDiff;
      const angleDeg = diff * angleStep;
      const angleRad = (angleDeg * Math.PI) / 180;

      const x = Math.sin(angleRad) * radiusX;
      const y = (1 - Math.cos(angleRad)) * radiusY - 82;
      const scale = active ? 1.14 : Math.max(0.76, 1.0 - absDiff * 0.085);
      const opacity = isHiddenBack ? 0 : Math.max(0.45, 1 - absDiff * 0.18);
      const tilt = angleDeg * 0.54;

      tile.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${tilt.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      tile.style.opacity = opacity.toFixed(2);
      tile.style.pointerEvents = isHiddenBack ? 'none' : '';
      tile.style.zIndex = String(20 - absDiff);
    });
  }

  function selectProject(index, scrollTileOnMobile, moveFocus) {
    const total = PROJECTS.length;
    activeProjectIndex = ((index % total) + total) % total;
    const proj = PROJECTS[activeProjectIndex];

    renderOrbitalPositions();

    if (orbitalSpotlight) orbitalSpotlight.setAttribute('aria-labelledby', `tab-${proj.id}`);
    if (spotCounter) spotCounter.textContent = `${String(activeProjectIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (spotBadge) spotBadge.textContent = proj.badge;
    if (spotTitle) spotTitle.textContent = proj.title;
    if (spotDesc) spotDesc.textContent = proj.desc;

    if (spotStack) {
      spotStack.innerHTML = '';
      proj.stack.forEach((item) => {
        const tag = document.createElement('span');
        tag.textContent = item;
        spotStack.appendChild(tag);
      });
    }

    if (spotLinks) {
      spotLinks.innerHTML = '';

      if (proj.liveUrl) {
        const liveAnchor = document.createElement('a');
        liveAnchor.className = 'cta-pill cta-pill-amber';
        liveAnchor.href = proj.liveUrl;
        liveAnchor.target = '_blank';
        liveAnchor.rel = 'noreferrer';
        liveAnchor.innerHTML = `<span>Open Live</span><span class="cta-circle" aria-hidden="true">${arrowSvg()}</span>`;
        spotLinks.appendChild(liveAnchor);
      }

      const codeAnchor = document.createElement('a');
      codeAnchor.className = proj.liveUrl ? 'ghost-pill' : 'cta-pill cta-pill-light';
      codeAnchor.href = proj.codeUrl;
      codeAnchor.target = '_blank';
      codeAnchor.rel = 'noreferrer';
      codeAnchor.innerHTML = proj.liveUrl
        ? 'Inspect Code'
        : `<span>Inspect Code</span><span class="cta-circle" aria-hidden="true">${arrowSvg()}</span>`;
      spotLinks.appendChild(codeAnchor);
    }

    ledgerRows.forEach((row) => {
      row.classList.toggle('is-focused', Number(row.dataset.index) === activeProjectIndex);
    });

    if (moveFocus && orbitTiles[activeProjectIndex]) {
      orbitTiles[activeProjectIndex].focus({ preventScroll: true });
    }

    if (scrollTileOnMobile && window.innerWidth <= 820) {
      const tile = orbitTiles[activeProjectIndex];
      if (tile) tile.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  orbitTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      selectProject(Number(tile.dataset.index), true, false);
    });
  });

  if (orbitPrev) orbitPrev.addEventListener('click', () => selectProject(activeProjectIndex - 1, true, false));
  if (orbitNext) orbitNext.addEventListener('click', () => selectProject(activeProjectIndex + 1, true, false));

  const orbitalTheatre = document.querySelector('.orbital-theatre');
  if (orbitalTheatre) {
    orbitalTheatre.addEventListener('keydown', (e) => {
      const focusInTablist = orbitalArc && orbitalArc.contains(document.activeElement);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectProject(activeProjectIndex + 1, true, focusInTablist);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectProject(activeProjectIndex - 1, true, focusInTablist);
      } else if (e.key === 'Home' && focusInTablist) {
        e.preventDefault();
        selectProject(0, true, true);
      } else if (e.key === 'End' && focusInTablist) {
        e.preventDefault();
        selectProject(PROJECTS.length - 1, true, true);
      }
    });
  }

  document.querySelectorAll('.focus-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.focus);
      selectProject(idx, true, false);
      if (orbitalTheatre) {
        orbitalTheatre.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });

  selectProject(0, false, false);
  window.addEventListener('resize', renderOrbitalPositions, { passive: true });

  // 6. Carbon Archive Domain Filter
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      ledgerRows.forEach((row) => {
        const cats = (row.dataset.category || '').split(' ');
        row.hidden = group !== 'all' && !cats.includes(group);
      });
    });
  });

  // 7. One-Click Email Copy with Resilient Fallback
  const copyBtn = document.getElementById('copyEmail');
  const copyStatus = document.getElementById('copyStatus');
  if (copyBtn) {
    const email = copyBtn.dataset.email;
    const label = copyBtn.querySelector('.copy-label');
    let resetTimer = null;

    const legacyCopy = (text) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    };

    copyBtn.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch (_) {
        copied = false;
      }
      if (!copied) copied = legacyCopy(email);

      if (label) label.textContent = copied ? 'Copied email to clipboard' : `Copy unavailable: ${email}`;
      if (copyStatus) {
        copyStatus.textContent = copied
          ? 'Email copied to clipboard.'
          : `Clipboard access blocked. Email address is ${email}.`;
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (label) label.textContent = email;
        if (copyStatus) copyStatus.textContent = '';
      }, 2800);
    });
  }

  // 8. Reference 1 + 2 Molten-Amber Fluted Solar Column & Horizon Arc Canvas
  const canvas = document.getElementById('solarStage');
  const heroStage = document.querySelector('.hero-stage');
  if (!canvas || !heroStage) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Offscreen layer for mathematically smooth (zero-banding) masked vertical column
  const colCanvas = document.createElement('canvas');
  const colCtx = colCanvas.getContext('2d');

  let w = 0;
  let h = 0;
  let pointerX = 0.56;
  let targetPointerX = 0.56;
  let rafId = null;
  let heroVisible = true;

  function resizeCanvas() {
    const rect = heroStage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    colCanvas.width = Math.max(1, Math.floor(w));
    colCanvas.height = Math.max(1, Math.floor(h));
  }

  function paintSolarFrame(now) {
    const t = now * 0.001;
    pointerX += (targetPointerX - pointerX) * 0.035;

    // Deep warm obsidian base
    ctx.fillStyle = '#080402';
    ctx.fillRect(0, 0, w, h);

    const isMobile = w <= 820;
    const drift = reducedMotion ? 0 : Math.sin(t * 0.42) * 0.018;
    const beamX = w * ((isMobile ? 0.54 : 0.53) + (pointerX - 0.5) * 0.07 + drift);
    const horizonRatio = isMobile ? 0.44 : 0.67;
    const horizonY = h * (horizonRatio + (reducedMotion ? 0 : Math.cos(t * 0.34) * 0.01));
    const colHalfW = isMobile ? Math.min(w * 0.31, 140) : Math.min(w * 0.20, 268);

    // Layer A: Broad radiant solar-vermilion ambient field (Ref 1 + Ref 2 warmth)
    const wash = ctx.createRadialGradient(
      beamX, horizonY * 0.88, 12,
      beamX, horizonY * 0.82, Math.max(w * 0.72, h * 0.78)
    );
    wash.addColorStop(0, 'rgba(255, 146, 38, 0.58)');
    wash.addColorStop(0.28, 'rgba(226, 72, 12, 0.36)');
    wash.addColorStop(0.58, 'rgba(98, 22, 4, 0.16)');
    wash.addColorStop(1, 'rgba(8, 4, 2, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);

    // Layer B: Lower solar eclipse bloom centered at horizon rim
    const flareRadius = isMobile ? Math.min(w * 0.62, 260) : Math.min(w * 0.42, 470);
    const flare = ctx.createRadialGradient(beamX, horizonY, 6, beamX, horizonY, flareRadius);
    flare.addColorStop(0, isMobile ? 'rgba(255, 242, 198, 0.86)' : 'rgba(255, 246, 208, 0.94)');
    flare.addColorStop(0.18, 'rgba(255, 178, 58, 0.72)');
    flare.addColorStop(0.46, 'rgba(230, 82, 12, 0.36)');
    flare.addColorStop(0.76, 'rgba(86, 18, 4, 0.12)');
    flare.addColorStop(1, 'rgba(8, 4, 2, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = flare;
    ctx.fillRect(0, 0, w, h);

    // Layer C: Continuous velvety vertical molten-amber column (Ref 1 silhouette, 0 slice seams)
    if (colCtx) {
      const colLeft = beamX - colHalfW * 1.18;
      const colTotalW = colHalfW * 2.36;
      colCtx.clearRect(0, 0, colCanvas.width, colCanvas.height);
      colCtx.globalCompositeOperation = 'source-over';

      const vGrad = colCtx.createLinearGradient(0, 0, 0, h);
      const hStop = Math.max(0.25, Math.min(0.84, horizonRatio));
      vGrad.addColorStop(0, 'rgba(255, 108, 20, 0)');
      vGrad.addColorStop(Math.max(0.08, hStop * 0.32), 'rgba(182, 52, 8, 0.24)');
      vGrad.addColorStop(Math.max(0.16, hStop * 0.76), 'rgba(255, 126, 24, 0.62)');
      vGrad.addColorStop(hStop, 'rgba(255, 238, 176, 0.86)');
      vGrad.addColorStop(Math.min(0.95, hStop + 0.08), 'rgba(138, 38, 6, 0.22)');
      vGrad.addColorStop(1, 'rgba(12, 5, 2, 0)');
      colCtx.fillStyle = vGrad;
      colCtx.fillRect(colLeft, 0, colTotalW, h);

      // Mask horizontally with one continuous smooth envelope (eliminates all vertical stripe artifacts)
      colCtx.globalCompositeOperation = 'destination-in';
      const hMask = colCtx.createLinearGradient(colLeft, 0, colLeft + colTotalW, 0);
      hMask.addColorStop(0, 'rgba(0, 0, 0, 0)');
      hMask.addColorStop(0.14, 'rgba(0, 0, 0, 0.42)');
      hMask.addColorStop(0.28, 'rgba(0, 0, 0, 0.92)');
      hMask.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
      hMask.addColorStop(0.72, 'rgba(0, 0, 0, 0.92)');
      hMask.addColorStop(0.86, 'rgba(0, 0, 0, 0.42)');
      hMask.addColorStop(1, 'rgba(0, 0, 0, 0)');
      colCtx.fillStyle = hMask;
      colCtx.fillRect(colLeft, 0, colTotalW, h);
      colCtx.globalCompositeOperation = 'source-over';

      ctx.drawImage(colCanvas, 0, 0, w, h);
    }

    // Layer D: Smoothly tapered incandescent curved eclipse horizon rim (no abrupt stroke joint)
    const arcRadius = isMobile ? Math.min(w * 0.56, 250) : Math.min(w * 0.44, 480);
    const arcCenterY = horizonY - arcRadius * 0.86;
    const arcSpanHalf = arcRadius * Math.sin(Math.PI * 0.31);

    const rimOuterGrad = ctx.createLinearGradient(beamX - arcSpanHalf, 0, beamX + arcSpanHalf, 0);
    rimOuterGrad.addColorStop(0, 'rgba(255, 130, 32, 0)');
    rimOuterGrad.addColorStop(0.16, 'rgba(255, 152, 46, 0.52)');
    rimOuterGrad.addColorStop(0.36, 'rgba(255, 206, 112, 0.86)');
    rimOuterGrad.addColorStop(0.5, 'rgba(255, 250, 224, 0.98)');
    rimOuterGrad.addColorStop(0.64, 'rgba(255, 206, 112, 0.86)');
    rimOuterGrad.addColorStop(0.84, 'rgba(255, 152, 46, 0.52)');
    rimOuterGrad.addColorStop(1, 'rgba(255, 130, 32, 0)');

    ctx.beginPath();
    ctx.arc(beamX, arcCenterY, arcRadius, Math.PI * 0.19, Math.PI * 0.81);
    ctx.strokeStyle = rimOuterGrad;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#ff8426';
    ctx.shadowBlur = 32;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(beamX, arcCenterY, arcRadius, Math.PI * 0.24, Math.PI * 0.76);
    ctx.strokeStyle = rimOuterGrad;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#ffd58a';
    ctx.shadowBlur = 16;
    ctx.stroke();

    // Layer E: Three deliberate optical prism glass seams (Ref 1 center & column edges)
    const seams = [
      { x: beamX, alpha: 0.86, width: 1.6 },
      { x: beamX - colHalfW, alpha: 0.56, width: 1.3 },
      { x: beamX + colHalfW, alpha: 0.56, width: 1.3 }
    ];

    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ff9c33';
    seams.forEach((seam) => {
      const lineGrad = ctx.createLinearGradient(0, h * 0.04, 0, h);
      const hStop = Math.max(0.25, Math.min(0.84, horizonRatio));
      lineGrad.addColorStop(0, 'rgba(255, 180, 90, 0)');
      lineGrad.addColorStop(Math.max(0.12, hStop * 0.52), `rgba(255, 194, 110, ${(seam.alpha * 0.55).toFixed(3)})`);
      lineGrad.addColorStop(hStop, `rgba(255, 248, 222, ${seam.alpha})`);
      lineGrad.addColorStop(Math.min(0.96, hStop + 0.2), `rgba(255, 128, 32, ${(seam.alpha * 0.22).toFixed(3)})`);
      lineGrad.addColorStop(1, 'rgba(255, 128, 32, 0)');
      ctx.fillStyle = lineGrad;
      ctx.fillRect(seam.x - seam.width / 2, h * 0.04, seam.width, h * 0.96);
    });
    ctx.restore();
  }

  function loop(now) {
    if (!heroVisible || document.hidden) {
      rafId = null;
      return;
    }
    paintSolarFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  resizeCanvas();
  paintSolarFrame(0);

  window.addEventListener('resize', () => {
    resizeCanvas();
    paintSolarFrame(performance.now());
  }, { passive: true });

  if (!reducedMotion) {
    window.addEventListener('pointermove', (e) => {
      if (w > 0) targetPointerX = e.clientX / w;
    }, { passive: true });

    const heroObs = new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
      if (heroVisible && !rafId && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    }, { threshold: 0.02 });
    heroObs.observe(heroStage);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && heroVisible && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    });

    rafId = requestAnimationFrame(loop);
  }
})();
