(() => {
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const filterLinks = [...document.querySelectorAll('[data-filter-link]')];
  const projectCards = [...document.querySelectorAll('.project-card')];
  const moreButton = document.getElementById('moreProjectsButton');
  const filterStatus = document.getElementById('filterStatus');
  const labels = {
    all: 'projetos',
    ia: 'projetos de IA e automação',
    web: 'projetos web e apps',
    games: 'jogos'
  };

  function filterFromUrl() {
    const filter = new URLSearchParams(window.location.search).get('projetos');
    return Object.hasOwn(labels, filter) ? filter : 'all';
  }

  let activeFilter = filterFromUrl();
  let showingMore = false;

  function renderProjects() {
    let visible = 0;

    projectCards.forEach((card) => {
      const matchesFilter = activeFilter === 'all' || card.dataset.category === activeFilter;
      const isFeatured = card.dataset.featured === 'true';
      const shouldShow = matchesFilter && (activeFilter !== 'all' || isFeatured || showingMore);
      card.hidden = !shouldShow;
      if (shouldShow) visible += 1;
    });

    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === activeFilter;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    if (moreButton) {
      moreButton.hidden = activeFilter !== 'all';
      moreButton.textContent = showingMore ? 'Mostrar só IA e automação' : 'Ver outros projetos';
      moreButton.setAttribute('aria-expanded', String(showingMore));
    }

    if (filterStatus) {
      filterStatus.textContent = activeFilter === 'all' && !showingMore
        ? `Mostrando ${visible} projetos de IA e automação.`
        : `Mostrando ${visible} ${labels[activeFilter]}.`;
    }
  }

  function updateFilterUrl(filter) {
    const url = new URL(window.location.href);
    if (filter === 'all') {
      url.searchParams.delete('projetos');
    } else {
      url.searchParams.set('projetos', filter);
    }
    url.hash = 'portfolio';
    window.history.pushState({ filter }, '', url);
  }

  function setFilter(filter, { updateUrl = false } = {}) {
    activeFilter = Object.hasOwn(labels, filter) ? filter : 'all';
    if (activeFilter !== 'all') showingMore = false;
    renderProjects();
    if (updateUrl) updateFilterUrl(activeFilter);
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => setFilter(button.dataset.filter, { updateUrl: true }));
  });

  filterLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      setFilter(link.dataset.filterLink, { updateUrl: true });
      document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  window.addEventListener('popstate', () => {
    activeFilter = filterFromUrl();
    showingMore = false;
    renderProjects();
  });

  if (moreButton) {
    moreButton.addEventListener('click', () => {
      showingMore = !showingMore;
      renderProjects();
    });
  }

  renderProjects();

  const coursesTrack = document.getElementById('coursesTrack');
  const coursesPrev = document.querySelector('[data-courses-prev]');
  const coursesNext = document.querySelector('[data-courses-next]');
  const coursesProgress = document.querySelector('[data-courses-progress]');

  if (coursesTrack && coursesPrev && coursesNext) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function updateCoursesUi() {
      const maxScroll = coursesTrack.scrollWidth - coursesTrack.clientWidth;
      const ratio = maxScroll > 0 ? coursesTrack.scrollLeft / maxScroll : 0;
      const visibleRatio = coursesTrack.scrollWidth > 0
        ? Math.min(1, coursesTrack.clientWidth / coursesTrack.scrollWidth)
        : 1;
      coursesPrev.disabled = coursesTrack.scrollLeft <= 2;
      coursesNext.disabled = coursesTrack.scrollLeft >= maxScroll - 2;
      if (coursesProgress) {
        coursesProgress.style.width = `${Math.max(18, visibleRatio * 100)}%`;
        coursesProgress.style.transform = `translateX(${ratio * (100 / Math.max(visibleRatio, .18) - 100)}%)`;
      }
    }

    function moveCourses(direction) {
      const card = coursesTrack.querySelector('.course-card');
      const distance = card ? card.getBoundingClientRect().width + 16 : coursesTrack.clientWidth * .8;
      coursesTrack.scrollBy({ left: direction * distance, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    coursesPrev.addEventListener('click', () => moveCourses(-1));
    coursesNext.addEventListener('click', () => moveCourses(1));
    coursesTrack.addEventListener('scroll', updateCoursesUi, { passive: true });
    coursesTrack.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); moveCourses(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveCourses(-1); }
    });
    window.addEventListener('resize', updateCoursesUi);

    let dragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    coursesTrack.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      dragging = true;
      dragStartX = event.clientX;
      dragStartScroll = coursesTrack.scrollLeft;
      coursesTrack.classList.add('is-dragging');
      coursesTrack.setPointerCapture(event.pointerId);
    });
    coursesTrack.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      coursesTrack.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
    });
    const stopDragging = () => {
      dragging = false;
      coursesTrack.classList.remove('is-dragging');
      updateCoursesUi();
    };
    coursesTrack.addEventListener('pointerup', stopDragging);
    coursesTrack.addEventListener('pointercancel', stopDragging);

    updateCoursesUi();
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('formStatus');

  if (form && formStatus) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitButton = form.querySelector('button[type="submit"]');
      const originalText = submitButton ? submitButton.textContent : '';

      formStatus.classList.remove('is-error');
      formStatus.textContent = 'Enviando...';
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando...';
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
          signal: controller.signal
        });

        if (!response.ok) throw new Error('Falha no envio');

        form.reset();
        formStatus.textContent = 'Mensagem enviada. Obrigado pelo contato!';
      } catch (error) {
        formStatus.classList.add('is-error');
        formStatus.textContent = error?.name === 'AbortError'
          ? 'O envio demorou demais. Tente pelo e-mail ou WhatsApp.'
          : 'Não consegui enviar agora. Tente pelo e-mail ou WhatsApp.';
      } finally {
        window.clearTimeout(timeoutId);
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalText;
        }
      }
    });
  }
})();
