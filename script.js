(() => {
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const filterLinks = [...document.querySelectorAll('[data-filter-link]')];
  const projectCards = [...document.querySelectorAll('.project-card')];
  const moreButton = document.getElementById('moreProjectsButton');
  const filterStatus = document.getElementById('filterStatus');
  const flowCase = document.getElementById('flowCase');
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

    if (flowCase) flowCase.hidden = activeFilter === 'web' || activeFilter === 'games';

    if (filterStatus) {
      if (activeFilter === 'ia' || (activeFilter === 'all' && !showingMore)) {
        filterStatus.textContent = `Case integrado + ${visible} projetos de IA e automação.`;
      } else if (activeFilter === 'all') {
        filterStatus.textContent = `Mostrando o case integrado e ${visible} projetos.`;
      } else {
        filterStatus.textContent = `Mostrando ${visible} ${labels[activeFilter]}.`;
      }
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


  const caseProjects = {
    rag: {
      title: 'Assistente de suporte com RAG',
      image: './assets/assistente-suporte-rag.webp',
      alt: 'Tela do assistente de suporte com RAG respondendo sobre VPN e mostrando as fontes',
      description: 'Responde a partir de procedimentos de TI com busca semântica, aceita upload de documentos e consulta a documentação oficial do Microsoft Learn. Avaliação local: 22 de 22 perguntas.',
      technologies: ['FastAPI', 'SQLite', 'Streamlit', 'Busca híbrida'],
      demo: './assistente-suporte/',
      code: 'https://github.com/math4ez/assistente-suporte-rag'
    },
    triagem: {
      title: 'Triagem inteligente de chamados',
      image: './assets/triagem-ia.svg',
      alt: 'Tela da demo de triagem inteligente classificando um chamado de Microsoft 365',
      description: 'Classifica chamados nas 7 categorias reais do dataset público Classification of IT Support Tickets (Zenodo, CC BY 4.0): 2.229 chamados anonimizados, acurácia de 80,5% e F1 macro 0,7827 nos 657 de teste. Prioridade só por regra de impacto, sem métrica. Envia o registro padronizado ao relatório de SLA.',
      technologies: ['Python', 'TF-IDF', 'LogisticRegression'],
      demo: './triagem-ia/',
      code: 'https://github.com/math4ez/triagem-ia-chamados-suporte'
    },
    relatorio: {
      title: 'Relatório automático de chamados',
      image: './assets/relatorio-chamados.webp',
      alt: 'Tela do gerador automático de relatório de chamados com indicadores de resolução e SLA',
      description: 'Recebe o CSV da triagem por IA ou uma exportação comum e gera indicadores de volume, resolução, tempo médio e SLA. Na demo: 24.918 incidentes reais anonimizados (UCI, CC BY 4.0), tempo médio de 178,2 h (mediana 22,1 h) e 63,4% dentro do SLA.',
      technologies: ['Python', 'pandas', 'openpyxl', 'Streamlit'],
      demo: './relatorio-chamados/',
      code: 'https://github.com/math4ez/relatorio-automatico-chamados-suporte'
    },
    fila: {
      title: 'Controle de fila de chamados GLPI',
      images: [
        { src: './assets/painel-glpi-principal.webp', alt: 'Interface real do painel principal com dados de exemplo: indicadores, vez de atender, chamados com SLA e carga por técnico' },
        { src: './assets/painel-glpi-vez.webp?v=2', alt: 'Detalhe da automação da vez com dados de exemplo: próximo destacado, já atendeu com previsão de pulo, pausado e quem ainda não chegou' },
        { src: './assets/painel-glpi-equipe.webp?v=2', alt: 'Gerenciar equipe e histórico da vez, interface real com dados de exemplo' },
        { src: './assets/painel-glpi-tv.webp', alt: 'Modo TV com dados de exemplo: próximo a atender, sequência, alerta de SLA, donut do dia e chamados por técnico' },
        { src: './assets/painel-glpi-relatorio.webp', alt: 'Relatório de 7 dias com dados de exemplo: totais, SLA cumprido, tempo médio, chamados por dia, pico e por técnico' }
      ],
      description: 'Painel v39 + extensão v2.3.4 em uso real no TRT1 com equipe de 11 técnicos, sem demo pública: prints da interface real com dados de exemplo e painel real privado. A extensão lê a fila do GLPI a cada 30 segundos, com alimentador único e leitura segura em 2 leituras; o Apps Script controla a vez (último a chegar atende primeiro, só o 1º gira, “já atendeu” é pulado), carga, SLA, modo TV e relatórios de 7/30 dias. Sem IA nem API do GLPI em produção: automação por regras.',
      technologies: ['Apps Script', 'Extensão Chromium', 'GLPI', 'Automação'],
      demo: '',
      code: 'https://github.com/math4ez/controle-fila-chamados-glpi'
    }
  };
  const caseDialog = document.getElementById('caseDialog');
  const caseDialogClose = document.getElementById('caseDialogClose');
  let caseDialogTrigger = null;
  let caseGalleryImages = [];
  let caseGalleryIndex = 0;

  function renderCaseGallery() {
    const current = caseGalleryImages[caseGalleryIndex];
    if (!current) return;
    const image = document.getElementById('caseDialogImage');
    image.src = current.src;
    image.alt = current.alt;
    document.getElementById('caseDialogCounter').textContent = `${caseGalleryIndex + 1} de ${caseGalleryImages.length}`;
    document.getElementById('caseDialogGallery').hidden = caseGalleryImages.length < 2;
  }

  if (caseDialog && caseDialogClose) {
    document.getElementById('caseDialogPrev')?.addEventListener('click', () => {
      caseGalleryIndex = (caseGalleryIndex - 1 + caseGalleryImages.length) % caseGalleryImages.length;
      renderCaseGallery();
    });
    document.getElementById('caseDialogNext')?.addEventListener('click', () => {
      caseGalleryIndex = (caseGalleryIndex + 1) % caseGalleryImages.length;
      renderCaseGallery();
    });
    document.querySelectorAll('[data-case-project]').forEach((button) => {
      button.addEventListener('click', () => {
        const project = caseProjects[button.dataset.caseProject];
        if (!project) return;
        caseDialogTrigger = button;
        document.getElementById('caseDialogTitle').textContent = project.title;
        document.getElementById('caseDialogDescription').textContent = project.description;
        const tags = document.getElementById('caseDialogTags');
        tags.replaceChildren(...(project.technologies || []).map((tech) => {
          const item = document.createElement('li');
          item.textContent = tech;
          return item;
        }));
        caseGalleryImages = project.images || [{ src: project.image, alt: project.alt }];
        caseGalleryIndex = 0;
        renderCaseGallery();
        const demoLink = document.getElementById('caseDialogDemo');
        demoLink.hidden = !project.demo;
        if (project.demo) demoLink.href = project.demo;
        document.getElementById('caseDialogCode').href = project.code;
        caseDialog.showModal();
        caseDialogClose.focus();
      });
    });

    caseDialogClose.addEventListener('click', () => caseDialog.close());
    caseDialog.addEventListener('click', (event) => {
      const rect = caseDialog.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) caseDialog.close();
    });
    caseDialog.addEventListener('close', () => caseDialogTrigger?.focus());
  }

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
