(() => {
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const filterLinks = [...document.querySelectorAll('[data-filter-link]')];
  const projectCards = [...document.querySelectorAll('.project-card')];
  const moreButton = document.getElementById('moreProjectsButton');
  const filterStatus = document.getElementById('filterStatus');
  let activeFilter = 'all';
  let showingMore = false;

  const labels = {
    all: 'projetos',
    ia: 'projetos de IA',
    web: 'projetos web e apps',
    games: 'jogos'
  };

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
      moreButton.textContent = showingMore ? 'Mostrar só os destaques' : 'Ver mais projetos';
      moreButton.setAttribute('aria-expanded', String(showingMore));
    }

    if (filterStatus) {
      filterStatus.textContent = activeFilter === 'all' && !showingMore
        ? `Mostrando ${visible} projetos em destaque.`
        : `Mostrando ${visible} ${labels[activeFilter]}.`;
    }
  }

  function setFilter(filter) {
    activeFilter = filter;
    if (filter !== 'all') showingMore = false;
    renderProjects();
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });

  filterLinks.forEach((link) => {
    link.addEventListener('click', () => setFilter(link.dataset.filterLink));
  });

  if (moreButton) {
    moreButton.addEventListener('click', () => {
      showingMore = !showingMore;
      renderProjects();
    });
  }

  renderProjects();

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

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });

        if (!response.ok) throw new Error('Falha no envio');

        form.reset();
        formStatus.textContent = 'Mensagem enviada. Obrigado pelo contato!';
      } catch (error) {
        formStatus.classList.add('is-error');
        formStatus.textContent = 'Não consegui enviar agora. Tente pelo e-mail ou WhatsApp.';
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalText;
        }
      }
    });
  }
})();
