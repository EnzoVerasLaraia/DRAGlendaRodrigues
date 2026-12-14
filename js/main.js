/* Dra. Glenda Rodrigues | Implantes em Brasília */
(function () {
  'use strict';

  var WHATSAPP = '5561982092676';
  var DEFAULT_MSG = 'Olá, Dra. Glenda! Vim pelo site e gostaria de agendar uma avaliação.';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* ---------- Links de WhatsApp com mensagem pronta ---------- */
  each(document.querySelectorAll('[data-wa]'), function (a) {
    var msg = a.getAttribute('data-wa') || DEFAULT_MSG;
    a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', function () {
      // Pronto para Google Tag Manager / GA4 / Meta Pixel
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'whatsapp_click', wa_origin: a.id || a.className, wa_message: msg });
      if (typeof window.fbq === 'function') window.fbq('track', 'Contact');
    });
  });

  /* ---------- Entrada do hero (GSAP, uma única vez) ---------- */
  function introDone() { root.classList.add('intro-done'); }

  function runIntro() {
    var gsap = window.gsap;
    if (!gsap || reduceMotion) { introDone(); return; }

    var title = document.querySelector('[data-split]');
    var lines = title ? title.querySelectorAll('.hero__line') : [];
    var frame = document.querySelector('.portrait__frame');
    var img = frame && frame.querySelector('img');
    var intros = document.querySelectorAll('.hero [data-intro]:not(.portrait__plate)');
    var plate = document.querySelector('.portrait__plate');
    var ruleLine = document.querySelector('.hero__rule');

    var targets = lines;
    if (window.SplitText && lines.length) {
      gsap.registerPlugin(window.SplitText);
      var split = window.SplitText.create(lines, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
      targets = split.lines;
    }

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: function () { gsap.set([frame, img], { clearProps: 'clipPath,transform' }); } });

    tl.set(title, { opacity: 1 })
      .fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4 }, 0)
      .fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.8 }, 0)
      .fromTo(targets, { yPercent: 105 }, { yPercent: 0, duration: 1.2, stagger: 0.12 }, 0.15)
      .fromTo(intros, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.55)
      .fromTo(plate, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 1 }, 0.9);

    if (ruleLine) tl.fromTo(ruleLine, { scaleX: 0 }, { scaleX: 1, duration: 1.2 }, 0.9);

    // O CSS deixa de esconder; o GSAP já aplicou os estados iniciais
    introDone();
    root.classList.add('intro-gsap');
  }

  // Espera as fontes (para dividir as linhas certo), mas no máximo 900 ms
  var started = false;
  function startIntro() {
    if (started) return;
    started = true;
    runIntro();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(startIntro, startIntro);
  setTimeout(startIntro, 900);

  /* ---------- Header ---------- */
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 12); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu no celular ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Fechar menu' : 'Abrir menu';
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Situações: escolher troca a foto e abre o tratamento ---------- */
  var cases = document.querySelector('[data-cases]');
  if (cases) {
    var items = cases.querySelectorAll('.case');
    var imgs = cases.querySelectorAll('[data-case-img]');
    var mobile = window.matchMedia('(max-width: 960px)');

    var open = function (index, userAction) {
      each(items, function (item, i) {
        var isOpen = i === index;
        item.classList.toggle('is-open', isOpen);
        item.querySelector('.case__toggle').setAttribute('aria-expanded', String(isOpen));
      });
      each(imgs, function (im) { im.classList.toggle('is-active', +im.getAttribute('data-case-img') === index); });

      // No celular, mantém o item aberto à vista
      if (userAction && mobile.matches) {
        var item = items[index];
        setTimeout(function () {
          var top = item.getBoundingClientRect().top;
          if (top < 70 || top > window.innerHeight * 0.6) {
            window.scrollTo({ top: window.scrollY + top - 80, behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        }, 320);
      }
    };

    each(items, function (item, i) {
      var btn = item.querySelector('.case__toggle');
      btn.addEventListener('click', function () {
        if (item.classList.contains('is-open') && mobile.matches) {
          item.classList.remove('is-open');
          btn.setAttribute('aria-expanded', 'false');
          return;
        }
        open(i, true);
      });
    });
  }

  /* ---------- Botão fixo de WhatsApp ---------- */
  var dock = document.querySelector('.wa-dock');
  var heroCta = document.getElementById('hero-cta');
  var finalCta = document.getElementById('final-cta');
  if ('IntersectionObserver' in window && dock && heroCta && finalCta) {
    var state = { hero: true, final: false };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === heroCta) state.hero = en.isIntersecting || en.boundingClientRect.top > 0;
        if (en.target === finalCta) state.final = en.isIntersecting;
      });
      dock.classList.toggle('is-visible', !state.hero && !state.final);
    });
    io.observe(heroCta);
    io.observe(finalCta);
  } else if (dock) {
    dock.classList.add('is-visible');
  }

  /* ---------- Vídeo do consultório: o player só carrega ao clicar ---------- */
  var VIDEO_URL = 'https://www.instagram.com/p/DgQkaOOhRds/';
  var modal = document.getElementById('video-modal');
  var openBtn = document.querySelector('[data-video-open]');
  var player = document.querySelector('[data-player]');

  // A janela fica direto no <body>, fora das seções com recorte (clip-path)
  if (modal) document.body.appendChild(modal);

  if (openBtn) {
    openBtn.addEventListener('click', function () {
      // Navegadores sem <dialog>: abre direto no Instagram
      if (!modal || typeof modal.showModal !== 'function') {
        window.open(VIDEO_URL, '_blank', 'noopener');
        return;
      }
      var iframe = document.createElement('iframe');
      iframe.src = VIDEO_URL + 'embed/';
      iframe.title = 'Vídeo do consultório da Dra. Glenda Rodrigues';
      iframe.allow = 'autoplay; encrypted-media; fullscreen';
      iframe.setAttribute('scrolling', 'no');
      player.appendChild(iframe);
      modal.showModal();
      document.body.style.overflow = 'hidden';
    });

    var closeModal = function () { modal.close(); };
    modal.querySelector('[data-video-close]').addEventListener('click', closeModal);
    // Clique fora do vídeo fecha
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    modal.addEventListener('close', function () {
      player.innerHTML = '';
      document.body.style.overflow = '';
      openBtn.focus();
    });
  }

  /* ---------- Carrossel de resultados ---------- */
  var rail = document.querySelector('[data-rail]');
  var trust = document.querySelector('.trust');
  if (rail) {
    var step = function (dir) {
      var first = rail.querySelector('.result');
      var w = first ? first.getBoundingClientRect().width + 24 : 380;
      rail.scrollBy({ left: dir * w, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    var prev = document.querySelector('[data-rail-prev]');
    var next = document.querySelector('[data-rail-next]');
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });

    var checkRail = function () { trust.classList.toggle('is-static', rail.scrollWidth <= rail.clientWidth + 4); };
    checkRail();
    window.addEventListener('resize', checkRail);
  }

  /* ---------- Mapa: carrega só quando chega perto ---------- */
  var map = document.querySelector('[data-map]');
  function loadMap() {
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Botanic Mall, Jardim Botânico, Brasília - DF') + '&output=embed';
    iframe.title = 'Mapa: Botânic Mall, Jardim Botânico, Brasília';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    map.appendChild(iframe);
  }
  if (map) {
    if ('IntersectionObserver' in window) {
      var mapIo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { loadMap(); mapIo.disconnect(); }
      }, { rootMargin: '400px 0px' });
      mapIo.observe(map);
    } else {
      loadMap();
    }
  }

  /* ---------- Ano no rodapé ---------- */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
