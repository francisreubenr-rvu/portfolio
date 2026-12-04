(function () {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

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

  // 2. Slow Flowy Staggered Scroll Reveals + Animated Benchmark Bars
  if (reducedMotion) {
    root.classList.add('no-js-bars');
  } else {
    root.classList.add('js-reveal');
    const revObs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revObs.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -48px 0px' });

    document.querySelectorAll('.reveal').forEach((el) => revObs.observe(el));
  }

  // 3. Smooth Custom-Eased Anchor Glides (unhurried 920ms cubic-in-out flow)
  if (!reducedMotion) {
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let glideRaf = null;

    function glideToY(targetY, duration = 920) {
      if (glideRaf) cancelAnimationFrame(glideRaf);
      const startY = window.scrollY;
      const delta = targetY - startY;
      if (Math.abs(delta) < 4) return;
      const startTime = performance.now();

      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        window.scrollTo(0, startY + delta * easeInOutCubic(progress));
        if (progress < 1) {
          glideRaf = requestAnimationFrame(step);
        } else {
          glideRaf = null;
        }
      }
      glideRaf = requestAnimationFrame(step);
    }

    window.addEventListener('wheel', () => {
      if (glideRaf) { cancelAnimationFrame(glideRaf); glideRaf = null; }
    }, { passive: true });
    window.addEventListener('touchstart', () => {
      if (glideRaf) { cancelAnimationFrame(glideRaf); glideRaf = null; }
    }, { passive: true });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const offset = href === '#top' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - 82);
        glideToY(offset);
        if (history.pushState) history.pushState(null, '', href);
      });
    });
  }

  // 4. Adaptive Topbar Light/Dark Inversion + Compact State + Deterministic Scroll-Spy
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
    if (topbar) {
      topbar.classList.toggle('on-dark', onDark);
      topbar.classList.toggle('scrolled', window.scrollY > 40);
    }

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

  // 5. Fullscreen Navy + Cobalt Menu Overlay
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

  // 5b. Kinetic typography: word-split reveals + rolling button labels
  if (!reducedMotion) {
    const splitTargets = document.querySelectorAll(
      '.hero-title, .section-display, .hall-title, .footer-headline, .manifesto-statement'
    );

    const makeSplitWord = (text, index) => {
      const word = document.createElement('span');
      word.className = 'split-word';
      word.style.setProperty('--w', Math.min(index, 14));
      const inner = document.createElement('span');
      inner.className = 'split-inner';
      inner.textContent = text;
      word.appendChild(inner);
      return word;
    };

    const splitElement = (el) => {
      if (el.dataset.splitDone) return;
      const frag = document.createDocumentFragment();
      let index = 0;

      Array.from(el.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent.split(/\s+/).forEach((word) => {
            if (!word) return;
            frag.appendChild(makeSplitWord(word, index++));
            frag.appendChild(document.createTextNode(' '));
          });
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          if (node.tagName === 'BR') {
            frag.appendChild(document.createElement('br'));
            return;
          }
          const word = document.createElement('span');
          word.className = 'split-word';
          word.style.setProperty('--w', Math.min(index++, 14));
          const inner = document.createElement('span');
          inner.className = 'split-inner';
          inner.appendChild(node.cloneNode(true));
          word.appendChild(inner);
          frag.appendChild(word);
          frag.appendChild(document.createTextNode(' '));
        }
      });

      el.textContent = '';
      el.appendChild(frag);
      el.dataset.splitDone = 'true';
    };

    const splitObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-split-in');
        splitObserver.unobserve(entry.target);
        const words = entry.target.querySelectorAll('.split-word').length;
        setTimeout(() => entry.target.classList.add('split-done'), 1200 + Math.min(words, 14) * 40);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    splitTargets.forEach(splitElement);
    document.documentElement.classList.add('js-split');
    splitTargets.forEach((el) => splitObserver.observe(el));
  }

  document.querySelectorAll('.btn-accent, .btn-outline, .btn-outline-dark').forEach((btn) => {
    if (btn.dataset.rollReady) return;
    const label = btn.querySelector('span:not(.arrow)');
    if (!label || label.children.length) return;
    const text = label.textContent.trim();
    if (!text) return;
    label.dataset.roll = text;
    const inner = document.createElement('span');
    inner.className = 'roll-in';
    inner.textContent = text;
    label.textContent = '';
    label.appendChild(inner);
    btn.dataset.rollReady = 'true';
  });

  // 6. Orbital scene: planets carry the work capsules until scroll releases them
  const orbitButtons = Array.from(document.querySelectorAll('.mode-tab[data-orbit]'));
  const satNodes = Array.from(document.querySelectorAll('.orbit-node[data-sat]'));
  const heroSection = document.getElementById('top');
  const heroScroll = document.getElementById('heroScroll');
  const orbitStage = document.getElementById('heroOrbitStage');
  const portraitSystem = document.getElementById('portraitSystem');
  const planetEls = Array.from(document.querySelectorAll('.orbit-planet[data-planet]'));
  const planetRings = {
    a: document.querySelector('.ring-a'),
    b: document.querySelector('.ring-b'),
    c: document.querySelector('.ring-c'),
  };

  const ORBIT_DATA = {
    research: [
      { idx: '01 / COMMS', metric: '+2.3 dB', title: 'R-PAST Deep JSCC', sub: '24.53 dB at 50% symbol loss over routed UDP', href: '#research-rpast', modal: null },
      { idx: '02 / IEEE PAPER', metric: '0.032 MAE', title: 'Tabular Diffusion', sub: '+20.7% AP over VAE on 29,965 UCI records', href: '#research-diffusion', modal: null },
      { idx: '03 / IOT TWIN', metric: 'ESP32 RC', title: 'Battery Anomaly Chamber', sub: 'Thevenin digital twin + live MQTT telemetry', href: '#research-battery', modal: null },
      { idx: '04 / ISRO SIH', metric: 'SIH26171', title: 'DRISHTI Browser Vision', sub: 'On-device local perception for browser agents', href: '#research-drishti', modal: null },
    ],
    builds: [
      { idx: '01 / 1ST PLACE', metric: 'CYBERSHIELD', title: 'EMET Security RAG', sub: 'Nmap + Nuclei + Nikto ranked by EPSS & CISA KEV', href: '#builds', modal: 'emet' },
      { idx: '02 / EDGE ML', metric: '94.8% <50ms', title: 'SignBridge ASL', sub: '31 classes on MediaPipe + RPi Pico & OLED', href: '#builds', modal: 'signbridge' },
      { idx: '03 / GRAPHSAGE', metric: 'SAP HACKFEST', title: 'ShockTwin', sub: 'Tier-2 supply-chain link predictor & shock twin', href: '#builds', modal: 'shocktwin' },
      { idx: '04 / RUST MACOS', metric: 'LOCAL-FIRST', title: 'suzune Dictation', sub: 'Instant private voice dictation in any macOS app', href: '#builds', modal: 'suzune' },
    ],
  };

  let activeOrbit = 'research';
  let switchTimer = null;

  function applyOrbit(mode) {
    const items = ORBIT_DATA[mode];
    if (!items || mode === activeOrbit) return;
    activeOrbit = mode;
    orbitButtons.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.orbit === mode)));

    const swapContent = () => {
      satNodes.forEach((node, idx) => {
        const item = items[idx];
        if (!item) return;
        node.href = item.href;
        node.dataset.modalKey = item.modal || '';
        const idxEl = node.querySelector('.node-idx');
        const metEl = node.querySelector('.node-metric');
        const titleEl = node.querySelector('.node-title');
        const subEl = node.querySelector('.node-sub');
        if (idxEl) idxEl.textContent = item.idx;
        if (metEl) metEl.textContent = item.metric;
        if (titleEl) titleEl.textContent = item.title;
        if (subEl) subEl.textContent = item.sub;
      });
    };

    if (reducedMotion) {
      swapContent();
      return;
    }

    clearTimeout(switchTimer);
    satNodes.forEach((n) => n.classList.add('switching'));
    switchTimer = setTimeout(() => {
      swapContent();
      satNodes.forEach((n, idx) => {
        setTimeout(() => n.classList.remove('switching'), idx * 55);
      });
    }, 200);
  }

  orbitButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyOrbit(btn.dataset.orbit));
  });

  satNodes.forEach((node) => {
    node.addEventListener('click', (e) => {
      if (node.dataset.modalKey) {
        e.preventDefault();
        openProject(node.dataset.modalKey, node);
      }
    });
  });

  // 6b. Planet geometry: tilted ellipse projection with real depth ordering
  const PLANETS = [
    { el: planetEls[0], ring: 'a', speed: 0.155, phase: 0.55, rx: 0, ry: 0, tilt: 0, x: 0, y: 0 },
    { el: planetEls[1], ring: 'b', speed: -0.205, phase: 2.35, rx: 0, ry: 0, tilt: 0, x: 0, y: 0 },
    { el: planetEls[2], ring: 'a', speed: 0.195, phase: 3.55, rx: 0, ry: 0, tilt: 0, x: 0, y: 0 },
    { el: planetEls[3], ring: 'c', speed: -0.115, phase: 1.1, rx: 0, ry: 0, tilt: 0, x: 0, y: 0 },
  ];

  const cardFade = [1, 1, 1, 1];
  let slots = [];
  let sceneP = 0;
  let sceneReady = false;
  const staticMQ = window.matchMedia('(max-width: 980px)');
  let staticHero = reducedMotion || staticMQ.matches;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smoothstep = (a, b, v) => {
    const t = clamp01((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function measureOrbits() {
    PLANETS.forEach((p) => {
      const ring = planetRings[p.ring];
      if (!ring) return;
      p.rx = ring.offsetWidth / 2;
      p.ry = ring.offsetHeight / 2;
      const raw = getComputedStyle(ring).getPropertyValue('--tilt').trim();
      p.tilt = ((parseFloat(raw) || 0) * Math.PI) / 180;
    });
  }

  function measureSlots() {
    if (!orbitStage) return;
    const w = orbitStage.clientWidth;
    const h = orbitStage.clientHeight;
    const cardW = satNodes[0] ? satNodes[0].offsetWidth : 272;
    const cardH = satNodes[0] ? satNodes[0].offsetHeight : 96;
    const x = Math.max(0, w / 2 - cardW / 2 - 18);
    const y = Math.max(0, h / 2 - cardH / 2 - 16);
    slots = [
      { x: -x, y: -y },
      { x, y: -y },
      { x: -x, y },
      { x, y },
    ];
  }

  function syncHeroMode() {
    staticHero = reducedMotion || staticMQ.matches;
    if (heroSection) heroSection.classList.toggle('hero-static', reducedMotion);
    if (staticHero) {
      satNodes.forEach((n) => {
        n.style.transform = '';
        n.style.opacity = '';
        n.style.visibility = '';
      });
      if (portraitSystem) portraitSystem.style.transform = '';
      if (orbitStage) orbitStage.classList.remove('cards-live');
    }
  }

  function placePlanets(now) {
    const t = now * 0.001;
    for (let i = 0; i < PLANETS.length; i++) {
      const p = PLANETS[i];
      if (!p.el) continue;
      const theta = p.phase + t * p.speed;
      const lx = Math.cos(theta) * p.rx;
      const ly = Math.sin(theta) * p.ry;
      const cosT = Math.cos(p.tilt);
      const sinT = Math.sin(p.tilt);
      p.x = lx * cosT - ly * sinT;
      p.y = lx * sinT + ly * cosT;
      const depth = Math.sin(theta);
      const near = (depth + 1) / 2;
      const scale = 0.76 + 0.36 * near;
      p.el.style.transform = `translate(-50%, -50%) translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      p.el.style.opacity = (0.42 + 0.58 * near).toFixed(3);
      const z = depth > 0 ? '4' : '1';
      if (p.el.style.zIndex !== z) p.el.style.zIndex = z;
    }
  }

  // 6c. Scroll scene: portrait contracts to the axis, capsules fly out of the planets
  function updateScene() {
    if (staticHero || !heroScroll || !orbitStage) return;

    const total = Math.max(1, heroScroll.offsetHeight - window.innerHeight);
    const raw = clamp01(-heroScroll.getBoundingClientRect().top / total);
    if (!sceneReady) {
      sceneP = raw;
      sceneReady = true;
    }
    sceneP += (raw - sceneP) * 0.18;
    if (Math.abs(raw - sceneP) < 0.0004) sceneP = raw;
    const p = sceneP;

    const shrink = smoothstep(0, 0.85, p);
    const systemScale = 1 - 0.45 * shrink;
    if (portraitSystem) {
      portraitSystem.style.transform = `translate3d(0, ${(-12 * shrink).toFixed(2)}px, 0) scale(${systemScale.toFixed(4)})`;
    }

    for (let i = 0; i < satNodes.length; i++) {
      const node = satNodes[i];
      const start = 0.3 + i * 0.06;
      const end = 0.82 + i * 0.035;
      const flight = easeOutCubic(smoothstep(start, end, p));
      const planet = PLANETS[i];
      const ox = planet ? planet.x * systemScale : 0;
      const oy = planet ? planet.y * systemScale - 12 * shrink : 0;
      const slot = slots[i] || { x: 0, y: 0 };
      const x = ox + (slot.x - ox) * flight;
      const y = oy + (slot.y - oy) * flight;
      const cardScale = 0.36 + 0.64 * flight;
      cardFade[i] += ((node.classList.contains('switching') ? 0 : 1) - cardFade[i]) * 0.16;
      const alpha = smoothstep(start, start + 0.2, p) * cardFade[i];
      node.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${cardScale.toFixed(3)})`;
      node.style.opacity = alpha.toFixed(3);
      node.style.visibility = alpha > 0.012 ? 'visible' : 'hidden';
    }

    orbitStage.classList.toggle('cards-live', p > 0.62);
  }

  // 7. Serene Wind-Tunnel Contour Canvas + Smooth Lerp Depth Parallax
  const topoCanvas = document.getElementById('topoCanvas');
  const topoCtx = topoCanvas ? topoCanvas.getContext('2d') : null;
  const portraitFrame = document.getElementById('heroPortraitFrame');
  const watermark = document.querySelector('.hero-watermark');
  let topoW = 0;
  let topoH = 0;
  let mouseNX = 0.5;
  let mouseNY = 0.5;
  let smoothX = 0.5;
  let smoothY = 0.5;
  let smoothScroll = 0;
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
    const t = now * 0.00013;
    for (let i = 0; i < lines; i++) {
      topoCtx.beginPath();
      const baseY = topoH * (0.14 + i * 0.125);
      for (let x = -20; x <= topoW + 20; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.002 + t + i * 0.85) * (24 + i * 5) +
          Math.cos(x * 0.0011 - t * 0.75 + smoothX * 1.2) * 18 +
          (smoothY - 0.5) * (12 + i * 3.5);
        if (x === -20) topoCtx.moveTo(x, y);
        else topoCtx.lineTo(x, y);
      }
      topoCtx.strokeStyle = i === 3 ? 'rgba(95, 134, 255, 0.13)' : 'rgba(238, 243, 252, 0.045)';
      topoCtx.lineWidth = i === 3 ? 1.2 : 1;
      topoCtx.stroke();
    }
  }

  if (topoCanvas) {
    resizeTopo();
    drawTopo(0);
    window.addEventListener('resize', () => {
      resizeTopo();
      syncHeroMode();
      measureOrbits();
      measureSlots();
      if (reducedMotion) drawTopo(0);
    }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      mouseNX = window.innerWidth ? e.clientX / window.innerWidth : 0.5;
      mouseNY = window.innerHeight ? e.clientY / window.innerHeight : 0.5;
    }, { passive: true });
  }

  syncHeroMode();
  measureOrbits();
  measureSlots();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureOrbits();
      measureSlots();
    });
  }

  function loop(now) {
    const heroLimit = heroScroll ? heroScroll.offsetHeight + window.innerHeight * 0.25 : window.innerHeight * 1.4;
    if (window.scrollY < heroLimit) {
      smoothX += (mouseNX - smoothX) * 0.032;
      smoothY += (mouseNY - smoothY) * 0.032;
      smoothScroll += (window.scrollY - smoothScroll) * 0.065;
      drawTopo(now);
      placePlanets(now);
      updateScene();
      if (window.innerWidth > 980) {
        if (portraitFrame) {
          const dx = (smoothX - 0.5) * -9;
          const dy = (smoothY - 0.5) * -6 + smoothScroll * 0.02;
          portraitFrame.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        }
        if (watermark) {
          const wy = smoothScroll * -0.05;
          watermark.style.transform = `translate3d(0, ${wy.toFixed(2)}px, 0)`;
        }
      }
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

  // 7b. Magnetic dock: proximity magnification + active section tracking
  const dock = document.getElementById('magneticDock');
  if (dock) {
    const dockShell = dock.querySelector('.dock-shell');
    const dockItems = Array.from(dock.querySelectorAll('.dock-item'));
    const dockSections = dockItems
      .map((item) => document.querySelector(item.getAttribute('href')))
      .filter(Boolean);
    const DOCK_BASE = 46;
    const DOCK_MAX = 1.55;
    const DOCK_RANGE = 145;
    const dockSprings = dockItems.map(() => ({ s: 1, v: 0 }));
    let dockPointerX = null;
    let dockFocusIndex = -1;
    let dockRaf = null;

    const resetDockSizes = () => {
      dockItems.forEach((item, i) => {
        item.style.width = '';
        const icon = item.querySelector('.dock-icon');
        if (icon) {
          icon.style.width = '';
          icon.style.height = '';
        }
        dockSprings[i].s = 1;
        dockSprings[i].v = 0;
      });
      dockPointerX = null;
      dockFocusIndex = -1;
      if (dockRaf) {
        cancelAnimationFrame(dockRaf);
        dockRaf = null;
      }
    };

    const dockTick = () => {
      dockRaf = null;
      if (window.innerWidth <= 980 || reducedMotion) {
        resetDockSizes();
        return;
      }

      const rects = dockItems.map((item) => item.getBoundingClientRect());
      let moving = false;

      dockItems.forEach((item, i) => {
        const rect = rects[i];
        const center = rect.left + rect.width / 2;
        let target = 1;
        if (dockPointerX !== null) {
          const distance = Math.abs(dockPointerX - center);
          target = 1 + (DOCK_MAX - 1) * Math.max(0, 1 - distance / DOCK_RANGE);
        }
        if (dockFocusIndex === i) target = DOCK_MAX;

        const spring = dockSprings[i];
        spring.v += (target - spring.s) * 0.32;
        spring.v *= 0.62;
        spring.s += spring.v;
        if (Math.abs(target - spring.s) < 0.0015 && Math.abs(spring.v) < 0.0015) {
          spring.s = target;
          spring.v = 0;
        } else {
          moving = true;
        }

        const size = DOCK_BASE * spring.s;
        item.style.width = `${size.toFixed(2)}px`;
        const icon = item.querySelector('.dock-icon');
        if (icon) {
          icon.style.width = `${size.toFixed(2)}px`;
          icon.style.height = `${size.toFixed(2)}px`;
        }
      });

      if (moving) dockRaf = requestAnimationFrame(dockTick);
    };

    const queueDock = () => {
      if (!dockRaf) dockRaf = requestAnimationFrame(dockTick);
    };

    if (!reducedMotion) {
      dockShell.addEventListener('pointermove', (e) => {
        dockPointerX = e.clientX;
        queueDock();
      }, { passive: true });
      dockShell.addEventListener('pointerleave', () => {
        dockPointerX = null;
        queueDock();
      }, { passive: true });
      dockItems.forEach((item, i) => {
        item.addEventListener('focus', () => {
          dockFocusIndex = i;
          queueDock();
        });
        item.addEventListener('blur', () => {
          if (dockFocusIndex === i) {
            dockFocusIndex = -1;
            queueDock();
          }
        });
      });
      window.addEventListener('resize', resetDockSizes, { passive: true });
    }

    const syncDock = () => {
      const heroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight;
      const pastHero = window.scrollY > heroHeight - 160;
      dock.classList.toggle('is-visible', pastHero);
      if (!pastHero) return;

      const probe = window.scrollY + window.innerHeight * 0.45;
      let activeHref = '';
      dockSections.forEach((section) => {
        if (section.offsetTop <= probe) activeHref = `#${section.id}`;
      });

      dockItems.forEach((item) => {
        const isActive = item.getAttribute('href') === activeHref;
        item.classList.toggle('is-active', isActive);
        if (isActive) item.setAttribute('aria-current', 'true');
        else item.removeAttribute('aria-current');
      });
    };

    window.addEventListener('scroll', syncDock, { passive: true });
    window.addEventListener('resize', syncDock, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncDock);
    syncDock();
  }

  // 7c. Scroll-velocity marquee (Componentry scroll-based-velocity port)
  const marquee = document.querySelector('.impact-marquee');
  const marqueeTrack = marquee ? marquee.querySelector('.impact-marquee-track') : null;
  if (marquee && marqueeTrack && !reducedMotion) {
    marqueeTrack.style.animation = 'none';
    let marqueeX = 0;
    let marqueeHalf = 0;
    let marqueeRaf = null;
    let marqueeInView = false;
    let marqueePaused = false;
    let marqueeVelocity = 0;
    let marqueeLastY = window.scrollY;
    let marqueeLastT = performance.now();

    const measureMarquee = () => {
      marqueeHalf = marqueeTrack.scrollWidth / 2;
    };

    const marqueeTick = (now) => {
      marqueeRaf = null;
      if (!marqueeInView || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - marqueeLastT) / 1000));
      const y = window.scrollY;
      const rawVelocity = (y - marqueeLastY) / dt;
      marqueeLastY = y;
      marqueeLastT = now;
      marqueeVelocity += (rawVelocity - marqueeVelocity) * 0.12;
      if (Math.abs(marqueeVelocity) < 1) marqueeVelocity = 0;

      const base = 70;
      const boost = Math.max(-420, Math.min(680, marqueeVelocity * 0.38));
      const speed = marqueePaused ? 0 : base + boost;
      marqueeX -= speed * dt;

      if (marqueeHalf > 0) {
        while (marqueeX <= -marqueeHalf) marqueeX += marqueeHalf;
        while (marqueeX > 0) marqueeX -= marqueeHalf;
      }

      marqueeTrack.style.transform = `translate3d(${marqueeX.toFixed(2)}px, 0, 0)`;
      marqueeRaf = requestAnimationFrame(marqueeTick);
    };

    const startMarquee = () => {
      if (!marqueeRaf && marqueeInView && !document.hidden) {
        marqueeLastY = window.scrollY;
        marqueeLastT = performance.now();
        marqueeRaf = requestAnimationFrame(marqueeTick);
      }
    };

    const marqueeObserver = new IntersectionObserver((entries) => {
      marqueeInView = entries[0] ? entries[0].isIntersecting : false;
      if (marqueeInView) startMarquee();
      else if (marqueeRaf) {
        cancelAnimationFrame(marqueeRaf);
        marqueeRaf = null;
      }
    }, { threshold: 0 });
    marqueeObserver.observe(marquee);

    marquee.addEventListener('pointerenter', () => { marqueePaused = true; });
    marquee.addEventListener('pointerleave', () => { marqueePaused = false; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (marqueeRaf) {
          cancelAnimationFrame(marqueeRaf);
          marqueeRaf = null;
        }
      } else {
        startMarquee();
      }
    });
    window.addEventListener('resize', measureMarquee, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureMarquee);
    measureMarquee();
  }

  // 8. Subtle Magnetic Hover on Primary Cobalt CTAs (desktop fine pointer only)
  if (finePointer && !reducedMotion) {
    document.querySelectorAll('.btn-accent').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 6;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 4;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - 2).toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 9. Interactive Footer Pointer Atmosphere + Live Bengaluru IST Clock
  const footerPanel = document.getElementById('footerPanel');
  if (footerPanel && finePointer && !reducedMotion) {
    footerPanel.addEventListener('pointermove', (e) => {
      const r = footerPanel.getBoundingClientRect();
      footerPanel.style.setProperty('--fx', (e.clientX - r.left) + 'px');
      footerPanel.style.setProperty('--fy', (e.clientY - r.top) + 'px');
    });
  }

  const blrClock = document.getElementById('blrClock');
  if (blrClock) {
    const updateClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        blrClock.textContent = `BLR ${fmt} IST`;
      } catch (_) {
        blrClock.textContent = 'Bengaluru, IN';
      }
    };
    updateClock();
    setInterval(updateClock, 30000);
  }

  // 10. Silent Live GitHub Public Repo Sync (graceful fallback to static 28)
  const repoCountLive = document.getElementById('repoCountLive');
  if (repoCountLive && typeof fetch === 'function') {
    fetch('https://api.github.com/users/francisreubenr-rvu')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.public_repos === 'number' && data.public_repos > 0) {
          repoCountLive.textContent = String(data.public_repos);
        }
      })
      .catch(() => {});
  }

  // 11. Hall of Builds Filter & Interactive Project Detail Modal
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
    codeLink.className = 'btn-accent';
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

  // 12. One-click email copy with legacy fallback + SR announcement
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

  // 13. Smooth Damped Accent Cursor Follower (desktop fine pointer only)
  const cursorDot = document.getElementById('cursorDot');
  if (cursorDot && finePointer && !reducedMotion) {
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
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      const offset = cursorDot.classList.contains('expanded') ? 32 : 6;
      cursorDot.style.transform = `translate3d(${(cx - offset).toFixed(1)}px, ${(cy - offset).toFixed(1)}px, 0)`;
      requestAnimationFrame(moveCursor);
    }
    requestAnimationFrame(moveCursor);
  }
})();
