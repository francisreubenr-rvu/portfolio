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
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
    };

    menuToggle.addEventListener('click', () => {
      const opening = mobileDrawer.hidden;
      mobileDrawer.hidden = !opening;
      menuToggle.setAttribute('aria-expanded', String(opening));
      menuToggle.setAttribute('aria-label', opening ? 'Close navigation menu' : 'Open navigation menu');
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) closeDrawer();
    });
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

  // 4. Active Nav Section Highlight
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length) {
    const navSpy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const targetHash = '#' + entry.target.id;
          navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === targetHash));
        }
      }
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    observedSections.forEach((sec) => navSpy.observe(sec));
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
    const radiusX = Math.min(470, Math.max(290, arcWidth * 0.41));
    const radiusY = Math.min(205, Math.max(150, arcWidth * 0.175));

    orbitTiles.forEach((tile, idx) => {
      const active = idx === activeProjectIndex;
      tile.classList.toggle('is-active', active);
      tile.setAttribute('aria-selected', String(active));

      if (!isDesktopArc) {
        tile.style.transform = '';
        tile.style.opacity = '';
        tile.style.pointerEvents = '';
        tile.style.zIndex = '';
        tile.tabIndex = 0;
        return;
      }

      // Shortest signed offset around the ring [-3, +4]
      let diff = idx - activeProjectIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      const absDiff = Math.abs(diff);
      const isHiddenBack = absDiff >= 4;
      const angleDeg = diff * 26;
      const angleRad = (angleDeg * Math.PI) / 180;

      const x = Math.sin(angleRad) * radiusX;
      const y = (1 - Math.cos(angleRad)) * radiusY - 82;
      const scale = active ? 1.15 : Math.max(0.76, 1.0 - absDiff * 0.08);
      const opacity = isHiddenBack ? 0 : Math.max(0.42, 1 - absDiff * 0.18);
      const tilt = angleDeg * 0.56;

      tile.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${tilt.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      tile.style.opacity = opacity.toFixed(2);
      tile.style.pointerEvents = isHiddenBack ? 'none' : '';
      tile.tabIndex = isHiddenBack ? -1 : 0;
      tile.style.zIndex = String(20 - absDiff);
    });
  }

  function selectProject(index, scrollTileOnMobile) {
    const total = PROJECTS.length;
    activeProjectIndex = ((index % total) + total) % total;
    const proj = PROJECTS[activeProjectIndex];

    renderOrbitalPositions();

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

    if (scrollTileOnMobile && window.innerWidth <= 820) {
      const tile = orbitTiles[activeProjectIndex];
      if (tile) tile.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  orbitTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      selectProject(Number(tile.dataset.index), true);
    });
  });

  if (orbitPrev) orbitPrev.addEventListener('click', () => selectProject(activeProjectIndex - 1, true));
  if (orbitNext) orbitNext.addEventListener('click', () => selectProject(activeProjectIndex + 1, true));

  const orbitalTheatre = document.querySelector('.orbital-theatre');
  if (orbitalTheatre) {
    orbitalTheatre.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectProject(activeProjectIndex + 1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectProject(activeProjectIndex - 1, true);
      }
    });
  }

  document.querySelectorAll('.focus-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.focus);
      selectProject(idx, true);
      if (orbitalTheatre) {
        orbitalTheatre.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });

  selectProject(0, false);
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

  // 7. One-Click Email Copy
  const copyBtn = document.getElementById('copyEmail');
  const copyStatus = document.getElementById('copyStatus');
  if (copyBtn) {
    const email = copyBtn.dataset.email;
    const label = copyBtn.querySelector('.copy-label');
    let resetTimer = null;

    copyBtn.addEventListener('click', async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(email);
        copied = true;
      } catch (_) {
        copied = false;
      }
      if (label) label.textContent = copied ? 'Copied email to clipboard' : email;
      if (copyStatus) copyStatus.textContent = copied ? 'Email copied to clipboard.' : '';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (label) label.textContent = email;
        if (copyStatus) copyStatus.textContent = '';
      }, 2400);
    });
  }

  // 8. Reference 1 + 2 Molten-Amber Fluted Solar Column & Horizon Arc Canvas
  const canvas = document.getElementById('solarStage');
  const heroStage = document.querySelector('.hero-stage');
  if (!canvas || !heroStage) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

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
  }

  function paintSolarFrame(now) {
    const t = now * 0.001;
    pointerX += (targetPointerX - pointerX) * 0.035;

    // Deep warm obsidian base
    ctx.fillStyle = '#080402';
    ctx.fillRect(0, 0, w, h);

    const drift = reducedMotion ? 0 : Math.sin(t * 0.42) * 0.02;
    const beamX = w * (0.53 + (pointerX - 0.5) * 0.08 + drift);
    const horizonY = h * (0.74 + (reducedMotion ? 0 : Math.cos(t * 0.34) * 0.012));
    const colHalfW = Math.min(w * 0.21, 275);

    // Layer A: Broad radiant solar-vermilion ambient field (Ref 1 + Ref 2 warmth)
    const wash = ctx.createRadialGradient(beamX, horizonY * 0.85, 16, beamX, horizonY * 0.78, Math.max(w * 0.72, h * 0.88));
    wash.addColorStop(0, 'rgba(255, 148, 38, 0.62)');
    wash.addColorStop(0.28, 'rgba(232, 74, 14, 0.40)');
    wash.addColorStop(0.58, 'rgba(104, 24, 4, 0.18)');
    wash.addColorStop(1, 'rgba(8, 4, 2, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);

    // Layer B: Lower solar eclipse bloom radiating beneath the horizon curve
    const flare = ctx.createRadialGradient(beamX, horizonY, 8, beamX, horizonY, Math.min(w * 0.46, 520));
    flare.addColorStop(0, 'rgba(255, 246, 206, 0.96)');
    flare.addColorStop(0.18, 'rgba(255, 184, 62, 0.78)');
    flare.addColorStop(0.45, 'rgba(235, 84, 12, 0.42)');
    flare.addColorStop(0.75, 'rgba(92, 20, 4, 0.14)');
    flare.addColorStop(1, 'rgba(8, 4, 2, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = flare;
    ctx.fillRect(0, 0, w, h);

    // Layer C: Soft-feathered vertical molten-amber light column (Ref 1 signature silhouette)
    const slices = 36;
    const totalColW = colHalfW * 2.15;
    const sliceW = totalColW / slices;
    for (let i = 0; i < slices; i++) {
      const u = (i + 0.5) / slices; // 0..1 across column
      const edgeDist = Math.abs(u - 0.5) * 2; // 0 at center, 1 at edge
      const envelope = Math.pow(Math.max(0, 1 - Math.pow(edgeDist, 3.2)), 1.35);
      const sx = beamX - totalColW / 2 + i * sliceW;

      const vGrad = ctx.createLinearGradient(0, 0, 0, h);
      vGrad.addColorStop(0, 'rgba(255, 110, 20, 0)');
      vGrad.addColorStop(0.22, `rgba(186, 54, 8, ${(0.22 * envelope).toFixed(3)})`);
      vGrad.addColorStop(0.56, `rgba(255, 124, 22, ${(0.56 * envelope).toFixed(3)})`);
      vGrad.addColorStop(0.74, `rgba(255, 236, 168, ${(0.84 * envelope).toFixed(3)})`);
      vGrad.addColorStop(0.81, `rgba(164, 48, 8, ${(0.26 * envelope).toFixed(3)})`);
      vGrad.addColorStop(1, 'rgba(14, 6, 2, 0)');

      ctx.fillStyle = vGrad;
      ctx.fillRect(sx, 0, sliceW + 0.8, h);
    }

    // Layer D: Incandescent curved eclipse horizon arc (Ref 1 luminous rim)
    const arcRadius = Math.min(w * 0.46, 500);
    const arcCenterY = horizonY - arcRadius * 0.86;

    ctx.beginPath();
    ctx.arc(beamX, arcCenterY, arcRadius, Math.PI * 0.19, Math.PI * 0.81);
    ctx.strokeStyle = 'rgba(255, 178, 72, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#ff7b1c';
    ctx.shadowBlur = 34;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(beamX, arcCenterY, arcRadius, Math.PI * 0.34, Math.PI * 0.66);
    ctx.strokeStyle = 'rgba(255, 250, 226, 0.98)';
    ctx.lineWidth = 5;
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 42;
    ctx.stroke();

    // Layer E: Vertical optical prism refraction filaments (Ref 1 center & column boundary seams)
    const seams = [
      { x: beamX, alpha: 0.88, width: 1.8 },
      { x: beamX - colHalfW, alpha: 0.62, width: 1.4 },
      { x: beamX + colHalfW, alpha: 0.62, width: 1.4 }
    ];

    ctx.shadowBlur = 14;
    ctx.shadowColor = '#ff9c33';
    seams.forEach((seam) => {
      const lineGrad = ctx.createLinearGradient(0, h * 0.04, 0, h);
      lineGrad.addColorStop(0, 'rgba(255, 180, 90, 0)');
      lineGrad.addColorStop(0.36, `rgba(255, 194, 110, ${(seam.alpha * 0.6).toFixed(3)})`);
      lineGrad.addColorStop(0.74, `rgba(255, 248, 220, ${seam.alpha})`);
      lineGrad.addColorStop(0.95, `rgba(255, 128, 32, ${(seam.alpha * 0.25).toFixed(3)})`);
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
