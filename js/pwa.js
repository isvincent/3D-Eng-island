// PWA support: service worker registration, update prompt, install button, offline badge, shortcuts.
const $ = selector => document.querySelector(selector);

function notify(message, action) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toast-action';
    button.textContent = action.label;
    button.addEventListener('click', action.run, {once: true});
    toast.append(' ', button);
  }
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove('show'), action ? 12000 : 3200);
}

// 1. Service worker (needs https or localhost)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', {scope: './'});
      const offerUpdate = worker => notify('小島有新版本了！', {
        label: '立即更新',
        run: () => worker.postMessage('SKIP_WAITING')
      });
      if (registration.waiting && navigator.serviceWorker.controller) offerUpdate(registration.waiting);
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state !== 'installed') return;
          if (navigator.serviceWorker.controller) offerUpdate(worker);
          else notify('已完成離線保存，沒有網路也能閱讀。');
        });
      });
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloaded) return;
        reloaded = true;
        location.reload();
      });
      // Check for a new version when the app comes back to the foreground.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      });
    } catch (error) {
      console.warn('Service worker registration failed:', error);
    }
  });
}

// 2. Install button (Chromium browsers fire beforeinstallprompt)
let deferredPrompt = null;
const installButton = $('#install-app');
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredPrompt = event;
  if (installButton && !standalone) installButton.hidden = false;
});

installButton?.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  installButton.hidden = true;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice.catch(() => null);
  deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
  if (installButton) installButton.hidden = true;
  deferredPrompt = null;
  notify('已安裝到主畫面，隨時都能回到小島！');
});

// iOS Safari has no install prompt: show a one-time hint instead.
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (isIOS && !standalone && !localStorage.getItem('english-islands-ios-hint')) {
  setTimeout(() => {
    notify('想放到主畫面？點 Safari 的「分享」→「加入主畫面」。');
    try { localStorage.setItem('english-islands-ios-hint', '1'); } catch {}
  }, 4000);
}

// 3. Offline indicator
const offlineBadge = $('#offline-badge');
const syncOnline = () => { if (offlineBadge) offlineBadge.hidden = navigator.onLine; };
window.addEventListener('online', syncOnline);
window.addEventListener('offline', syncOnline);
syncOnline();

// 4. Manifest shortcuts (?open=bag)
const open = new URLSearchParams(location.search).get('open');
if (open) {
  window.addEventListener('load', () => {
    document.querySelector(`[data-action="${CSS.escape(open)}"]`)?.click();
  });
}

// 5. Mark standalone mode for CSS tweaks
if (standalone) document.documentElement.classList.add('standalone');
