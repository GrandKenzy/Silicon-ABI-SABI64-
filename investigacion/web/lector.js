(() => {
  'use strict';
  const input = document.getElementById('search-input');
  const clearButton = document.getElementById('clear-search');
  const emptyClearButton = document.getElementById('empty-clear-search');
  const status = document.getElementById('search-status');
  const emptyState = document.getElementById('empty-state');
  const contents = document.getElementById('contents');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const navLinks = [...document.querySelectorAll('[data-chapter-link]')];
  const progress = document.getElementById('reading-progress-fill');
  const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const corpus = chapters.map((chapter) => normalize(`${chapter.dataset.title}\n${chapter.querySelector('.chapter-content').textContent}`));
  const chapterById = new Map(chapters.map((chapter, index) => [chapter.id, { chapter, index }]));
  let filtering = false;

  document.querySelectorAll('[data-js-only]').forEach((element) => { element.hidden = false; });
  if (window.matchMedia('(max-width: 760px)').matches) contents.open = false;

  function updateProgress() {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const amount = available > 0 ? Math.max(0, Math.min(100, window.scrollY / available * 100)) : 0;
    progress.style.width = `${amount}%`;
  }

  function filterChapters() {
    const query = input.value.trim();
    const words = normalize(query).split(/\s+/).filter(Boolean);
    filtering = words.length > 0;
    let count = 0;
    chapters.forEach((chapter, index) => {
      const matches = words.every((word) => corpus[index].includes(word));
      chapter.hidden = !matches;
      const item = navLinks[index].closest('[data-nav-item]');
      item.hidden = !matches;
      if (!matches) navLinks[index].removeAttribute('aria-current');
      if (matches) count += 1;
    });
    clearButton.disabled = input.value.length === 0;
    emptyState.hidden = count > 0;
    if (!filtering) {
      status.textContent = `${chapters.length} documentos disponibles. Búsqueda en títulos y texto completo.`;
    } else if (count === 0) {
      status.textContent = `Sin resultados para «${query}».`;
    } else {
      status.textContent = `${count} de ${chapters.length} documentos ${count === 1 ? 'coincide' : 'coinciden'} con «${query}».`;
      contents.open = true;
    }
    updateProgress();
  }

  function clearSearch({ focus = true } = {}) {
    input.value = '';
    filterChapters();
    if (focus) input.focus();
  }

  function findAnchor(hash) {
    if (!hash || hash === '#') return null;
    let id = hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* Keep the original ID. */ }
    return document.getElementById(id);
  }

  function revealTarget(hash, { scroll = false } = {}) {
    const target = findAnchor(hash);
    const chapter = target?.closest('[data-chapter]');
    if (chapter?.hidden) {
      clearSearch({ focus: false });
      if (scroll) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    }
    return target;
  }

  input.addEventListener('input', filterChapters);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      clearSearch();
    }
  });
  clearButton.addEventListener('click', () => clearSearch());
  emptyClearButton.addEventListener('click', () => clearSearch());
  document.getElementById('print-document').addEventListener('click', () => window.print());

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    revealTarget(link.getAttribute('href'));
    if (link.hasAttribute('data-chapter-link') && window.matchMedia('(max-width: 760px)').matches) {
      contents.open = false;
    }
  });

  window.addEventListener('hashchange', () => {
    revealTarget(window.location.hash, { scroll: true });
  });
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.target.hidden) continue;
        const selected = chapterById.get(entry.target.id);
        navLinks.forEach((link, index) => {
          if (index === selected.index) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-8% 0px -67% 0px', threshold: 0 });
    chapters.forEach((chapter) => observer.observe(chapter));
  }

  filterChapters();
  revealTarget(window.location.hash);
  updateProgress();
})();
