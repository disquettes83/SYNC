// Cursor
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  if (cursor && ring) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cursor.style.left = mx + 'px'; cursor.style.top = my + 'px'; });
    function animRing() {
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(animRing);
    }
    animRing();
  }

  // Waveform bars (homepage hero only)
  const wf = document.getElementById('waveform');
  if (wf) {
    const heights = [20,35,55,75,90,110,130,115,95,80,60,40,25,42,68,88,108,125,105,82,62,45,30,50,72,95,118,100,78,58];
    heights.forEach((h, i) => {
      const bar = document.createElement('div');
      bar.className = 'wave-bar';
      bar.style.height = h + 'px';
      bar.style.animationDuration = (1.6 + Math.random() * 1.2) + 's';
      bar.style.animationDelay = (i * 0.06) + 's';
      wf.appendChild(bar);
    });
  }

  // Ticker
  const ticker = document.getElementById('ticker');
  if (ticker) {
    const items = ['Film & TV Licensing','Brand Sync','Artist Placement','Trailer Music','Video Game Audio','Podcast Scoring','Documentary Sync','Commercial Licensing','Short Film','Streaming Originals'];
    const all = [...items, ...items];
    all.forEach(t => {
      const div = document.createElement('div');
      div.className = 'ticker-item';
      div.innerHTML = `<span class="dot"></span>${t}`;
      ticker.appendChild(div);
    });
  }

  // Submit Music modal
  (function () {
    const overlay = document.getElementById('submitModal');
    const openBtns = document.querySelectorAll('.js-open-submit-modal');
    const closeBtn = document.getElementById('modalClose');
    const form = document.getElementById('submitForm');
    const submitBtn = document.getElementById('modalSubmitBtn');
    const note = document.getElementById('formNote');
    const formWrap = document.getElementById('modalFormWrap');
    const successView = document.getElementById('modalSuccess');
    if (!overlay || !form) return;
    let lastFocused = null;

    function openModal() {
      lastFocused = document.activeElement;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const firstField = document.getElementById('f-name');
      if (firstField) setTimeout(() => firstField.focus(), 300);
    }

    function closeModal() {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused) lastFocused.focus();
    }

    function resetModal() {
      form.reset();
      form.style.display = '';
      formWrap.style.display = '';
      successView.classList.remove('is-visible');
      note.textContent = '';
      note.className = 'form-note';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Submission';
    }

    openBtns.forEach(btn => btn.addEventListener('click', openModal));
    closeBtn.addEventListener('click', closeModal);

    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeModal();
    });

    // Reset the form back to the input view a moment after the modal closes,
    // so a returning visitor always sees a fresh form.
    overlay.addEventListener('transitionend', e => {
      if (e.target === overlay && !overlay.classList.contains('is-open') && successView.classList.contains('is-visible')) {
        resetModal();
      }
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      note.textContent = '';
      note.className = 'form-note';

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          formWrap.style.display = 'none';
          successView.classList.add('is-visible');
        } else {
          const data = await response.json().catch(() => null);
          const msg = data && data.errors && data.errors.length
            ? data.errors.map(err => err.message).join(', ')
            : 'Something went wrong. Please try again.';
          note.textContent = msg;
          note.className = 'form-note is-error';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Submission';
        }
      } catch (err) {
        note.textContent = 'Network error — please check your connection and try again.';
        note.className = 'form-note is-error';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Submission';
      }
    });
  })();