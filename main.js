(function () {
  'use strict';

  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Magnetic dock: proximity magnification (port of the Componentry Magnetic Dock)
  var dock = doc.querySelector('.dock');
  if (dock && !reduce) {
    var dockItems = Array.prototype.slice.call(dock.querySelectorAll('.dk'));
    var MAX_SCALE = 1.6;
    var DIST = 130;
    dock.addEventListener('pointermove', function (e) {
      dockItems.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var d = Math.abs(e.clientX - (r.left + r.width / 2));
        var k = Math.max(0, 1 - d / DIST);
        var s = 1 + (MAX_SCALE - 1) * k;
        el.style.transform = 'translateY(' + (-(s - 1) * 12).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
      });
    });
    dock.addEventListener('pointerleave', function () {
      dockItems.forEach(function (el) { el.style.transform = ''; });
    });
  }

  // Dock active section marker
  var dockLinks = dock ? Array.prototype.slice.call(dock.querySelectorAll('.dk')) : [];
  var sections = dockLinks.map(function (a) { return doc.querySelector(a.getAttribute('href')); });
  function markActive() {
    var mid = window.innerHeight * 0.4;
    var current = 0;
    sections.forEach(function (sec, i) {
      if (sec && sec.getBoundingClientRect().top <= mid) current = i;
    });
    dockLinks.forEach(function (a, i) { a.classList.toggle('on', i === current); });
  }

  // Scroll-based velocity marquee (port of Componentry Scroll Based Velocity)
  var tracks = Array.prototype.slice.call(doc.querySelectorAll('.vel')).map(function (el) {
    return { el: el, base: parseFloat(el.getAttribute('data-base')) || 5, pos: 0 };
  });
  var lastY = window.scrollY || 0;
  var lastT = performance.now();
  var smooth = 0;
  var dir = 1;
  function tick(t) {
    var dt = Math.min(64, t - lastT) / 1000 || 0.016;
    lastT = t;
    var y = window.scrollY || doc.documentElement.scrollTop || 0;
    var raw = (y - lastY) / dt;
    lastY = y;
    smooth += (raw - smooth) * Math.min(1, dt * 8);
    var factor = Math.max(-5, Math.min(5, smooth / 200));
    tracks.forEach(function (tr) {
      var half = tr.el.scrollWidth / 2 || 1;
      var sign = tr.base < 0 ? -1 : 1;
      if (factor < -0.05) dir = -1; else if (factor > 0.05) dir = 1;
      var move = Math.abs(tr.base) * 14 * dt * sign;
      if (!reduce) move += move * Math.abs(factor) * (dir === 1 ? 1 : -1) * 0.6;
      tr.pos = (((tr.pos + move) % half) + half) % half;
      tr.el.style.transform = 'translate3d(' + (-tr.pos).toFixed(1) + 'px,0,0)';
    });
    requestAnimationFrame(tick);
  }
  if (tracks.length) requestAnimationFrame(tick);

  // Pinned hero story: scroll progress drives name fill, portrait zoom and the chapter card
  var hs = doc.querySelector('.hs');
  var chapters = Array.prototype.slice.call(doc.querySelectorAll('.ch'));
  var segs = Array.prototype.slice.call(doc.querySelectorAll('.segs i'));
  var current = -1;
  function heroScroll() {
    if (!hs) return;
    var r = hs.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    hs.style.setProperty('--p', p.toFixed(4));
    var idx = Math.min(chapters.length - 1, Math.floor(p * chapters.length));
    if (idx !== current) {
      current = idx;
      chapters.forEach(function (c, i) { c.classList.toggle('on', i === idx); });
      segs.forEach(function (s, i) { s.classList.toggle('on', i <= idx); });
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      heroScroll();
      markActive();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener('resize', function () { heroScroll(); markActive(); });
  heroScroll();
  markActive();

  // Text repel: heading letters spring away from the cursor (port of Componentry Text Repel)
  var RADIUS = 120;
  var STRENGTH = 40;
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    Array.prototype.slice.call(doc.querySelectorAll('.h2')).forEach(function (h) {
      var letters = Array.prototype.slice.call(h.querySelectorAll('.rl'));
      h.addEventListener('pointermove', function (e) {
        letters.forEach(function (s) {
          var b = s.getBoundingClientRect();
          var dx = b.left + b.width / 2 - e.clientX;
          var dy = b.top + b.height / 2 - e.clientY;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < RADIUS && d > 0) {
            var f = Math.pow(1 - d / RADIUS, 2) * STRENGTH;
            s.style.transform = 'translate(' + (dx / d * f).toFixed(1) + 'px,' + (dy / d * f).toFixed(1) + 'px) rotate(' + (dx / d * f * 0.3).toFixed(1) + 'deg)';
          } else if (s.style.transform) {
            s.style.transform = '';
          }
        });
      });
      h.addEventListener('pointerleave', function () {
        letters.forEach(function (s) { s.style.transform = ''; });
      });
    });
  }

  // Hall of Builds filter
  var pills = Array.prototype.slice.call(doc.querySelectorAll('.pill'));
  var cards = Array.prototype.slice.call(doc.querySelectorAll('.card'));
  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      var f = pill.getAttribute('data-filter');
      pills.forEach(function (p) {
        var on = p === pill;
        p.classList.toggle('on', on);
        p.setAttribute('aria-pressed', String(on));
      });
      cards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-cat').split(' ').indexOf(f) > -1;
        card.hidden = !show;
        if (show) {
          card.style.animation = 'none';
          void card.offsetWidth;
          card.style.animation = '';
        }
      });
    });
  });
})();
