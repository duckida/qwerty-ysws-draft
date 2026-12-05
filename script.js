/* ---------------------------------------------------------------
   Hack Club QWERTY
   Homescreen with four apps. Arrows move, Enter opens, Esc/back
   goes home. The trackpad and the back/end keys on the photo work.
   --------------------------------------------------------------- */

(() => {
  const phone = document.querySelector('.phone');
  const icons = Array.from(document.querySelectorAll('.appicon'));
  const views = new Map(
    Array.from(document.querySelectorAll('[data-view]')).map((el) => [el.dataset.view, el])
  );
  const backLinks = Array.from(document.querySelectorAll('[data-back]'));
  const trackpad = document.getElementById('trackpad');
  const keyBack = document.getElementById('key-back');
  const keyEnd = document.getElementById('key-end');
  const hint = document.getElementById('hint');
  const clockEl = document.getElementById('clock');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let view = 'home';
  let focus = 0;
  let settingFocus = false;

  /* Clock in the status bar */

  const tick = () => {
    clockEl.textContent = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit'
    });
  };
  tick();
  setInterval(tick, 20000);

  /* Views */

  function show(name) {
    view = name;
    views.forEach((el, key) => { el.hidden = key !== name; });

    if (name === 'home') {
      focusIcon(focus);
    } else {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      syncScrollbar(views.get(name).querySelector('.doc'));
    }
  }

  function goHome() {
    if (view !== 'home') show('home');
  }

  /* Homescreen icons */

  function focusIcon(i, moveDomFocus = true) {
    focus = (i + icons.length) % icons.length;
    icons.forEach((el, n) => el.classList.toggle('is-active', n === focus));

    if (moveDomFocus) {
      settingFocus = true;
      icons[focus].focus({ preventScroll: true });
      settingFocus = false;
    }
  }

  icons.forEach((el, i) => {
    el.addEventListener('focus', () => {
      if (view === 'home' && !settingFocus && focus !== i) focusIcon(i, false);
    });

    el.addEventListener('pointerenter', () => {
      if (view === 'home' && focus !== i) focusIcon(i);
    });

    el.addEventListener('click', (e) => {
      const app = el.dataset.app;
      if (app === 'about' || app === 'how') {
        e.preventDefault();
        show(app);
      }
    });
  });

  backLinks.forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      goHome();
    });
  });

  keyBack.addEventListener('click', goHome);
  keyEnd.addEventListener('click', goHome);

  /* Keyboard */

  function scrollDoc(doc, dy) {
    doc.scrollBy({ top: dy, behavior: reduced ? 'auto' : 'smooth' });
  }

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (view === 'home') {
      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          focusIcon(focus - 1);
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          focusIcon(focus + 1);
          break;
        case 'Enter':
          e.preventDefault();
          icons[focus].click();
          break;
      }
      return;
    }

    const doc = views.get(view).querySelector('.doc');

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        scrollDoc(doc, -40);
        break;
      case 'ArrowDown':
        e.preventDefault();
        scrollDoc(doc, 40);
        break;
      case 'PageUp':
        e.preventDefault();
        scrollDoc(doc, -doc.clientHeight * 0.9);
        break;
      case 'PageDown':
        e.preventDefault();
        scrollDoc(doc, doc.clientHeight * 0.9);
        break;
      case 'Home':
        e.preventDefault();
        doc.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        break;
      case 'End':
        e.preventDefault();
        doc.scrollTo({ top: doc.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
        break;
      case 'Escape':
      case 'Backspace':
        e.preventDefault();
        goHome();
        break;
    }
  });

  /* Trackpad: tap selects, drag scrolls (apps) or moves (home) */

  let drag = null;

  trackpad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { trackpad.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    const doc = view === 'home' ? null : views.get(view).querySelector('.doc');
    drag = {
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      dy: 0,
      moved: 0,
      top: doc ? doc.scrollTop : 0,
      doc
    };
    trackpad.classList.add('is-down');
  });

  trackpad.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x;
    drag.dy = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.abs(drag.dx), Math.abs(drag.dy));

    if (drag.doc && Math.abs(drag.dy) > Math.abs(drag.dx)) {
      drag.doc.scrollTop = drag.top - drag.dy * 1.4;
    }
  });

  trackpad.addEventListener('pointerup', () => {
    if (!drag) return;
    const { moved, dx, dy } = drag;
    drag = null;
    trackpad.classList.remove('is-down');

    if (moved < 6) {
      if (view === 'home') icons[focus].click();
      return;
    }

    if (view === 'home' && Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy)) {
      focusIcon(focus + Math.sign(dx));
    }
  });

  trackpad.addEventListener('pointercancel', () => {
    drag = null;
    trackpad.classList.remove('is-down');
  });

  /* Wheel over the phone scrolls the open app */

  phone.addEventListener('wheel', (e) => {
    if (view === 'home') return;
    if (e.target.closest('.doc')) return;
    const doc = views.get(view).querySelector('.doc');
    doc.scrollTop += e.deltaY;
  }, { passive: true });

  /* Scrollbars */

  function syncScrollbar(doc) {
    if (!doc) return;
    const wrap = doc.parentElement;
    const bar = wrap.querySelector('.scrollbar');
    const thumb = wrap.querySelector('.scrollbar__thumb');
    const max = doc.scrollHeight - doc.clientHeight;

    if (max < 2) {
      bar.style.opacity = '0';
      return;
    }

    const track = bar.clientHeight;
    const h = Math.max(18, Math.round(track * doc.clientHeight / doc.scrollHeight));
    thumb.style.height = h + 'px';
    thumb.style.transform = `translateY(${(track - h) * (doc.scrollTop / max)}px)`;
    bar.style.opacity = '0.6';
  }

  document.querySelectorAll('.doc').forEach((doc) => {
    doc.addEventListener('scroll', () => syncScrollbar(doc), { passive: true });
    new ResizeObserver(() => syncScrollbar(doc)).observe(doc);
  });

  /* Content comes from content.json */

  function setText(id, value) {
    if (typeof value !== 'string') return;
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function renderSections(container, sections, headingClass) {
    container.replaceChildren();
    (sections || []).forEach((section) => {
      const heading = document.createElement('h2');
      if (headingClass) heading.className = headingClass;
      heading.textContent = section.heading || '';

      const body = document.createElement('p');
      body.textContent = section.body || '';

      container.append(heading, body);
    });
  }

  function applyContent(data) {
    const meta = data.meta || {};
    if (meta.title) document.title = meta.title;
    if (meta.description) {
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', meta.description);
    }

    const apps = (data.home && data.home.apps) || {};
    icons.forEach((el) => {
      const app = apps[el.dataset.app];
      if (!app) return;
      const label = el.querySelector('.appicon__label');
      if (label && typeof app.label === 'string') label.textContent = app.label;
      if (typeof app.url === 'string') el.href = app.url;
    });

    const about = data.about || {};
    setText('about-title', about.title);
    setText('about-lead', about.lead);
    const aboutLead = document.getElementById('about-lead');
    if (aboutLead) aboutLead.hidden = !about.lead;
    const aboutSections = document.getElementById('about-sections');
    if (aboutSections && Array.isArray(about.sections)) {
      renderSections(aboutSections, about.sections);
    }
    setText('about-note', about.note);
    const aboutNote = document.getElementById('about-note');
    if (aboutNote) aboutNote.hidden = !about.note;
    syncScrollbar(views.get('about').querySelector('.doc'));

    const how = data.howItWorks || null;
    setText('how-title', (how && how.title) || 'How it works');
    const intro = document.getElementById('how-intro');
    const steps = document.getElementById('how-steps');
    const footer = document.getElementById('how-footer');

    if (!how) {
      intro.textContent = 'Details coming soon.';
      intro.hidden = false;
      return;
    }

    intro.textContent = how.intro || '';
    intro.hidden = !how.intro;

    steps.replaceChildren();
    (how.steps || []).forEach((step) => {
      const wrap = document.createElement('div');
      wrap.className = 'step';

      const heading = document.createElement('h2');
      heading.className = 'step__heading';
      heading.textContent = step.heading || '';

      const body = document.createElement('p');
      body.textContent = step.body || '';

      wrap.append(heading, body);
      steps.append(wrap);
    });

    footer.textContent = how.footer || '';
    footer.hidden = !how.footer;
    syncScrollbar(views.get('how').querySelector('.doc'));

    const hintContent = data.hint || {};
    setText('hint-keys', hintContent.keyboard);
    setText('hint-touch', hintContent.touch);
  }

  async function loadContent() {
    try {
      const res = await fetch('content.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load content.json');
      const data = await res.json();
      applyContent(data);
    } catch (err) {
      /* file:// or offline — keep the built-in fallback copy */
      const intro = document.getElementById('how-intro');
      if (intro && !intro.textContent) intro.textContent = 'Details coming soon.';
    }
  }

  loadContent();

  /* The hint leaves after the first input */

  const hideHint = () => hint.classList.add('is-gone');
  ['pointerdown', 'keydown', 'wheel'].forEach((type) => {
    window.addEventListener(type, hideHint, { once: true, passive: true });
  });

  requestAnimationFrame(() => focusIcon(0));
})();
