(function () {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll progress fallback (only when native CSS scroll-timeline unsupported)
  const scrollRail = document.getElementById('scrollRail');
  if (scrollRail && !CSS.supports('animation-timeline', 'scroll()') && !reducedMotion) {
    const syncRail = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      scrollRail.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', syncRail, { passive: true });
    window.addEventListener('resize', syncRail, { passive: true });
    syncRail();
  }

  // 2. Scroll reveal fallback (only when native CSS view-timeline unsupported)
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)') && !reducedMotion) {
    root.classList.add('js-reveal');
    const revObs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revObs.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => revObs.observe(el));
  }

  // 3. Adaptive Topbar Light/Dark Inversion + Deterministic Scroll-Spy
  const topbar = document.getElementById('topbar');
  const surfaceBands = Array.from(document.querySelectorAll('[data-surface]'));
  const navLinks = Array.from(document.querySelectorAll('.topbar-nav a'));
  const spyTargets = navLinks
    .map((a) => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
    .filter((item) => item.el);

  function updateScrollState() {
    let onDark = false;
    for (const band of surfaceBands) {
      const rect = band.getBoundingClientRect();
      if (rect.top <= 104 && rect.bottom > 44) {
        onDark = band.dataset.surface === 'dark';
      }
    }
    if (topbar) topbar.classList.toggle('on-dark', onDark);

    // Clear active nav when at top hero
    const firstTop = spyTargets.length ? spyTargets[0].el.offsetTop - 160 : 9999;
    let activeHref = null;
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      activeHref = '#contact';
    } else if (window.scrollY >= firstTop) {
      const cursorY = window.scrollY + 180;
      for (const item of spyTargets) {
        if (cursorY >= item.el.offsetTop) activeHref = item.link.getAttribute('href');
      }
    }
    for (const item of spyTargets) {
      item.link.classList.toggle('active', item.link.getAttribute('href') === activeHref);
    }
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', updateScrollState, { passive: true });
  updateScrollState();

  // 4. Fullscreen Charcoal + Lime Menu Overlay
  const menuOpen = document.getElementById('menuOpen');
  const menuClose = document.getElementById('menuClose');
  const menuOverlay = document.getElementById('menuOverlay');
  let lastFocusBeforeMenu = null;

  function setMenu(open) {
    if (!menuOverlay || !menuOpen) return;
    menuOverlay.classList.toggle('open', open);
    menuOverlay.setAttribute('aria-hidden', String(!open));
    menuOpen.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
    if (open) {
      lastFocusBeforeMenu = document.activeElement;
      if (menuClose) menuClose.focus();
    } else if (lastFocusBeforeMenu && typeof lastFocusBeforeMenu.focus === 'function') {
      lastFocusBeforeMenu.focus();
    }
  }

  if (menuOpen) menuOpen.addEventListener('click', () => setMenu(true));
  if (menuClose) menuClose.addEventListener('click', () => setMenu(false));
  document.querySelectorAll('[data-close-menu]').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  // 5. Interactive Hero Telemetry Mode Switch (On Research / In Systems)
  const modeButtons = Array.from(document.querySelectorAll('.mode-tab'));
  const telemetryTag = document.getElementById('telemetryTag');
  const readoutVal1 = document.getElementById('readoutVal1');
  const readoutLbl1 = document.getElementById('readoutLbl1');
  const readoutVal2 = document.getElementById('readoutVal2');
  const readoutLbl2 = document.getElementById('readoutLbl2');
  const telemetryCaption = document.getElementById('telemetryCaption');

  const MODES = {
    research: {
      tag: 'R-PAST / 2026',
      v1: '+2.3 dB',
      l1: 'ROI PSNR Gain',
      v2: '0.032',
      l2: 'Spearman MAE',
      caption: 'Deep JSCC over routed UDP and 60-step latent diffusion benchmarked under a leak-free frozen protocol.',
    },
    systems: {
      tag: 'CYBERSHIELD / EDGE',
      v1: '94.8%',
      l1: 'ASL (<50 ms)',
      v2: '1st',
      l2: 'CyberShield 2026',
      caption: 'EMET RAG vulnerability engine, SignBridge on RPi Pico + OLED, suzune in Rust, and ESP32 digital twins.',
    },
  };

  let activeHeroMode = 'research';
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.mode;
      if (!MODES[m]) return;
      activeHeroMode = m;
      modeButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      const data = MODES[m];
      if (telemetryTag) telemetryTag.textContent = data.tag;
      if (readoutVal1) readoutVal1.textContent = data.v1;
      if (readoutLbl1) readoutLbl1.textContent = data.l1;
      if (readoutVal2) readoutVal2.textContent = data.v2;
      if (readoutLbl2) readoutLbl2.textContent = data.l2;
      if (telemetryCaption) telemetryCaption.textContent = data.caption;
      renderHeroSignal(performance.now());
    });
  });

  // Live SVG Telemetry Waveform inside Hero Card
  const waveMain = document.getElementById('signalWaveMain');
  const waveGhost = document.getElementById('signalWaveGhost');
  const probe = document.getElementById('signalProbe');
  const probeRing = document.getElementById('signalProbeRing');

  function buildWavePath(t, mode, ghost) {
    const pts = [];
    const phase = t * (ghost ? 0.0012 : 0.0018);
    for (let x = 0; x <= 360; x += 6) {
      const env = Math.sin((x / 360) * Math.PI);
      let y;
      if (mode === 'research') {
        const carrier = Math.sin(x * 0.042 + phase) * 44;
        const mod = Math.cos(x * 0.018 - phase * 0.7) * 20;
        const offset = ghost ? 12 : 0;
        y = 114 + (carrier + mod) * (0.35 + 0.65 * env) + offset;
      } else {
        const step = Math.round(Math.sin(x * 0.032 + phase) * 3) * 14;
        const ripple = Math.sin(x * 0.09 - phase * 1.4) * (ghost ? 12 : 6);
        y = 114 + (step + ripple) * (0.4 + 0.6 * env);
      }
      pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function renderHeroSignal(now) {
    if (!waveMain || !waveGhost) return;
    waveMain.setAttribute('d', buildWavePath(now, activeHeroMode, false));
    waveGhost.setAttribute('d', buildWavePath(now, activeHeroMode, true));
    if (probe && probeRing) {
      const px = 180;
      const phase = now * 0.0018;
      const py = activeHeroMode === 'research'
        ? 114 + (Math.sin(px * 0.042 + phase) * 44 + Math.cos(px * 0.018 - phase * 0.7) * 20)
        : 114 + Math.round(Math.sin(px * 0.032 + phase) * 3) * 14 + Math.sin(px * 0.09 - phase * 1.4) * 6;
      probe.setAttribute('cy', py.toFixed(1));
      probeRing.setAttribute('cy', py.toFixed(1));
    }
  }

  renderHeroSignal(0);

  // 6. Organic Wind-Tunnel / Topographic Contour Canvas (Lando off-white line art)
  const topoCanvas = document.getElementById('topoCanvas');
  const topoCtx = topoCanvas ? topoCanvas.getContext('2d') : null;
  let topoW = 0;
  let topoH = 0;
  let mouseNX = 0.5;
  let mouseNY = 0.5;
  let animRaf = null;

  function resizeTopo() {
    if (!topoCanvas || !topoCtx) return;
    const rect = topoCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    topoW = rect.width;
    topoH = rect.height;
    topoCanvas.width = Math.floor(topoW * dpr);
    topoCanvas.height = Math.floor(topoH * dpr);
    topoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawTopo(now) {
    if (!topoCtx || !topoW || !topoH) return;
    topoCtx.clearRect(0, 0, topoW, topoH);
    const lines = 7;
    const t = now * 0.00022;
    for (let i = 0; i < lines; i++) {
      topoCtx.beginPath();
      const baseY = topoH * (0.14 + i * 0.13);
      for (let x = -20; x <= topoW + 20; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.0022 + t + i * 0.85) * (28 + i * 5) +
          Math.cos(x * 0.0011 - t * 0.8 + mouseNX * 1.4) * 22 +
          (mouseNY - 0.5) * (16 + i * 4);
        if (x === -20) topoCtx.moveTo(x, y);
        else topoCtx.lineTo(x, y);
      }
      topoCtx.strokeStyle = i === 3 ? 'rgba(17, 17, 18, 0.12)' : 'rgba(17, 17, 18, 0.065)';
      topoCtx.lineWidth = i === 3 ? 1.3 : 1;
      topoCtx.stroke();
    }
  }

  if (topoCanvas) {
    resizeTopo();
    drawTopo(0);
    window.addEventListener('resize', () => {
      resizeTopo();
      if (reducedMotion) drawTopo(0);
    }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      mouseNX = window.innerWidth ? e.clientX / window.innerWidth : 0.5;
      mouseNY = window.innerHeight ? e.clientY / window.innerHeight : 0.5;
    }, { passive: true });
  }

  function loop(now) {
    if (window.scrollY < window.innerHeight * 1.2) {
      drawTopo(now);
      renderHeroSignal(now);
    }
    animRaf = requestAnimationFrame(loop);
  }

  if (!reducedMotion) {
    animRaf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animRaf) {
        cancelAnimationFrame(animRaf);
        animRaf = null;
      } else if (!document.hidden && !animRaf) {
        animRaf = requestAnimationFrame(loop);
      }
    });
  }

  // 7. Hall of Builds Filter & Interactive Project Detail Modal
  const PROJECTS = {
    emet: {
      kicker: '01 / CyberShield Hackathon 2026 / 1st Place',
      title: 'EMET',
      desc: 'Vulnerability intelligence platform that merges Nmap, Nuclei, and Nikto findings into a unified model, ranks exposures by EPSS and CISA KEV risk, and generates evidence-grounded fixes via a LangChain RAG pipeline.',
      tags: ['Python', 'LangChain', 'RAG', 'EPSS', 'CISA KEV'],
      code: 'https://github.com/francisreubenr-rvu/Emet',
      live: null,
    },
    shocktwin: {
      kicker: '02 / SAP HackFest 2026',
      title: 'ShockTwin',
      desc: 'Supply-chain digital twin powered by a GraphSAGE link predictor that uncovers hidden tier-2 suppliers, simulates cascading disruption shocks, and ranks spare network capacity.',
      tags: ['GraphSAGE', 'PyTorch', 'Python', 'Digital Twin'],
      code: 'https://github.com/francisreubenr-rvu/ShockTwin',
      live: null,
    },
    signbridge: {
      kicker: '03 / Edge ML & Embedded Hardware',
      title: 'SignBridge',
      desc: 'Real-time ASL sign-language recognition achieving 94.8% held-out accuracy across 31 classes at under 50 ms inference from MediaPipe hand landmarks with sliding-window voting and a Raspberry Pi Pico + OLED output path.',
      tags: ['MediaPipe', 'scikit-learn', 'RPi Pico', 'OLED', '<50 ms'],
      code: 'https://github.com/francisreubenr-rvu/SignBridge',
      live: null,
    },
    strings: {
      kicker: '04 / Real-Time Audio + Vision',
      title: 'Strings',
      desc: 'Webcam guitar tutor combining live hand and finger tracking with FFT-chromagram chord recognition, running completely client-side inside the browser.',
      tags: ['Next.js', 'MediaPipe', 'FFT Chromagram', 'Web Audio'],
      code: 'https://github.com/francisreubenr-rvu/strings-guitar',
      live: null,
    },
    verdict: {
      kicker: '05 / LLM Research Agent / Live',
      title: 'The Verdict Room',
      desc: 'Purchase research assistant that turns a single product query into a sourced verdict: ranked options, verifiable evidence links, and a clear sponsored-versus-organic review split.',
      tags: ['Next.js', 'Prisma', 'Groq', 'LLM Agent'],
      code: 'https://github.com/francisreubenr-rvu/verdict-room',
      live: 'https://verdict-room.vercel.app',
    },
    quorum: {
      kicker: '06 / Multi-Agent LLM System',
      title: 'Quorum',
      desc: 'An advisory boardroom of AI agents that argue a decision from competing perspectives and tell you what you need to hear rather than agreeing with your prompt.',
      tags: ['TypeScript', 'Multi-Agent', 'Decision Systems'],
      code: 'https://github.com/francisreubenr-rvu/quorum',
      live: null,
    },
    suzune: {
      kicker: '07 / Local-First macOS Utility',
      title: 'suzune',
      desc: 'Local-first voice dictation for macOS. Press a key, speak, and drop clean text into any application without audio ever leaving the machine.',
      tags: ['Rust', 'Tauri', 'macOS', 'Local-First'],
      code: 'https://github.com/francisreubenr-rvu/suzune',
      live: null,
    },
    pumps: {
      kicker: '08 / Offline-First Full-Stack App',
      title: 'PUMPS',
      desc: 'Offline-first strength-training application with crash-safe workout logging, progression tracking, and a schema-validated AI coaching layer.',
      tags: ['Next.js', 'Supabase', 'Offline-First'],
      code: 'https://github.com/francisreubenr-rvu/pumps',
      live: null,
    },
  };

  const filterBtns = Array.from(document.querySelectorAll('.filter-pill'));
  const buildCards = Array.from(document.querySelectorAll('.build-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      buildCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        card.hidden = f !== 'all' && !cats.includes(f);
      });
    });
  });

  const modal = document.getElementById('buildModal');
  const modalClose = document.getElementById('modalClose');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalTags = document.getElementById('modalTags');
  const modalActions = document.getElementById('modalActions');
  let lastCardFocus = null;

  function openProject(key, triggerEl) {
    const p = PROJECTS[key];
    if (!p || !modal) return;
    lastCardFocus = triggerEl || document.activeElement;
    modalKicker.textContent = p.kicker;
    modalTitle.textContent = p.title;
    modalDesc.textContent = p.desc;

    modalTags.replaceChildren();
    for (const t of p.tags) {
      const s = document.createElement('span');
      s.className = 'modal-tag';
      s.textContent = t;
      modalTags.appendChild(s);
    }

    modalActions.replaceChildren();
    const codeLink = document.createElement('a');
    codeLink.className = 'btn-lime';
    codeLink.href = p.code;
    codeLink.target = '_blank';
    codeLink.rel = 'noreferrer';
    codeLink.innerHTML = '<span>Inspect Code</span><span class="arrow" aria-hidden="true">-&gt;</span>';
    modalActions.appendChild(codeLink);

    if (p.live) {
      const liveLink = document.createElement('a');
      liveLink.className = 'btn-outline btn-outline-dark';
      liveLink.href = p.live;
      liveLink.target = '_blank';
      liveLink.rel = 'noreferrer';
      liveLink.textContent = 'Open Live Demo';
      modalActions.appendChild(liveLink);
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (modalClose) modalClose.focus();
  }

  function closeProject() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastCardFocus && typeof lastCardFocus.focus === 'function') {
      lastCardFocus.focus();
    }
  }

  buildCards.forEach((card) => {
    card.addEventListener('click', () => openProject(card.dataset.project, card));
  });

  if (modalClose) modalClose.addEventListener('click', closeProject);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProject();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && modal.classList.contains('open')) closeProject();
      else if (menuOverlay && menuOverlay.classList.contains('open')) setMenu(false);
    }
  });

  // 8. One-click email copy with legacy fallback + SR announcement
  const copyBtn = document.getElementById('copyEmail');
  const copyLive = document.getElementById('copyLive');
  if (copyBtn) {
    const email = copyBtn.dataset.email;
    let resetTimer = null;

    copyBtn.addEventListener('click', async () => {
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          ok = true;
        }
      } catch (_) {}

      if (!ok) {
        try {
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (_) {}
      }

      const msg = ok ? 'Copied: ' + email : 'Email: ' + email;
      copyBtn.textContent = ok ? 'Copied to clipboard' : email;
      if (copyLive) copyLive.textContent = msg;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.textContent = email;
      }, 2200);
    });
  }

  // 9. Custom Lime Cursor Follower (desktop fine pointer only)
  const cursorDot = document.getElementById('cursorDot');
  if (cursorDot && window.matchMedia('(pointer: fine)').matches && !reducedMotion) {
    let cx = -100;
    let cy = -100;
    let tx = -100;
    let ty = -100;

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursorDot.classList.add('visible');
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      cursorDot.classList.remove('visible');
    });

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => {
        cursorDot.textContent = el.dataset.cursor || '';
        cursorDot.classList.add('expanded');
      });
      el.addEventListener('pointerleave', () => {
        cursorDot.textContent = '';
        cursorDot.classList.remove('expanded');
      });
    });

    function moveCursor() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      const offset = cursorDot.classList.contains('expanded') ? 32 : 6;
      cursorDot.style.transform = `translate(${(cx - offset).toFixed(1)}px, ${(cy - offset).toFixed(1)}px)`;
      requestAnimationFrame(moveCursor);
    }
    requestAnimationFrame(moveCursor);
  }
})();
