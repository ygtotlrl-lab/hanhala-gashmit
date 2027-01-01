// sw.js — service worker של האפליקציה
importScripts('./app.config.js');
// מכאן נגזרת גרסת האפליקציה שבבאנר.
var CACHE_NAME = self.APP.id + '-v3';

var CORE = [
  './',
  './index.html',
  './app.config.js',
  './core/boot.js',
  './core/sw.js',
  './core/ui.css',
  './core/fonts/heebo-hebrew.woff2',
  './core/fonts/heebo-latin.woff2',
  './core/fonts/frank-ruhl-libre-hebrew.woff2',
  './core/fonts/frank-ruhl-libre-latin.woff2',
  './core/datepair.js',
  './core/steps.js',
  './core/chart.css',
  './app/style.css',
  './app/style.screens.css',
  './core/util.js',
  './core/icons.js',
  './core/sync.js',
  './core/storage.js',
  './core/mirror.js',
  './core/log.js',
  './core/boot-run.js',
  './core/gauth.js',
  './core/push.js',
  './core/usage.js',
  './core/hebrew.js',
  './core/ui.js',
  './core/rich.js',
  './core/chart.js',
  './core/share.js',
  './app/constants.js',
  './app/state.js',
  './app/domain.js',
  './app/icons.js',
  './app/band.js',
  './app/cheer.js',
  './app/motion.js',
  './app/flag.js',
  './app/screens/cards.js',
  './app/screens/dash.js',
  './app/screens/plan.js',
  './app/screens/home.js', './app/screens/so.js', './app/screens/parnas.js', './app/img/cert-bg.svg', './app/fonts/suez-one-hebrew.woff2', './app/screens/journal.js', './app/screens/screen.js',
  './app/screens/settings.js',
  './app/screens/notes.js',
  './app/screens/salary.js',
  './app/screens/tasks.js',
  './core/snap.js',
  './app/main.js',
  './manifest.json',
  './icons/icon-192.24f822b6.png',
  './icons/badge-96.04c6a16a.png',
  './icons/icon-512.b25aca50.png',
  './icons/icon-maskable-512.676c9474.png',
];

// גרסה נעוצה במדויק ולא major צף — שחרור של הספק שובר את האפליקציה בלי שינוי קוד.
var CDN_ASSETS = [
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.111.0/dist/umd/supabase.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'
];

importScripts('./core/sw.js');
