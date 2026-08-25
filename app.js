(() => {
  'use strict';

  const root = document.documentElement;
  const themeSelect = document.getElementById('themeSelect');
  const panels = [...document.querySelectorAll('[data-view-panel]')];
  const routeButtons = [...document.querySelectorAll('[data-route]')];
  const demoMenuButton = document.getElementById('demoMenuButton');
  const demoMobilePanel = document.getElementById('demoMobilePanel');
  const siteMenuButton = document.getElementById('siteMenuButton');
  const siteMobileNav = document.getElementById('siteMobileNav');
  const videoModal = document.getElementById('videoModal');
  const editorModal = document.getElementById('editorModal');
  const toast = document.getElementById('toast');
  let toastTimer;

  const validThemes = new Set(['graphite', 'prune', 'ardoise', 'sauge']);
  const validViews = new Set(['themes', 'home', 'pack', 'client', 'admin']);

  const themeNames = {
    graphite: 'Graphite & Champagne',
    prune: 'Ivoire & Prune',
    ardoise: 'Sable & Bleu Ardoise',
    sauge: 'Noir Doux & Sauge'
  };

  function setTheme(theme, persist = true) {
    const next = validThemes.has(theme) ? theme : 'graphite';
    root.dataset.theme = next;
    themeSelect.value = next;
    document.querySelector('meta[name="theme-color"]').setAttribute('content', getComputedStyle(root).getPropertyValue('--primary').trim() || '#20282a');
    if (persist) localStorage.setItem('elan-demo-theme', next);
    document.title = `Élan Senior — ${themeNames[next]}`;
  }

  function setView(view, updateHash = true) {
    const next = validViews.has(view) ? view : 'themes';
    root.dataset.view = next;
    panels.forEach(panel => {
      const active = panel.dataset.viewPanel === next;
      panel.hidden = !active;
      if (active) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
    });
    document.querySelectorAll('.demo-nav [data-route]').forEach(button => {
      button.classList.toggle('active', button.dataset.route === next);
    });
    if (updateHash) history.replaceState(null, '', `#${next}`);
    localStorage.setItem('elan-demo-view', next);
    closeNavigationMenus();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function closeNavigationMenus() {
    if (demoMobilePanel) demoMobilePanel.hidden = true;
    if (demoMenuButton) demoMenuButton.setAttribute('aria-expanded', 'false');
    if (siteMobileNav) siteMobileNav.hidden = true;
    if (siteMenuButton) siteMenuButton.setAttribute('aria-expanded', 'false');
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4200);
  }

  function openModal(modal) {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusable = modal.querySelector('button, [href], input, select, textarea');
    if (focusable) focusable.focus();
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (videoModal.hidden && editorModal.hidden) document.body.style.overflow = '';
  }

  function buildSessionList() {
    const sessions = [
      ['Échauffement en musique', '08:30', 'Doux · Assis'],
      ['Mobilité des bras', '10:20', 'Doux · Assis ou debout'],
      ['Coordination des épaules', '09:15', 'Doux · Assis'],
      ['Pas de base et rythme', '13:40', 'Intermédiaire · Debout'],
      ['Danse assise et coordination', '16:10', 'Intermédiaire · Assis'],
      ['Équilibre avec appui', '12:25', 'Progressif · Debout'],
      ['Mémoire gestuelle', '14:05', 'Tous niveaux'],
      ['Étirements et retour au calme', '10:45', 'Doux · Assis']
    ];
    const list = document.getElementById('sessionsList');
    if (!list) return;
    list.innerHTML = sessions.map((session, index) => `
      <article class="session-row">
        <span>${String(index + 1).padStart(2, '0')}</span>
        <img src="assets/images/pack-${(index % 4) + 1}.webp" alt="" />
        <div><strong>${session[0]}</strong><small>${session[2]}</small></div>
        <em>${session[1]}</em>
        <button type="button" data-open-video aria-label="Lire ${session[0]}">▶</button>
      </article>`).join('');
  }

  themeSelect.addEventListener('change', event => setTheme(event.target.value));

  routeButtons.forEach(element => {
    element.addEventListener('click', event => {
      const route = element.dataset.route;
      if (!route) return;
      event.preventDefault();
      setView(route);
    });
  });

  document.addEventListener('click', event => {
    const openTheme = event.target.closest('[data-open-theme]');
    if (openTheme) {
      setTheme(openTheme.dataset.openTheme);
      setView('home');
      return;
    }

    const videoTrigger = event.target.closest('[data-open-video]');
    if (videoTrigger) {
      event.preventDefault();
      openModal(videoModal);
      return;
    }

    const editorTrigger = event.target.closest('[data-open-editor]');
    if (editorTrigger) {
      event.preventDefault();
      openModal(editorModal);
      return;
    }

    const closeVideo = event.target.closest('[data-close-modal]');
    if (closeVideo || event.target === videoModal) closeModal(videoModal);

    const closeEditor = event.target.closest('[data-close-editor]');
    if (closeEditor || event.target === editorModal) closeModal(editorModal);

    const toastTrigger = event.target.closest('[data-demo-toast]');
    if (toastTrigger) {
      event.preventDefault();
      showToast(toastTrigger.dataset.demoToast);
    }
  });

  demoMenuButton?.addEventListener('click', () => {
    const willOpen = demoMobilePanel.hidden;
    demoMobilePanel.hidden = !willOpen;
    demoMenuButton.setAttribute('aria-expanded', String(willOpen));
  });

  siteMenuButton?.addEventListener('click', () => {
    const willOpen = siteMobileNav.hidden;
    siteMobileNav.hidden = !willOpen;
    siteMenuButton.setAttribute('aria-expanded', String(willOpen));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeModal(videoModal);
      closeModal(editorModal);
      closeNavigationMenus();
    }
  });

  window.addEventListener('hashchange', () => {
    const route = location.hash.slice(1);
    if (validViews.has(route)) setView(route, false);
  });

  buildSessionList();
  const storedTheme = localStorage.getItem('elan-demo-theme');
  setTheme(validThemes.has(storedTheme) ? storedTheme : 'graphite', false);
  const hashView = location.hash.slice(1);
  const storedView = localStorage.getItem('elan-demo-view');
  setView(validViews.has(hashView) ? hashView : (validViews.has(storedView) ? storedView : 'themes'), false);
})();
