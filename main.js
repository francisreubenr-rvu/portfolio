(function () {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dark / Mist Light theme toggle
  const themeBtn = document.getElementById('themeToggle');
  const savedTheme = (() => {
    try { return localStorage.getItem('fr-portfolio-theme'); } catch (_) { return null; }
  })();
  const initialTheme = (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';

  function applyTheme(mode) {
    root.dataset.theme = mode;
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(mode === 'light'));
      themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light frosted mode' : 'Switch to dark obsidian mode');
    }
    try { localStorage.setItem('fr-portfolio-theme', mode); } catch (_) {}
  }

  applyTheme(initialTheme);
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  // 2. Native Scroll-Driven Progress Fallback (only when unsupported)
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

  // 3. Native Scroll-Driven Entry Reveal Fallback (only when unsupported)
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
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.scroll-reveal').forEach((el) => revealObs.observe(el));
  }

  // 4. Pointer-reactive frosted glass specular sheen
  document.querySelectorAll('.glass-interactive').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });

  // 5. Project domain filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      projectCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        card.hidden = group !== 'all' && !cats.includes(group);
      });
    });
  });

  // 6. Active navigation indicator
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (sections.length) {
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      }
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach((sec) => spy.observe(sec));
  }

  // 7. One-click copy email
  const copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    const email = copyBtn.dataset.email;
    const label = copyBtn.querySelector('.copy-label');
    let timer = null;
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        if (label) label.textContent = 'Copied email';
      } catch (_) {
        if (label) label.textContent = email;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (label) label.textContent = email;
      }, 2200);
    });
  }

  // 8. Surreal Ethereal Semantic Signal Wavefield Canvas
  const canvas = document.getElementById('signalCanvas');
  if (!canvas || reducedMotion) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let pointerY = 0.5;
  let targetPointerY = 0.5;
  let scrollPhase = 0;
  let rafId = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', (e) => {
    targetPointerY = height > 0 ? e.clientY / height : 0.5;
  }, { passive: true });
  window.addEventListener('scroll', () => {
    scrollPhase = window.scrollY * 0.0016;
  }, { passive: true });

  const waves = [
    { amp: 26, freq: 0.0024, speed: 0.00028, yBase: 0.30, dark: 'rgba(124, 183, 232, 0.14)', light: 'rgba(43, 108, 176, 0.11)' },
    { amp: 34, freq: 0.0019, speed: -0.00022, yBase: 0.46, dark: 'rgba(138, 151, 232, 0.12)', light: 'rgba(72, 84, 168, 0.09)' },
    { amp: 22, freq: 0.0031, speed: 0.00019, yBase: 0.62, dark: 'rgba(199, 139, 156, 0.10)', light: 'rgba(155, 77, 99, 0.08)' },
    { amp: 28, freq: 0.0015, speed: -0.00016, yBase: 0.76, dark: 'rgba(121, 187, 168, 0.09)', light: 'rgba(42, 122, 103, 0.08)' },
  ];

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    pointerY += (targetPointerY - pointerY) * 0.04;
    const isLight = root.dataset.theme === 'light';
    const step = width > 900 ? 18 : 24;

    for (let w = 0; w < waves.length; w++) {
      const wave = waves[w];
      ctx.beginPath();
      const baseY = height * wave.yBase + (pointerY - 0.5) * (18 + w * 8);
      for (let x = 0; x <= width + step; x += step) {
        const envelope = Math.sin((x / width) * Math.PI);
        const y =
          baseY +
          Math.sin(x * wave.freq + now * wave.speed + scrollPhase + w * 1.4) * wave.amp * (0.45 + 0.55 * envelope) +
          Math.cos(x * wave.freq * 0.55 - now * wave.speed * 0.7 + w) * (wave.amp * 0.35);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isLight ? wave.light : wave.dark;
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }

    rafId = requestAnimationFrame(draw);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!rafId) {
      rafId = requestAnimationFrame(draw);
    }
  });

  rafId = requestAnimationFrame(draw);
})();
