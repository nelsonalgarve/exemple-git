(() => {
  'use strict';

  async function ungzipText(url) {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Chargement impossible (${response.status})`);
    if (!('DecompressionStream' in window)) {
      throw new Error('Ce navigateur ne prend pas en charge la décompression nécessaire à cette démonstration.');
    }
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).text();
  }

  async function boot() {
    const [pageHtml, css] = await Promise.all([
      ungzipText('payload.html.gz'),
      ungzipText('styles.css.gz')
    ]);

    const parsed = new DOMParser().parseFromString(pageHtml, 'text/html');
    const style = document.createElement('style');
    style.dataset.demoStyles = 'true';
    style.textContent = css;
    document.head.appendChild(style);

    const parsedTitle = parsed.querySelector('title');
    if (parsedTitle) document.title = parsedTitle.textContent;
    document.documentElement.lang = parsed.documentElement.lang || 'fr';
    document.documentElement.dataset.theme = parsed.documentElement.dataset.theme || 'graphite';
    document.documentElement.dataset.view = parsed.documentElement.dataset.view || 'themes';
    document.body.innerHTML = parsed.body.innerHTML;

    const app = document.createElement('script');
    app.src = 'app.js';
    app.defer = false;
    document.body.appendChild(app);
  }

  boot().catch((error) => {
    console.error(error);
    const boot = document.getElementById('boot');
    if (!boot) return;
    const card = boot.querySelector('.boot-card');
    const message = document.createElement('p');
    message.className = 'boot-error';
    message.textContent = `La démonstration n’a pas pu être chargée : ${error.message}`;
    card?.appendChild(message);
  });
})();
