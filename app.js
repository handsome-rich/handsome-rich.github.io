(() => {
  const root = document.documentElement;
  const languageToggle = document.querySelector('#language-toggle');
  const scroller = document.querySelector('#news-scroll');
  const scrollToggle = document.querySelector('#news-toggle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('#figure-dialog');
  const fullImage = document.querySelector('#figure-full');
  let language = root.dataset.lang === 'zh' ? 'zh' : 'en';
  let enabled = !reduced.matches;
  let hovered = false;
  let focused = false;
  let visible = false;
  let last = 0;
  let offset = 0;
  let activeFigure = null;
  let holdUntil = performance.now() + 6500;

  function updateScrollButton() {
    scrollToggle.textContent = language === 'zh'
      ? (enabled ? '暂停滚动' : '自动滚动')
      : (enabled ? 'Pause scroll' : 'Auto-scroll');
    scrollToggle.setAttribute('aria-pressed', String(enabled));
  }

  function updateFigure() {
    if (!activeFigure) return;
    const caption = activeFigure.dataset[language === 'zh' ? 'captionZh' : 'captionEn'];
    document.querySelector('#figure-caption').textContent = caption;
    fullImage.alt = caption;
  }

  function applyLanguage(next, persist = false) {
    language = next;
    root.dataset.lang = language;
    root.lang = language === 'zh' ? 'zh-CN' : 'en';
    languageToggle.setAttribute('aria-pressed', String(language === 'zh'));
    languageToggle.setAttribute('aria-label', language === 'zh' ? 'Switch this page to English' : '将整个页面翻译为中文');
    document.querySelectorAll('[data-label-en]').forEach(element => {
      element.setAttribute('aria-label', element.dataset[language === 'zh' ? 'labelZh' : 'labelEn']);
    });
    document.querySelectorAll('[data-alt-en]').forEach(element => {
      element.alt = element.dataset[language === 'zh' ? 'altZh' : 'altEn'];
    });
    updateScrollButton();
    updateFigure();
    offset = scroller.scrollTop;
    holdUntil = performance.now() + 6500;
    if (persist) {
      try { localStorage.setItem('ruiqi-homepage-language', language); } catch (_) { /* In-memory switching still works. */ }
    }
  }
  languageToggle.hidden = false;
  scrollToggle.hidden = false;
  applyLanguage(language);
  languageToggle.addEventListener('click', () => applyLanguage(language === 'en' ? 'zh' : 'en', true));

  scrollToggle.addEventListener('click', () => {
    enabled = !enabled;
    offset = scroller.scrollTop;
    holdUntil = performance.now() + 800;
    updateScrollButton();
  });
  scroller.addEventListener('mouseenter', () => { hovered = true; });
  scroller.addEventListener('mouseleave', () => { hovered = false; offset = scroller.scrollTop; });
  scroller.addEventListener('focusin', () => { focused = true; });
  scroller.addEventListener('focusout', () => { focused = false; offset = scroller.scrollTop; });
  function pauseManual() { enabled = false; updateScrollButton(); }
  scroller.addEventListener('wheel', pauseManual, { passive: true });
  scroller.addEventListener('touchstart', pauseManual, { passive: true });
  scroller.addEventListener('keydown', event => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) pauseManual();
  });
  reduced.addEventListener('change', () => { if (reduced.matches) pauseManual(); });
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0.2 }).observe(scroller);
  function tick(now) {
    const elapsed = Math.min(now - last, 100);
    last = now;
    if (enabled && visible && !hovered && !focused && !document.hidden && now > holdUntil) {
      const max = scroller.scrollHeight - scroller.clientHeight;
      if (max > 0) {
        offset = Math.min(offset + elapsed * 0.014, max);
        scroller.scrollTop = offset;
        if (offset >= max) { enabled = false; updateScrollButton(); }
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  const sections = [...document.querySelectorAll('main > section[id]')];
  const navLinks = [...document.querySelectorAll('nav a')];
  function updateNavigation() {
    const current = sections.filter(section => section.getBoundingClientRect().top <= 180).pop();
    const id = current && current.id;
    const activeId = !id || id === 'congrats' ? 'about' : id === 'honors' ? 'education' : id;
    navLinks.forEach(link => {
      const active = link.hash === '#' + activeId;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateNavigation, { passive: true });
  window.addEventListener('resize', updateNavigation, { passive: true });
  updateNavigation();

  document.querySelectorAll('[data-figure]').forEach(button => {
    button.addEventListener('click', () => {
      activeFigure = button;
      fullImage.src = button.dataset.figure;
      updateFigure();
      dialog.showModal();
    });
  });
  document.querySelector('#figure-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
})();
