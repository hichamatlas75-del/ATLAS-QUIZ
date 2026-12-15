/**
 * ATLAS QUIZ — Application Bootstrap & Orchestrator
 * Connects State Store, Router, GameEngine, AtlasExplorer, i18n, Audio, Views, and PWA Service Worker.
 */
import { CATEGORIES } from './data/game-rules.js';
import { initGlobalErrorHandlers, registerErrorNotifier, logAppError } from './core/error-handler.js';
import { getLocalDateKey } from './core/storage.js';
import { store } from './core/state.js';
import { router } from './core/router.js';
import { i18n } from './i18n/i18n.js';
import { audioEngine } from './engine/audio-engine.js';
import { computePlayerLevel } from './engine/progression-engine.js';
import { questionEngine } from './engine/question-engine.js';
import { GameEngine } from './engine/game-engine.js';
import { AtlasExplorerController } from './explorer/atlas-explorer.js';
import { icon } from './ui/icons.js';
import { esc, showToast } from './ui/dom.js';
import {
  avatarIcon,
  renderHome,
  renderModes,
  renderCategories,
  renderCategoryDetail,
  openModeSetupModal
} from './ui/views-main.js';
import { renderPlay, updatePlayTimer, renderResults, detachPlayKeyboard } from './ui/views-play.js';
import {
  renderProfile,
  renderStats,
  renderLeaderboard,
  renderShop,
  openCountryModal,
  openSettingsModal
} from './ui/views-other.js';

const THEME_COLORS = {
  theme_midnight: '#070f20',
  theme_ivory: '#f4efe4',
  theme_kasbah: '#1c140e',
  theme_ocean: '#061a22'
};

const engine = new GameEngine(store);

const ctx = {
  store,
  i18n,
  engine,
  explorer: null,
  questionCounts: {},
  lastMatchConfig: null,
  lastMatchSummary: null,
  deferredInstallPrompt: null,
  navigate: (route, params) => router.navigate(route, params),
  render: () => renderCurrentRoute(),
  renderHeader: () => renderHeader(),
  applyVisualPrefs: () => applyVisualPrefs(),
  changeLanguage: (lang) => changeLanguage(lang),
  openModeSetup: (modeId, presetCat = null) => openModeSetupModal(ctx, modeId, presetCat),
  startGame: (cfg) => startGame(cfg),
  resumeSaved: () => resumeSaved(),
  startDailyOrReview: () => startDailyOrReview()
};

ctx.explorer = new AtlasExplorerController(store, i18n, (cfg) => startGame(cfg));

function applyVisualPrefs() {
  const s = store.getState();
  const theme = s.profile.theme || 'theme_midnight';
  document.documentElement.dataset.theme = theme;
  const meta = document.getElementById('meta-theme-color');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme] || '#070f20');

  document.body.classList.toggle('reduced-motion', Boolean(s.settings.reducedMotion));
  audioEngine.configure({ muted: s.settings.muted, volume: s.settings.volume });
}

function changeLanguage(lang) {
  store.update((s) => { s.settings.language = lang; });
  i18n.setLang(lang);
  preloadQuestionCounts(lang);
  renderHeader();
  renderBottomNav();
  renderCurrentRoute();
}

function renderHeader() {
  const header = document.getElementById('app-header');
  if (!header) return;
  const s = store.getState();
  const lv = computePlayerLevel(s.xp);
  const t = i18n.t.bind(i18n);
  const lang = i18n.getLang();

  header.innerHTML = `
    <div class="header-inner">
      <button type="button" class="brand-btn" id="hdr-brand" aria-label="${t('app.name')}">
        <img src="./assets/logos/emblem.svg" alt="" class="brand-emblem" width="36" height="36" />
        <span class="brand-wordmark">
          <span class="brand-name">ATLAS <strong>QUIZ</strong></span>
          <span class="brand-tag">${t('app.subtitle')}</span>
        </span>
      </button>

      <div class="header-controls">
        <button type="button" class="header-chip" id="hdr-profile" aria-label="${t('common.profile')}">
          <span class="header-avatar">${avatarIcon(s.profile.avatar)}</span>
          <span class="header-profile-meta">
            <span class="header-profile-name">${esc(s.profile.name)}</span>
            <span class="header-lvl-badge">${t('cat.level', { l: i18n.formatNumber(lv.level) })}</span>
            <span class="header-xp-sub">${i18n.formatNumber(s.xp)} ${t('common.xp')}</span>
          </span>
        </button>

        <button type="button" class="header-chip header-chip--coins" id="hdr-coins" aria-label="${t('common.coins')}">
          ${icon('coin').replace('<svg', '<svg width="15" height="15"')}
          <span>${i18n.formatNumber(s.coins)}</span>
        </button>

        <span class="lang-select-wrap">
          <select id="hdr-lang" class="lang-select" aria-label="${t('common.language')}">
            <option value="fr" ${lang === 'fr' ? 'selected' : ''}>FR</option>
            <option value="en" ${lang === 'en' ? 'selected' : ''}>EN</option>
            <option value="ar" ${lang === 'ar' ? 'selected' : ''}>AR</option>
          </select>
        </span>

        <button type="button" class="icon-btn" id="hdr-settings" aria-label="${t('common.settings')}">
          ${icon('settings')}
        </button>
      </div>
    </div>`;

  header.querySelector('#hdr-brand')?.addEventListener('click', () => router.navigate('home'));
  header.querySelector('#hdr-profile')?.addEventListener('click', () => router.navigate('profile'));
  header.querySelector('#hdr-coins')?.addEventListener('click', () => router.navigate('shop'));
  header.querySelector('#hdr-lang')?.addEventListener('change', (e) => changeLanguage(e.target.value));
  header.querySelector('#hdr-settings')?.addEventListener('click', () => openSettingsModal(ctx));
}

function renderBottomNav() {
  const nav = document.getElementById('bottom-nav');
  if (!nav) return;
  const t = i18n.t.bind(i18n);
  const route = router.currentRoute;
  const tabs = [
    { id: 'home', label: t('nav.home'), icon: 'home', match: ['home'] },
    { id: 'modes', label: t('nav.play'), icon: 'play', match: ['modes', 'categories', 'category', 'play', 'results'] },
    { id: 'explorer', label: t('nav.explore'), icon: 'globe', match: ['explorer'] },
    { id: 'leaderboard', label: t('nav.ranking'), icon: 'trophy', match: ['leaderboard'] },
    { id: 'profile', label: t('nav.profile'), icon: 'user', match: ['profile', 'stats', 'shop'] }
  ];

  nav.setAttribute('aria-label', t('nav.main'));
  nav.innerHTML = `
    <div class="bottom-nav-inner">
      ${tabs.map((tab) => `
        <button type="button" class="nav-tab ${tab.match.includes(route) ? 'is-active' : ''}" data-tab="${tab.id}" aria-current="${tab.match.includes(route) ? 'page' : 'false'}">
          ${icon(tab.icon)}
          <span>${tab.label}</span>
        </button>`).join('')}
    </div>`;

  nav.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioEngine.playClick();
      router.navigate(btn.getAttribute('data-tab'));
    });
  });
}

function renderCurrentRoute() {
  const main = document.getElementById('app-main');
  if (!main) return;
  const route = router.currentRoute;
  const params = router.routeParams;

  if (route !== 'play') detachPlayKeyboard();
  renderBottomNav();

  switch (route) {
    case 'home':
      renderHome(ctx, main);
      break;
    case 'modes':
      renderModes(ctx, main);
      break;
    case 'categories':
      renderCategories(ctx, main);
      break;
    case 'category':
      renderCategoryDetail(ctx, main, params);
      break;
    case 'play':
      renderPlay(ctx, main);
      break;
    case 'results':
      renderResults(ctx, main, params);
      break;
    case 'explorer':
      ctx.explorer.renderView(main, (country) => openCountryModal(ctx, country));
      break;
    case 'leaderboard':
      renderLeaderboard(ctx, main);
      break;
    case 'stats':
      renderStats(ctx, main);
      break;
    case 'shop':
      renderShop(ctx, main);
      break;
    case 'profile':
      renderProfile(ctx, main);
      break;
    default:
      renderHome(ctx, main);
  }
}

async function startGame(config) {
  const t = i18n.t.bind(i18n);
  try {
    ctx.lastMatchConfig = { ...config };
    const res = await engine.startMatch({ ...config, lang: i18n.getLang() });
    if (res?.alreadyCompletedDaily) {
      showToast(t('quiz.dailyAlready'), 'info');
      router.navigate('results', { dailyDate: res.dateKey });
      return;
    }
    router.navigate('play');
  } catch (err) {
    if (err.message === 'ONLINE_DUEL_DISABLED_NO_BACKEND') {
      showToast(t('mode.onlineDisabledMsg'), 'error', 4200);
    } else if (err.message === 'EMPTY_QUESTION_POOL') {
      showToast(t('quiz.emptyPool'), 'error', 4200);
    } else {
      logAppError('startGame', err, false);
      showToast(t('toast.error'), 'error');
    }
  }
}

function resumeSaved() {
  const saved = store.loadActiveSession();
  if (!saved) {
    renderCurrentRoute();
    return;
  }
  const ok = engine.resumeSavedSession(saved);
  if (ok) {
    showToast(i18n.t('toast.sessionRestored'), 'info');
    // If Time Attack was paused mid-FEEDBACK, advance cleanly
    if (saved.mode === 'time_attack' && saved.phase === 'FEEDBACK') {
      engine.nextQuestion();
    }
    router.navigate('play');
  } else {
    renderCurrentRoute();
  }
}

function startDailyOrReview() {
  const dateKey = getLocalDateKey();
  const existing = store.getState().dailyChallenges?.[dateKey];
  if (existing) {
    router.navigate('results', { dailyDate: dateKey });
  } else {
    startGame({ mode: 'daily', category: 'mixed', dateKey });
  }
}

async function preloadQuestionCounts(lang) {
  const tasks = CATEGORIES.map(async (cat) => {
    try {
      const n = await questionEngine.getCategoryQuestionCount(lang, cat.id);
      ctx.questionCounts[cat.id] = n;
    } catch (_) {
      ctx.questionCounts[cat.id] = 0;
    }
  });
  await Promise.all(tasks);
  if (router.currentRoute === 'home' || router.currentRoute === 'categories' || router.currentRoute === 'category') {
    renderCurrentRoute();
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', () => {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) {
            showToast(i18n.t('pwa.updateReady'), 'info', 5000);
          }
        });
      });
    } catch (err) {
      logAppError('sw.register', err, false);
    }
  });
}

function hideSplash() {
  const splash = document.getElementById('splash-screen');
  if (!splash) return;
  const reduced = store.getState().settings.reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const delay = reduced ? 120 : 650;
  setTimeout(() => {
    splash.classList.add('is-hidden');
    setTimeout(() => splash.remove(), 420);
  }, delay);
}

function bootstrap() {
  initGlobalErrorHandlers();
  registerErrorNotifier((msg) => showToast(msg, 'error'));

  const initialState = store.getState();
  i18n.setLang(initialState.settings.language || 'fr');
  applyVisualPrefs();

  engine.bindCallbacks({
    onStateChange: () => {
      if (router.currentRoute === 'play') {
        renderPlay(ctx, document.getElementById('app-main'));
      }
    },
    onTimerTick: (tick) => updatePlayTimer(tick),
    onMatchFinished: (summary) => {
      ctx.lastMatchSummary = summary;
      renderHeader();
      if (summary.leveledUp) {
        showToast(i18n.t('toast.levelUp', { level: i18n.formatNumber(summary.newLevel) }), 'success', 3800);
      }
      router.navigate('results', { summary });
    }
  });

  router.setBeforeLeaveGuard(() => {
    if (engine.isMatchInProgress()) {
      engine.pauseAndSaveOnLeave();
    }
  });

  router.init(() => {
    renderHeader();
    renderCurrentRoute();
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ctx.deferredInstallPrompt = e;
  });

  window.addEventListener('pagehide', () => {
    if (engine.isMatchInProgress()) {
      engine.pauseAndSaveOnLeave();
    }
  });

  renderHeader();
  const initialHash = (window.location.hash || '').replace(/^#/, '');
  const safeStart = initialHash && initialHash !== 'play' && initialHash !== 'results' ? initialHash : 'home';
  router.navigate(safeStart, {}, false);

  preloadQuestionCounts(i18n.getLang());
  questionEngine.syncRemotePacks().then((res) => {
    if (res?.totalAdded > 0) {
      preloadQuestionCounts(i18n.getLang());
    }
  });
  registerServiceWorker();
  hideSplash();
}

bootstrap();
