/* Trainee App Service Worker — v1
   Cache-first for app shell; network-first fallback for everything else.
   Bump CACHE version to force a refresh after major updates. */

const CACHE = 'traineeapp-v3';

const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './icons/icon.svg',
  './js/theme.js',
  './js/utils.js',
  './js/state.js',
  './js/db.js',
  './js/perms.js',
  './js/notifier.js',
  './js/nav.js',
  './js/auth.js',
  './js/app.js',
  './views/login.js',
  './views/register.js',
  './views/dispatch.js',
  './views/admin/dashboard.js',
  './views/admin/users.js',
  './views/admin/students.js',
  './views/admin/student-detail.js',
  './views/admin/coaches.js',
  './views/admin/coach-detail.js',
  './views/admin/assignments.js',
  './views/admin/programs.js',
  './views/coach/dashboard.js',
  './views/coach/my-trainees.js',
  './views/coach/trainee-detail.js',
  './views/coach/new-evaluation.js',
  './views/coach/evaluations.js',
  './views/coach/leave-requests.js',
  './views/trainee/dashboard.js',
  './views/trainee/absences.js',
  './views/trainee/leave-requests.js',
  './views/trainee/evaluations.js',
  './views/trainee/profile.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL))
      .catch(err => console.warn('[SW] Pre-cache partial failure:', err))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request)
        .then(res => {
          if (res && res.ok && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
