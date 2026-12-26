/* Mahmoud Zain — portfolio
   One small script for every page: theme, menu, reading progress, scroll
   reveals, counting stats, the pointer highlight on cards and the hero glow.
   Decoration only. Every reveal is undone if anything here fails, so the page
   always reads. No dependencies, no build step. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.setAttribute('data-motion-ready', '');

  /* ---------- theme ---------- */
  var btn = document.getElementById('theme-toggle');
  function isLight() { return root.getAttribute('data-theme') === 'light'; }
  function syncLabel() {
    if (btn) btn.setAttribute('aria-label', isLight() ? 'Switch to dark theme' : 'Switch to light theme');
  }
  if (btn) {
    btn.addEventListener('click', function () {
      if (isLight()) {
        root.removeAttribute('data-theme');
      } else {
        root.setAttribute('data-theme', 'light');
      }
      try { localStorage.setItem('theme', isLight() ? 'light' : 'dark'); } catch (e) {}
      syncLabel();
    });
    syncLabel();
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canObserve = 'IntersectionObserver' in window;
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var header = document.querySelector('.site-header');

  /* ---------- reading progress and the compact header ---------- */
  var bar = document.querySelector('.read-progress');
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (bar) {
      var max = root.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    if (header) header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  function requestScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScroll);
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();

  /* ---------- reveal on scroll, staggered inside each group ---------- */
  if (canObserve && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0.08 });

    reveals.forEach(function (el) {
      var group = Array.prototype.filter.call(el.parentNode.children, function (sib) {
        return sib.hasAttribute && sib.hasAttribute('data-reveal');
      });
      var i = group.indexOf(el);
      el.style.setProperty('--reveal-delay', Math.min(i < 0 ? 0 : i, 4) * 55 + 'ms');
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* a stuck observer must never leave the page blank */
  function revealVisible() {
    var vh = window.innerHeight || 0;
    reveals.forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      var box = el.getBoundingClientRect();
      if (box.top < vh * 0.98 && box.bottom > 0) el.classList.add('is-in');
    });
  }
  window.addEventListener('load', revealVisible);
  window.setTimeout(revealVisible, 1200);

  /* ---------- numbers count up once, when they come into view ---------- */
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }

  function countUpSimple(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = target + suffix; return; }
    var started = null, done = false;
    function finish() { if (!done) { done = true; el.textContent = target + suffix; } }
    function frame(now) {
      if (done) return;
      if (started === null) started = now;
      var k = Math.min(1, (now - started) / 900);
      el.textContent = Math.round(target * easeOut(k)) + suffix;
      if (k < 1) window.requestAnimationFrame(frame); else finish();
    }
    window.requestAnimationFrame(frame);
    window.setTimeout(finish, 1300);
  }

  /* Any .stat-num with a single number in it: keep the text around the number
     (currency sign, unit, percent) and animate the number itself. Ranges such
     as 1,623-1,644 are left alone because two numbers cannot both count. */
  function parts(text) {
    var m = text.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)([^0-9]*)$/);
    if (!m) return null;
    var raw = m[2];
    var dot = raw.indexOf('.');
    return {
      before: m[1],
      after: m[3],
      value: parseFloat(raw.replace(/,/g, '')),
      decimals: dot < 0 ? 0 : raw.length - dot - 1,
      grouped: raw.indexOf(',') >= 0
    };
  }

  function format(v, p) {
    var s = p.decimals > 0 ? v.toFixed(p.decimals) : String(Math.round(v));
    if (p.grouped) {
      var bits = s.split('.');
      bits[0] = bits[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      s = bits.join('.');
    }
    return p.before + s + p.after;
  }

  function countUpParsed(el) {
    var original = el.textContent;
    var p = parts(original);
    if (!p || !isFinite(p.value) || p.value === 0) return;
    if (reduce) { el.textContent = original; return; }
    var started = null, done = false;
    function finish() { if (!done) { done = true; el.textContent = original; } }
    function frame(now) {
      if (done) return;
      if (started === null) started = now;
      var k = Math.min(1, (now - started) / 750);
      el.textContent = format(p.value * easeOut(k), p);
      if (k < 1) window.requestAnimationFrame(frame); else finish();
    }
    window.requestAnimationFrame(frame);
    window.setTimeout(finish, 1100);
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count], .stat-num'));
  function startCounter(el) {
    if (el.getAttribute('data-count') !== null) countUpSimple(el);
    else countUpParsed(el);
  }
  if (canObserve && !reduce) {
    var ioNum = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          startCounter(entry.target);
          ioNum.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { ioNum.observe(el); });
  } else {
    counters.forEach(function (el) {
      if (el.getAttribute('data-count') !== null) countUpSimple(el);
    });
  }

  /* ---------- cards follow the pointer with a soft highlight ---------- */
  if (!reduce) {
    Array.prototype.forEach.call(document.querySelectorAll('.card'), function (card) {
      card.addEventListener('pointermove', function (ev) {
        if (ev.pointerType === 'touch') return;
        var box = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - box.left) + 'px');
        card.style.setProperty('--my', (ev.clientY - box.top) + 'px');
      }, { passive: true });
    });
  }

  /* ---------- scrollspy for the nav (homepage only) ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-header nav a[href^="#"]'));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var sections = Object.keys(byId).map(function (id) { return document.getElementById(id); })
    .filter(function (el) { return el; });
  if (canObserve && sections.length) {
    var ioNav = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); });
        var link = byId[entry.target.id];
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { ioNav.observe(s); });
  }

  /* ---------- small-screen menu ---------- */
  var nav = document.getElementById('site-nav');
  var navBtn = document.getElementById('nav-toggle');
  function setNav(open) {
    if (!header || !nav || !navBtn) return;
    header.classList.toggle('nav-open', open);
    navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    navBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (nav && navBtn) {
    navBtn.addEventListener('click', function () {
      setNav(!header.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (ev) {
      if (ev.target.tagName === 'A') setNav(false);
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') setNav(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 620) setNav(false);
    });
  }

  /* ---------- hero: a glow that follows the pointer ---------- */
  var hero = document.querySelector('.hero');
  var wantsStill = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (hero) {
    var heroFrame = 0, heroX = 0.62, heroY = 0.4;
    var paintHero = function () {
      heroFrame = 0;
      hero.style.setProperty('--hx', (heroX * 100).toFixed(1) + '%');
      hero.style.setProperty('--hy', (heroY * 100).toFixed(1) + '%');
      hero.style.setProperty('--px', ((heroX - 0.5) * 2).toFixed(3));
      hero.style.setProperty('--py', ((heroY - 0.5) * 2).toFixed(3));
    };
    var heroOk = function (ev) {
      return ev.pointerType !== 'touch' && !wantsStill.matches;
    };
    hero.addEventListener('pointermove', function (ev) {
      if (!heroOk(ev)) return;
      var box = hero.getBoundingClientRect();
      heroX = Math.min(1, Math.max(0, (ev.clientX - box.left) / box.width));
      heroY = Math.min(1, Math.max(0, (ev.clientY - box.top) / box.height));
      hero.classList.add('is-live');
      if (!heroFrame) heroFrame = window.requestAnimationFrame(paintHero);
    }, { passive: true });
    hero.addEventListener('pointerleave', function () {
      hero.classList.remove('is-live');
      hero.style.removeProperty('--px');
      hero.style.removeProperty('--py');
    });
  }
})();
