/* Anime Fighters Simulator 3D — instalação, cache offline e atualizações (PWA) */
(() => {
  'use strict';

  const qs = (s) => document.querySelector(s);
  let wantReload = false;
  let installPrompt = null;
  let shownWorker = null;

  // ---------- progresso do jogador ----------
  // O progresso fica no localStorage (chave "afs3"), que não é afetado pelo cache do service worker.
  function saveNow() {
    try { if (typeof save === 'function') save(); } catch (e) { /* ignora */ }
  }
  addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

  // Pede ao navegador para não apagar os dados do jogo quando faltar espaço.
  try {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persisted().then((p) => { if (!p) navigator.storage.persist(); }).catch(() => {});
    }
  } catch (e) { /* ignora */ }

  // ---------- aviso na tela ----------
  function bar(text, actions, tone) {
    let el = qs('#pwaBar');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pwaBar';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.className = tone || '';
    el.textContent = '';
    const msg = document.createElement('span');
    msg.textContent = text;
    el.appendChild(msg);
    for (const a of actions || []) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = a.label;
      if (a.secondary) b.className = 'sec';
      b.addEventListener('click', a.run);
      el.appendChild(b);
    }
    el.hidden = false;
    return el;
  }
  function hideBar() { const el = qs('#pwaBar'); if (el) el.hidden = true; }

  // ---------- versão ----------
  function askVersion(worker) {
    return new Promise((resolve) => {
      if (!worker) return resolve(null);
      const ch = new MessageChannel();
      const t = setTimeout(() => resolve(null), 2500);
      ch.port1.onmessage = (e) => { clearTimeout(t); resolve(e.data && e.data.version); };
      try { worker.postMessage({ type: 'GET_VERSION' }, [ch.port2]); } catch (e) { clearTimeout(t); resolve(null); }
    });
  }
  function showVersion(v) {
    if (!v) return;
    const win = qs('#start .win');
    if (!win) return;
    let p = qs('#appVer');
    if (!p) {
      p = document.createElement('p');
      p.id = 'appVer';
      p.className = 'sm';
      p.style.cssText = 'text-align:right;margin:6px 0 0;opacity:.7';
      win.appendChild(p);
    }
    p.textContent = 'Versão ' + v;
  }

  // ---------- atualizações ----------
  async function offerUpdate(worker) {
    if (!worker || worker === shownWorker) return;
    shownWorker = worker;
    const v = await askVersion(worker);
    bar(
      `Nova versão${v ? ' ' + v : ''} baixada. Reinicie o jogo para usar. Seu progresso fica salvo.`,
      [
        { label: 'Reiniciar agora', run: () => { saveNow(); wantReload = true; bar('Reiniciando...', []); worker.postMessage({ type: 'SKIP_WAITING' }); } },
        { label: 'Depois', secondary: true, run: hideBar }
      ],
      'up'
    );
  }

  function watch(reg) {
    if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw || !navigator.serviceWorker.controller) return; // primeira instalação: nada a avisar
      bar('Baixando atualização do jogo...', [], 'dl');
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed') offerUpdate(nw);
        else if (nw.state === 'redundant' && !reg.waiting) hideBar();
      });
    });
  }

  const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && secure) {
    const hadController = !!navigator.serviceWorker.controller;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (wantReload) { saveNow(); location.reload(); return; }
      // Atualização aplicada por outra aba/janela do jogo.
      if (hadController) {
        bar('O jogo foi atualizado em outra janela. Reinicie para continuar na versão nova.', [
          { label: 'Reiniciar', run: () => { saveNow(); location.reload(); } }
        ], 'up');
      }
    });

    addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('./service-worker.js', { scope: './', updateViaCache: 'none' });
        watch(reg);
        const check = () => reg.update().catch(() => {});
        setInterval(check, 30 * 60 * 1000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
        addEventListener('online', check);
        const ready = await navigator.serviceWorker.ready;
        showVersion(await askVersion(navigator.serviceWorker.controller || ready.active));
      } catch (e) {
        console.warn('Service worker não registrado:', e);
      }
    });
  }

  // ---------- botão de instalar ----------
  function installButton() {
    let b = qs('#stPwa');
    if (b) return b;
    const solo = qs('#stSolo');
    if (!solo || !solo.parentElement) return null;
    b = document.createElement('button');
    b.id = 'stPwa';
    b.className = 'hb';
    b.type = 'button';
    b.textContent = '📲 Instalar jogo';
    b.hidden = true;
    b.addEventListener('click', async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      try { await installPrompt.userChoice; } catch (e) { /* ignora */ }
      installPrompt = null;
      b.hidden = true;
    });
    solo.parentElement.appendChild(b);
    return b;
  }
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    const b = installButton();
    if (b) b.hidden = false;
  });
  addEventListener('appinstalled', () => {
    installPrompt = null;
    const b = qs('#stPwa');
    if (b) b.hidden = true;
    bar('Jogo instalado! Abra pelo ícone na tela inicial ou no menu Iniciar.', [{ label: 'OK', run: hideBar }]);
  });
})();
