/* NapsChat - gedeelde scripts */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* header: rand na scrollen, op home logo tonen zodra het hero-logo weg is */
  var header = $('.site-header');
  var heroLogo = $('.lg--hero');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (heroLogo) {
      header.classList.toggle('show-logo', heroLogo.getBoundingClientRect().bottom < 70);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobiel menu */
  var toggle = $('.nav-toggle');
  var nav = document.getElementById('nav');
  function closeNav() {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
    document.body.style.overflow = '';
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      toggle.textContent = open ? 'Sluiten' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); toggle.focus(); } });
  }

  /* dropdown Aanbod (desktop) */
  $$('.has-sub').forEach(function (li) {
    var btn = $('.sub-toggle', li);
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      li.classList.remove('esc');
      var open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
    li.addEventListener('mouseleave', function () { li.classList.remove('esc'); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) li.classList.remove('esc'); });
    document.addEventListener('click', function (e) {
      if (!li.contains(e.target)) { li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    li.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { li.classList.add('esc'); li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  });

  /* observer: reveal en penlijnen */
  var hasIO = 'IntersectionObserver' in window && !reduce;
  var rev = $$('.reveal'), pens = $$('.pen-word');
  if (!hasIO) {
    rev.forEach(function (el) { el.classList.add('in'); });
    pens.forEach(function (el) { el.classList.add('drawn'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add(en.target.classList.contains('pen-word') ? 'drawn' : 'in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el) { io.observe(el); });
    pens.forEach(function (el) {
      if (el.hasAttribute('data-now')) { setTimeout(function () { el.classList.add('drawn'); }, 1500); }
      else io.observe(el);
    });
  }

  /* voor wie: tabs */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box), panels = $$('.panel', box);
    function pick(i, focus) {
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === i);
        t.tabIndex = k === i ? 0 : -1;
        panels[k].classList.toggle('on', k === i);
        panels[k].hidden = k !== i;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); pick((i + tabs.length - 1) % tabs.length, true); }
      });
    });
    pick(0);
  });

  /* route: lijn groeit mee met scrollen, stops poppen */
  var route = $('.route');
  if (route) {
    var steps = $$('.step', route), track = $('.track', route);
    var update = function () {
      var r = track.parentElement.getBoundingClientRect(), vh = window.innerHeight;
      var p = window.innerWidth < 900 ? (vh * 0.75 - r.top) / (r.height * 0.9) : (vh * 0.85 - r.top) / (vh * 0.42);
      p = Math.max(0, Math.min(1, p));
      if (reduce) p = 1;
      track.style.setProperty('--p', p.toFixed(3));
      steps.forEach(function (s, i) { s.classList.toggle('on', p >= (i + 0.35) / steps.length || p >= 1); });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* video: pas laden en afspelen na klik */
  $$('.vframe').forEach(function (frame) {
    var v = $('video', frame), b = $('.vplay', frame);
    if (!v || !b) return;
    b.addEventListener('click', function () {
      v.controls = true;
      frame.classList.add('playing');
      v.play().catch(function () {});
    });
  });

  /* vaste knop mobiel: weg bij omlaag scrollen, terug bij omhoog; weg bij afsluiter en footer */
  var fab = $('.fab');
  if (fab) {
    var lastY = window.scrollY, nearEnd = false, down = false;
    var apply = function () { fab.classList.toggle('hide', nearEnd || down); };
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (Math.abs(y - lastY) > 6) { down = y > lastY && y > 120; lastY = y; apply(); }
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      var vis = new Set();
      var fio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) vis.add(en.target); else vis.delete(en.target); });
        nearEnd = vis.size > 0; apply();
      }, { threshold: 0.15 });
      $$('.closer, .cta-band, .site-footer').forEach(function (el) { fio.observe(el); });
    }
  }

  /* contactformulier via FormSubmit (AJAX) */
  var form = document.getElementById('contactform');
  if (form) {
    var ok = document.getElementById('msg-ok');
    var err = document.getElementById('msg-err');
    var sbtn = form.querySelector('button[type="submit"]');
    var msgs = {
      naam: { valueMissing: 'Vul je naam in.' },
      email: { valueMissing: 'Vul je e-mailadres in.', typeMismatch: 'Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.nl.' },
      voorwie: { valueMissing: 'Kies voor wie het is.' },
      bericht: { valueMissing: 'Schrijf een kort bericht.' }
    };
    function showErr(el) {
      var set = msgs[el.name], box = document.getElementById('err-' + el.name);
      if (!set || !box) return true;
      var text = '';
      for (var k in set) { if (el.validity[k]) { text = set[k]; break; } }
      box.textContent = text; box.classList.toggle('show', !!text);
      el.setAttribute('aria-invalid', text ? 'true' : 'false');
      return !text;
    }
    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') showErr(el); });
      el.addEventListener('change', function () { if (el.getAttribute('aria-invalid') === 'true') showErr(el); });
      el.addEventListener('blur', function () { if (el.value) showErr(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      ok.classList.remove('show');
      err.classList.remove('show');
      var bad = null;
      $$('input, select, textarea', form).forEach(function (el) { if (!showErr(el) && !bad) bad = el; });
      if (bad) { bad.focus(); return; }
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
      sbtn.disabled = true;
      var label = sbtn.firstChild.textContent;
      sbtn.firstChild.textContent = 'Versturen\u2026 ';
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
        sbtn.disabled = false;
        sbtn.firstChild.textContent = label;
      });
    });
  }
})();
