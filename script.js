/* TrackVid · Portafolio — interacciones del sitio */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Año del pie ---------- */
  var anio = $('#anio');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Barra superior con fondo al hacer scroll ---------- */
  var topbar = $('#topbar');
  var onScroll = function () {
    if (topbar) topbar.classList.toggle('scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  var menuBtn = $('#menuBtn');
  var navLinks = $('#navLinks');
  if (menuBtn && navLinks) {
    var setMenu = function (open) {
      navLinks.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };
    menuBtn.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('open'));
    });
    $$('a', navLinks).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('click', function (e) {
      if (!navLinks.classList.contains('open')) return;
      if (!navLinks.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---------- Animación de aparición al hacer scroll ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Enlace activo según la sección visible ---------- */
  var sections = $$('main section[id]');
  var links = $$('.nav-links a');
  if ('IntersectionObserver' in window && sections.length && links.length) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      var current = null;
      for (var i = 0; i < sections.length; i++) {
        if (visible[sections[i].id]) { current = sections[i].id; break; }
      }
      links.forEach(function (a) {
        var active = current !== null && a.getAttribute('href') === '#' + current;
        a.classList.toggle('active', active);
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Contadores del hero ---------- */
  var counters = $$('[data-count]');
  var animateCount = function (el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null;
    var dur = 1100;
    var done = false;
    /* Respaldo: si el navegador pausa la animación (pestaña oculta, ahorro de batería…), fija el valor final. */
    setTimeout(function () {
      if (!done) { done = true; el.textContent = target + suffix; }
    }, dur + 600);
    var step = function (ts) {
      if (done) return;
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p >= 1) { done = true; el.textContent = target + suffix; }
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && counters.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          co.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ---------- Planes: mensual / anual ---------- */
  var btnM = $('#btnMonthly');
  var btnA = $('#btnAnnual');
  var setBilling = function (mode) {
    var annual = mode === 'anual';
    if (btnM) { btnM.classList.toggle('on', !annual); btnM.setAttribute('aria-pressed', String(!annual)); }
    if (btnA) { btnA.classList.toggle('on', annual); btnA.setAttribute('aria-pressed', String(annual)); }
    $$('.plan').forEach(function (plan) {
      var num = $('.num', plan);
      var billed = $('.billed', plan);
      if (num) num.textContent = num.getAttribute(annual ? 'data-annual' : 'data-monthly');
      if (billed) billed.textContent = billed.getAttribute(annual ? 'data-billed-annual' : 'data-billed-monthly');
    });
  };
  if (btnM) btnM.addEventListener('click', function () { setBilling('mensual'); });
  if (btnA) btnA.addEventListener('click', function () { setBilling('anual'); });
  setBilling('mensual');

  /* ---------- Preguntas frecuentes: solo una abierta a la vez ---------- */
  var faqs = $$('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqs.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });

  /* ---------- Impresión: abrir todas las respuestas y fijar cifras finales ---------- */
  var printOpen = null;
  window.addEventListener('beforeprint', function () {
    printOpen = faqs.map(function (d) { return d.open; });
    faqs.forEach(function (d) { d.open = true; });
    $$('[data-count]').forEach(function (el) {
      el.textContent = (el.getAttribute('data-count') || '') + (el.getAttribute('data-suffix') || '');
    });
  });
  window.addEventListener('afterprint', function () {
    if (!printOpen) return;
    faqs.forEach(function (d, i) { d.open = !!printOpen[i]; });
    printOpen = null;
  });

  /* ---------- Cierre del menú al agrandar la ventana ---------- */
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && navLinks) {
      navLinks.classList.remove('open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
})();
