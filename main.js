/* NapsChat - gedeelde scripts */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header: rand na scrollen, logo tonen op home zodra hero-logo weg is */
  var header = document.querySelector('.site-header');
  var heroLogo = document.querySelector('.hero .logo');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (heroLogo) {
      var r = heroLogo.getBoundingClientRect();
      header.classList.toggle('show-logo', r.bottom < 60);
    } else {
      header.classList.add('show-logo');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobiel menu */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      toggle.textContent = open ? 'Sluiten' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
        document.body.style.overflow = '';
      }
    });
  }

  /* dropdown Aanbod: knop voor touch en toetsenbord */
  document.querySelectorAll('.has-sub').forEach(function (li) {
    var btn = li.querySelector('.sub-toggle');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
    li.addEventListener('mouseleave', function () { li.classList.remove('esc'); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) li.classList.remove('esc'); });
    document.addEventListener('click', function (e) {
      if (!li.contains(e.target)) {
        li.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    li.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        li.classList.add('esc');
        li.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  });

  /* scroll-reveal met stagger van 60ms per groep */
  var items = document.querySelectorAll('.reveal');
  if (items.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
    } else {
      var seen = new Map();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var p = en.target.parentElement;
          var n = seen.get(p) || 0;
          seen.set(p, n + 1);
          en.target.style.setProperty('--i', Math.min(n, 6));
          en.target.classList.add('in');
          io.unobserve(en.target);
          setTimeout(function () { seen.set(p, 0); }, 400);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      items.forEach(function (el) { io.observe(el); });
    }
  }

  /* video: pas laden en afspelen na klik */
  document.querySelectorAll('.vframe').forEach(function (frame) {
    var v = frame.querySelector('video');
    var b = frame.querySelector('.vplay');
    if (!v || !b) return;
    b.addEventListener('click', function () {
      v.controls = true;
      frame.classList.add('playing');
      v.play().catch(function () {});
    });
  });

  /* contactformulier via FormSubmit (AJAX) */
  var form = document.getElementById('contactform');
  if (form) {
    var ok = document.getElementById('msg-ok');
    var err = document.getElementById('msg-err');
    var btn = form.querySelector('button[type="submit"]');
    /* Nederlandse validatieteksten */
    var msgs = {
      naam: { valueMissing: 'Vul je naam in.' },
      email: { valueMissing: 'Vul je e-mailadres in.', typeMismatch: 'Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.nl.' },
      voorwie: { valueMissing: 'Kies voor wie het is.' },
      bericht: { valueMissing: 'Schrijf een kort bericht.' }
    };
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      var set = msgs[el.name];
      if (!set) return;
      el.addEventListener('invalid', function () {
        el.setCustomValidity('');
        for (var k in set) { if (el.validity[k]) { el.setCustomValidity(set[k]); break; } }
      });
      el.addEventListener('input', function () { el.setCustomValidity(''); });
      el.addEventListener('change', function () { el.setCustomValidity(''); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      ok.classList.remove('show');
      err.classList.remove('show');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var fd = new FormData(form);
      var data = {
        naam: fd.get('naam'),
        email: fd.get('email'),
        telefoon: fd.get('telefoon') || '',
        'voor wie': fd.get('voorwie'),
        bericht: fd.get('bericht'),
        _subject: 'Nieuw bericht via napschat website',
        _template: 'table',
        _captcha: 'false',
        _honey: fd.get('_honey') || ''
      };
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = 'Versturen...';
      fetch('https://formsubmit.co/ajax/marietnap@hotmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('status ' + r.status);
        return r.json();
      }).then(function (j) {
        if (j && (j.success === 'false' || j.success === false)) throw new Error('afgewezen');
        form.reset();
        ok.classList.add('show');
        ok.focus();
      }).catch(function () {
        err.classList.add('show');
        err.focus();
      }).then(function () {
        btn.disabled = false;
        btn.textContent = label;
      });
    });
  }
})();
