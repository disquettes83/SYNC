(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  const TICKER_ITEMS = [
    'Film & TV', 'Advertising', 'Trailers', 'Video Games', 'Documentaries',
    'Online & Social', 'Podcasts', 'Custom Edits', 'Stems on Request'
  ];

  const WAVE_HEIGHTS = [
    20, 35, 55, 75, 90, 110, 130, 115, 95, 80, 60, 40, 25, 42, 68,
    88, 108, 125, 105, 82, 62, 45, 30, 50, 72, 95, 118, 100, 78, 58
  ];

  const FORM_TIMEOUT_MS = 15000;

  initNav();
  initCursor();
  initWaveform();
  initTicker();
  initForms();

  // Mobile menu toggle
  function initNav() {
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    menu.addEventListener('click', e => {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  // Custom cursor: mouse users only, and never when reduced motion is requested
  function initCursor() {
    if (!finePointer.matches || reduceMotion.matches) return;

    const dot = document.createElement('div');
    dot.className = 'cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    root.classList.add('has-custom-cursor');

    let x = 0, y = 0, frame = 0;
    const render = () => {
      frame = 0;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      dot.classList.add('is-visible');
      if (!frame) frame = requestAnimationFrame(render);
    }, { passive: true });

    document.addEventListener('mouseleave', () => dot.classList.remove('is-visible'));
  }

  // Decorative waveform in the homepage hero
  function initWaveform() {
    const wave = document.querySelector('[data-waveform]');
    if (!wave) return;

    const frag = document.createDocumentFragment();
    WAVE_HEIGHTS.forEach((h, i) => {
      const bar = document.createElement('span');
      bar.className = 'wave-bar';
      bar.style.height = `${h}px`;
      bar.style.animationDuration = `${1.6 + Math.random() * 1.2}s`;
      bar.style.animationDelay = `${i * 0.06}s`;
      frag.appendChild(bar);
    });
    wave.appendChild(frag);
  }

  // Decorative ticker; items are duplicated so the CSS loop is seamless
  function initTicker() {
    const track = document.querySelector('[data-ticker]');
    if (!track) return;

    const frag = document.createDocumentFragment();
    [...TICKER_ITEMS, ...TICKER_ITEMS].forEach(text => {
      const item = document.createElement('span');
      item.className = 'ticker-item';
      const dot = document.createElement('span');
      dot.className = 'dot';
      item.append(dot, text);
      frag.appendChild(item);
    });
    track.appendChild(frag);
  }

  // Formspree forms: submit in place, fall back to a normal POST without JS
  function initForms() {
    document.querySelectorAll('form[data-ajax]').forEach(form => {
      const button = form.querySelector('[type="submit"]');
      const note = form.querySelector('.form-note');
      const success = document.getElementById(form.dataset.success);
      const idleLabel = button.textContent;

      const setBusy = busy => {
        button.disabled = busy;
        button.textContent = busy ? 'Sending…' : idleLabel;
        form.setAttribute('aria-busy', String(busy));
      };

      const showNote = (message, isError = false) => {
        note.textContent = message;
        note.classList.toggle('is-error', isError);
      };

      form.addEventListener('submit', async e => {
        e.preventDefault();
        setBusy(true);
        showNote('');

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), FORM_TIMEOUT_MS);

        try {
          const response = await fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' },
            signal: controller.signal
          });

          if (response.ok) {
            form.reset();
            form.hidden = true;
            if (success) {
              success.hidden = false;
              success.focus();
            }
            return;
          }

          const data = await response.json().catch(() => null);
          const message = data && Array.isArray(data.errors) && data.errors.length
            ? data.errors.map(err => err.message).join(' ')
            : 'Something went wrong. Please try again in a moment.';
          showNote(message, true);
        } catch (err) {
          showNote(err.name === 'AbortError'
            ? 'The request took too long. Please try again.'
            : 'Network error. Check your connection and try again.', true);
        } finally {
          clearTimeout(timer);
          setBusy(false);
        }
      });
    });
  }
})();
