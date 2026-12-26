/* Mahmoud Zain — motion layer for the homepage.

   An intro that clears away, a custom cursor on precise pointers, Lenis
   smooth scrolling and GSAP ScrollTrigger scenes: a pinned hero, the statement
   that builds word by word, the projects grid assembling, and the closing
   block. GSAP and Lenis come from a CDN and every step checks that they
   arrived, so a blocked request leaves the plain page site.js already gives us.
   No build step. Decoration only: the page reads and navigates without it. */

(function () {
  'use strict';

  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Reduced motion: no intro, no cursor, no smooth scroll, no pinning. */
  if (still.matches) return;

  var isHome = !!document.querySelector('.hero');

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var hasGsap = !!(gsap && ST);
  if (hasGsap) {
    try { gsap.registerPlugin(ST); } catch (e) { hasGsap = false; }
  }
  var precise = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- intro: the name, then the card lifts away ---------- */
  function runIntro(done) {
    var seen = false;
    try { seen = sessionStorage.getItem('intro-seen') === '1'; } catch (e) {}
    if (seen) { done(); return; }

    var el = null, finished = false, timer = null;

    function onKey(ev) {
      if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') finish();
    }

    function finish() {
      if (finished) return;
      finished = true;
      if (timer) clearTimeout(timer);
      try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {}
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', finish);
      window.removeEventListener('touchmove', finish);
      if (el) {
        el.classList.add('is-done');
        setTimeout(function () {
          if (el && el.parentNode) el.parentNode.removeChild(el);
        }, 900);
      }
      done();
    }

    try {
      el = document.createElement('div');
      el.className = 'intro';
      el.innerHTML =
        '<div class="intro-inner">' +
          '<p class="intro-name" aria-label="Mahmoud Zain"></p>' +
          '<p class="intro-sub">Data analyst</p>' +
          '<span class="intro-bar"><span></span></span>' +
        '</div>' +
        '<button class="intro-skip" type="button">Skip</button>';

      var name = el.querySelector('.intro-name');
      'Mahmoud Zain'.split('').forEach(function (ch, i) {
        var s = document.createElement('span');
        s.textContent = ch === ' ' ? '\u00a0' : ch;
        s.style.setProperty('--i', i);
        name.appendChild(s);
      });

      document.body.appendChild(el);
      el.querySelector('.intro-skip').addEventListener('click', finish);
      el.addEventListener('click', function (ev) { if (ev.target === el) finish(); });
      document.addEventListener('keydown', onKey);
      window.addEventListener('wheel', finish, { passive: true });
      window.addEventListener('touchmove', finish, { passive: true });
      timer = setTimeout(finish, 2400);
    } catch (e) {
      finish();
    }
  }

  /* ---------- a cursor that follows, grows over anything clickable ---------- */
  function startCursor() {
    if (!precise) return;
    var dot = document.createElement('div');
    var ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    root.classList.add('has-cursor');

    var x = 0, y = 0, rx = 0, ry = 0, seen = false;

    window.addEventListener('pointermove', function (ev) {
      if (ev.pointerType === 'touch') return;
      x = ev.clientX;
      y = ev.clientY;
      if (!seen) {
        seen = true;
        rx = x;
        ry = y;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
      var hot = ev.target && ev.target.closest ? ev.target.closest('a, button, .card') : null;
      ring.classList.toggle('is-hot', !!hot);
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
      seen = false;
    });

    (function loop() {
      window.requestAnimationFrame(loop);
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0) translate(-50%,-50%)';
    })();
  }

  /* ---------- the line under the name that cycles what he works in ---------- */
  function startRoles() {
    var el = document.querySelector('[data-roles]');
    if (!el) return;
    var items = (el.getAttribute('data-roles') || '').split('|').filter(Boolean);
    if (items.length < 2) return;
    var inner = el.querySelector('span') || el;
    var i = 0;
    window.setInterval(function () {
      if (document.hidden) return;
      i = (i + 1) % items.length;
      inner.classList.add('is-out');
      window.setTimeout(function () {
        inner.textContent = items[i];
        inner.classList.remove('is-out');
      }, 280);
    }, 3000);
  }

  /* ---------- Lenis: smooth scrolling that hands its scroll back to ScrollTrigger ---------- */
  function startLenis() {
    var Lenis = window.Lenis;
    if (!Lenis) return null;
    var lenis;
    try {
      lenis = new Lenis({ duration: 1.05, wheelMultiplier: 0.9, touchMultiplier: 1.4, smoothWheel: true });
    } catch (e) {
      return null;
    }
    root.classList.add('lenis-on');
    window.lenis = lenis;
    if (hasGsap) {
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var loop = function (time) { lenis.raf(time); window.requestAnimationFrame(loop); };
      window.requestAnimationFrame(loop);
    }
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.length < 2) return;
      var target = document.querySelector(href);
      if (!target) return;
      ev.preventDefault();
      try { lenis.scrollTo(target, { offset: -70 }); } catch (e) { target.scrollIntoView(); }
    });
    return lenis;
  }

  /* ---------- hero: entrance, then the pin that hands it to the next scene ---------- */
  function caseWork() {
    if (!hasGsap) return;
    var head = document.querySelector('.case-head');
    if (!head) return;
    var bits = head.querySelectorAll('.eyebrow, h1, .lede, .case-actions');
    gsap.from(bits, {
      y: 18, opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.07,
      onComplete: function () { gsap.set(bits, { clearProps: 'transform,opacity' }); }
    });
  }

  function heroWork() {
    if (!hasGsap) return;

    var tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.65 } });
    tl.from('.hero-text .eyebrow', { y: 12, opacity: 0 })
      .from('.hero-text h1', { y: 16, opacity: 0 }, '-=0.45')
      .from('.hero-text .role-cycle', { y: 12, opacity: 0 }, '-=0.5')
      .from('.hero-text .lede', { y: 12, opacity: 0 }, '-=0.45')
      .from('.hero-text .availability', { y: 10, opacity: 0 }, '-=0.42')
      .from('.hero-actions .btn', { y: 10, opacity: 0, stagger: 0.05, duration: 0.5 }, '-=0.42')
      .from('.hero-photo', { scale: 0.965, opacity: 0, duration: 0.75 }, '-=0.55')
      .from('.stats .stat', { y: 14, opacity: 0, stagger: 0.07, duration: 0.5 }, '-=0.45')
      .eventCallback('onComplete', function () {
        gsap.set('.hero-text > *, .hero-actions .btn, .hero-photo, .stats .stat', { clearProps: 'transform,opacity' });
      });

    if (window.matchMedia('(min-width: 900px)').matches) {
      var pin = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: '+=65%',
          pin: true,
          pinSpacing: true,
          scrub: 0.5,
          anticipatePin: 1
        }
      });
      pin.to('.hero-text', { y: -34, opacity: 0.18, ease: 'none' }, 0)
         .to('.hero-photo', { y: -58, scale: 1.05, ease: 'none' }, 0)
         .to('.hero-inner', { letterSpacing: '0.004em', ease: 'none' }, 0);
    }
  }

  /* ---------- the statement: words build as the section is held ---------- */
  function splitWords(el) {
    var lines = Array.prototype.slice.call(el.querySelectorAll('.h2-line'));
    if (!lines.length) lines = [el];
    var out = [];
    lines.forEach(function (line) {
      var words = line.textContent.trim().split(/\s+/);
      line.textContent = '';
      words.forEach(function (w) {
        var outer = document.createElement('span');
        outer.className = 'word';
        var inner = document.createElement('span');
        inner.className = 'word-in';
        inner.textContent = w;
        outer.appendChild(inner);
        line.appendChild(outer);
        line.appendChild(document.createTextNode(' '));
        out.push(inner);
      });
    });
    return out;
  }

  function statementScene() {
    var title = document.querySelector('.statement-title');
    if (!title || !hasGsap) return;

    var words = splitWords(title);
    gsap.set(words, { yPercent: 112, opacity: 0 });

    var pinned = window.matchMedia('(min-width: 900px)').matches;
    gsap.to(words, {
      yPercent: 0,
      opacity: 1,
      ease: 'power2.out',
      stagger: 0.35,
      duration: 1,
      scrollTrigger: {
        trigger: '.statement',
        start: pinned ? 'top top' : 'top 78%',
        end: pinned ? '+=70%' : 'bottom 55%',
        pin: pinned,
        pinSpacing: pinned,
        scrub: 0.6,
        anticipatePin: 1
      }
    });

    /* a failed trigger must never leave the statement invisible */
    window.setTimeout(function () {
      var first = title.querySelector('.word-in');
      if (first && parseFloat(window.getComputedStyle(first).opacity) < 0.05) {
        gsap.set(words, { clearProps: 'transform,opacity' });
      }
    }, 6000);
  }

  /* ---------- headings, the projects grid and the closing block ---------- */
  function scrollWork() {
    if (!hasGsap) return;
    var clean = function (targets) {
      return function () { gsap.set(targets, { clearProps: 'transform,opacity' }); };
    };

    gsap.utils.toArray('main section > h2[data-reveal]').forEach(function (h) {
      gsap.from(h, {
        y: 22, opacity: 0, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        onComplete: clean(h)
      });
    });

    var grid = document.querySelector('#projects .project-grid');
    if (grid) {
      var cards = gsap.utils.toArray('#projects .card');
      gsap.from(cards, {
        y: 40, opacity: 0, scale: 0.975, transformOrigin: '50% 100%',
        duration: 0.7, ease: 'power3.out', stagger: 0.07,
        scrollTrigger: { trigger: grid, start: 'top 84%', once: true },
        onComplete: clean(cards)
      });
    }

    var contact = document.querySelector('#contact');
    if (contact) {
      var rows = contact.querySelectorAll('h2, .contact-row');
      gsap.from(rows, {
        y: 24, opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08,
        scrollTrigger: { trigger: contact, start: 'top 78%', once: true },
        onComplete: clean(rows)
      });
    }

    /* a failed trigger must never leave a heading invisible */
    window.setTimeout(function () {
      gsap.utils.toArray('main section > h2[data-reveal], #projects .card, .contact-row').forEach(function (el) {
        if (parseFloat(window.getComputedStyle(el).opacity) < 0.05) {
          gsap.set(el, { clearProps: 'transform,opacity' });
        }
      });
    }, 6000);
  }


  /* ---------- the one 3D moment: a small field of bars behind the hero photo ---------- */
  function palette3d() {
    var cs = window.getComputedStyle(root);
    var light = root.getAttribute('data-theme') === 'light';
    return {
      bar: (cs.getPropertyValue('--accent') || '#6ea8ff').trim(),
      rim: (cs.getPropertyValue('--accent-2') || '#38bdf8').trim(),
      glow: light ? '#dbe6fb' : '#123a63',
      glowStrength: light ? 0.14 : 0.75,
      rimStrength: light ? 0.45 : 0.9,
      ambient: light ? 1.15 : 0.85,
      key: light ? 1.3 : 1.7,
      bg: (cs.getPropertyValue('--bg') || (light ? '#f7f8fb' : '#08090d')).trim()
    };
  }

  function build(THREE, host) {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    renderer.setClearAlpha(0);
    var canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 90);
    var camBase = { y: 8.2, z: 9.6 };
    camera.position.set(0, camBase.y, camBase.z);
    camera.lookAt(0, 0.2, 0);
    scene.fog = new THREE.Fog(new THREE.Color(palette3d().bg), 12, 24);

    var group = new THREE.Group();
    group.rotation.y = -0.18;
    scene.add(group);

    var N = 8, gap = 1.15, total = N * N;
    var geo = new THREE.BoxGeometry(0.52, 1, 0.52);
    geo.translate(0, 0.5, 0);

    var look = palette3d();
    var mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(look.bar),
      emissive: new THREE.Color(look.glow),
      emissiveIntensity: look.glowStrength,
      roughness: 0.36,
      metalness: 0.05
    });
    var bars = new THREE.InstancedMesh(geo, mat, total);
    bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bars.frustumCulled = false;
    group.add(bars);

    var ambient = new THREE.AmbientLight(0xffffff, look.ambient);
    scene.add(ambient);
    var key = new THREE.DirectionalLight(0xffffff, look.key);
    key.position.set(5, 9, 7);
    scene.add(key);
    var rim = new THREE.DirectionalLight(new THREE.Color(look.rim), look.rimStrength);
    rim.position.set(-7, 4, -5);
    scene.add(rim);

    var dummy = new THREE.Object3D();
    var slots = [];
    for (var i = 0; i < N; i++) {
      for (var j = 0; j < N; j++) {
        slots.push({ x: (i - (N - 1) / 2) * gap, z: (j - (N - 1) / 2) * gap });
      }
    }

    function heightAt(x, z, t) {
      var falloff = 1 - Math.min(0.55, Math.sqrt(x * x + z * z) * 0.06);
      var a = Math.sin(t * 0.5 + x * 0.4 + z * 0.3) * 0.5 + 0.5;
      var b = Math.sin(t * 0.29 - x * 0.2 + z * 0.36) * 0.5 + 0.5;
      return 0.22 + (a * 0.6 + b * 0.4) * 1.5 * falloff;
    }

    var t = 0, px = 0, py = 0, tx = 0, ty = 0, running = false, visible = true, last = 0;

    window.addEventListener('pointermove', function (ev) {
      if (ev.pointerType === 'touch') return;
      tx = (ev.clientX / window.innerWidth - 0.5) * 2;
      ty = (ev.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function frame(now) {
      if (!running) return;
      window.requestAnimationFrame(frame);
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt;

      px += (tx - px) * 0.045;
      py += (ty - py) * 0.045;
      group.rotation.y = -0.18 + px * 0.16;
      group.rotation.x = -0.02 + py * 0.07;

      for (var k = 0; k < total; k++) {
        var slot = slots[k];
        dummy.position.set(slot.x, 0, slot.z);
        dummy.scale.set(1, heightAt(slot.x, slot.z, t), 1);
        dummy.updateMatrix();
        bars.setMatrixAt(k, dummy.matrix);
      }
      bars.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    }

    function sync() {
      var want = visible && !document.hidden && !still.matches;
      if (want && !running) {
        running = true;
        last = 0;
        window.requestAnimationFrame(frame);
      } else if (!want) {
        running = false;
      }
    }

    function size() {
      var w = host.clientWidth;
      var h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function applyLook() {
      var l = palette3d();
      mat.color.set(l.bar);
      mat.emissive.set(l.glow);
      mat.emissiveIntensity = l.glowStrength;
      rim.color.set(l.rim);
      rim.intensity = l.rimStrength;
      ambient.intensity = l.ambient;
      key.intensity = l.key;
      if (scene.fog) scene.fog.color.set(l.bg);
    }

    size();
    window.requestAnimationFrame(size);
    window.setTimeout(size, 250);
    if (window.ResizeObserver) new ResizeObserver(size).observe(host);
    else window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; sync(); }, { threshold: 0 })
        .observe(host);
    }
    document.addEventListener('visibilitychange', sync);
    if (still.addEventListener) still.addEventListener('change', sync);
    if (window.MutationObserver) {
      new MutationObserver(applyLook).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    }

    sync();
    host.classList.add('is-ready');

    /* fade the scene in ourselves: a stalled CSS transition must not leave it at zero */
    var target = root.getAttribute('data-theme') === 'light' ? 0.42 : 0.55;
    var fadeStart = 0;
    (function fade(now) {
      if (!fadeStart) fadeStart = now;
      var p = Math.min(1, (now - fadeStart) / 900);
      host.style.opacity = (target * p).toFixed(3);
      if (p < 1) window.requestAnimationFrame(fade);
    })(0);
  }

  function startScene() {
    var host = document.getElementById('hero-scene');
    if (!host) return;
    if (still.matches) return;
    if (!window.matchMedia('(min-width: 900px)').matches) return;
    var gl = false;
    try {
      var probe = document.createElement('canvas');
      gl = !!(window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl')));
    } catch (e) {}
    if (!gl) return;
    import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js')
      .then(function (THREE) { try { build(THREE, host); } catch (e) {} })
      .catch(function () {});
  }

  /* ---------- go ---------- */
  startLenis();
  startCursor();
  startRoles();

  function startPage() {
    if (isHome) { try { heroWork(); } catch (e) {} }
    else { try { caseWork(); } catch (e) {} }
    try { statementScene(); } catch (e) {}
    try { scrollWork(); } catch (e) {}
    if (isHome) { try { startScene(); } catch (e) {} }
  }

  if (isHome) runIntro(startPage);
  else startPage();
})();
