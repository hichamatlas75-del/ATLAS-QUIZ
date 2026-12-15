/**
 * ATLAS QUIZ — Main views: Home, Modes, Categories, Category detail
 */
import { CATEGORIES, GAME_MODES, SHOP_ITEMS, BADGES } from '../data/game-rules.js';
import { computePlayerLevel, computeCategoryLevel } from '../engine/progression-engine.js';
import { getLocalDateKey } from '../core/storage.js';
import { icon, categoryIllustration } from './icons.js';
import { esc, openModal, closeModal, showToast } from './dom.js';

export const MODE_ORDER = ['classic', 'time_attack', 'survival', 'daily', 'duel_local', 'duel_online', 'marathon'];

export function avatarIcon(avatarId) {
  const item = SHOP_ITEMS.find((i) => i.id === avatarId);
  return icon(item?.icon || 'globe');
}

export function modeCard(ctx, id) {
  const { i18n, store } = ctx;
  const t = i18n.t.bind(i18n);
  const spec = GAME_MODES[id];
  const disabled = Boolean(spec.disabledPendingBackend);
  const rec = store.getState().stats.modeRecords[id];
  const best = rec?.bestScore ? t('mode.best', { score: i18n.formatNumber(rec.bestScore) }) : '';
  return `
    <button type="button" class="mode-card ${disabled ? 'is-disabled' : ''}" data-mode="${id}" ${disabled ? 'aria-disabled="true"' : ''}>
      <div class="mode-card-top">
        <span class="mode-icon-box" style="background:${spec.accent}26;color:${spec.accent}">${icon(spec.icon)}</span>
        <div>
          <div class="mode-title">${t(`mode.${id}.name`)}</div>
          <div class="mode-desc">${t(`mode.${id}.desc`)}</div>
        </div>
      </div>
      <div class="mode-meta-row">
        <span>${best}</span>
        ${disabled ? `<span class="status-tag status-tag--muted">${t('mode.unavailable')}</span>` : `<span class="status-tag">${icon('play')}</span>`}
      </div>
    </button>`;
}

export function categoryCard(ctx, cat) {
  const { i18n, store } = ctx;
  const t = i18n.t.bind(i18n);
  const cs = store.getState().categoryStats[cat.id];
  const lvl = computeCategoryLevel(cs?.xp || 0);
  const count = ctx.questionCounts[cat.id] ?? 100;
  return `
    <button type="button" class="category-card ${cat.isSignature ? 'category-card--signature' : ''}" data-category="${cat.id}" style="--cat-color:${cat.color};--cat-soft:${cat.colorSoft}">
      <div class="cat-illustration"><span class="cat-icon-badge">${icon(cat.icon)}</span>${categoryIllustration(cat.id)}</div>
      <div>
        <div class="cat-title">${t(`cat.${cat.id}.name`)}</div>
        <div class="cat-desc">${t(`cat.${cat.id}.desc`)}</div>
      </div>
      <div>
        <div class="cat-stats-row"><span>${t('cat.questions', { n: i18n.formatNumber(count) })}</span><span>${t('cat.level', { l: i18n.formatNumber(lvl.level) })}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${lvl.progressPercent}%"></div></div>
      </div>
    </button>`;
}

export function renderHome(ctx, root) {
  const { i18n, store } = ctx;
  const t = i18n.t.bind(i18n);
  const s = store.getState();
  const lv = computePlayerLevel(s.xp);
  const title = t(lv.titleKey);
  const dateKey = getLocalDateKey();
  const daily = s.dailyChallenges[dateKey];
  const saved = store.loadActiveSession();
  const nextLevelNum = lv.level + 1;
  const unlockedSet = new Set(s.unlockedBadges);
  const nextBadges = BADGES.filter((b) => !unlockedSet.has(b.id)).slice(0, 3);
  const lastResults = s.history.slice(0, 4);

  const resumeCard = saved && saved.phase !== 'FINISHED' ? `
    <div class="banner-card banner-card--resume">
      <span class="banner-icon">${icon('play')}</span>
      <div class="banner-body">
        <div class="banner-kicker">${t('home.resume')}</div>
        <div class="banner-heading">${t('home.resumeDesc', { mode: t(`mode.${saved.mode}.name`), n: i18n.formatNumber((saved.currentIndex || 0) + 1) })}</div>
        <div style="display:flex;gap:.5rem;margin-top:.4rem;flex-wrap:wrap">
          <button type="button" class="btn btn-primary btn-sm" id="btn-resume">${t('home.resumeBtn')}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-discard">${t('home.discard')}</button>
        </div>
      </div>
    </div>` : '';

  const dailyCard = `
    <div class="banner-card banner-card--daily">
      <span class="banner-icon banner-icon--daily">${icon('calendar')}</span>
      <div class="banner-body">
        <div class="banner-kicker">${t('home.daily')} • ${i18n.formatDate(dateKey)}</div>
        <div class="banner-heading">${daily ? t('home.dailyDone', { score: i18n.formatNumber(daily.score), correct: i18n.formatNumber(daily.correct), total: i18n.formatNumber(daily.total) }) : t('home.daily')}</div>
        ${daily ? '' : `<div class="banner-sub">${t('home.dailyDesc')}</div>`}
        <button type="button" class="btn ${daily ? 'btn-secondary' : 'btn-primary'} btn-sm" id="btn-daily" style="margin-top:.5rem">${daily ? t('home.dailyReview') : t('home.dailyPlay')}</button>
      </div>
    </div>`;

  root.innerHTML = `
    <section class="hero-card view-enter">
      <div class="hero-backdrop" aria-hidden="true"></div>
      <div class="hero-content">
        <div class="hero-top">
          <div>
            <div class="hero-signature">${t('app.signature')}</div>
            <h1 class="hero-welcome">${t('home.welcome', { name: esc(s.profile.name) })}</h1>
          </div>
        </div>
        <div class="hero-level-box surface-progress">
          <div class="level-row">
            <span class="level-title-label">${t('home.level', { level: i18n.formatNumber(lv.level), title })}</span>
            <span class="level-xp-text">${i18n.formatNumber(s.xp)} ${t('common.xp')}</span>
          </div>
          <div class="progress-track" role="progressbar" aria-valuenow="${lv.progressPercent}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${lv.progressPercent}%"></div></div>
          <div class="level-xp-text" style="margin-top:.35rem">${lv.isMaxLevel ? t('home.maxLevel') : t('home.xpTo', { xp: i18n.formatNumber(lv.xpNeededForNext), level: i18n.formatNumber(nextLevelNum) })}</div>
        </div>
        <div class="hero-actions">
          <button type="button" class="btn btn-primary" id="btn-play-main">${icon('play')}<span>${t('home.play')}</span></button>
          <button type="button" class="btn btn-royal" id="btn-explore-main">${icon('globe')}<span>${t('home.explore')}</span></button>
        </div>
      </div>
    </section>

    <div class="home-split-banners ${resumeCard ? 'has-two' : ''}">${resumeCard}${dailyCard}</div>

    <section class="section-block">
      <div class="section-header"><h2 class="section-title">${t('home.modes')}</h2><button type="button" class="section-link" data-nav="modes">${t('common.seeAll')} ${icon('arrow_right').replace('<svg', '<svg width="14" height="14"')}</button></div>
      <div class="grid-modes">${['classic', 'time_attack', 'survival'].map((m) => modeCard(ctx, m)).join('')}</div>
    </section>

    <section class="section-block">
      <div class="section-header"><h2 class="section-title">${t('home.categories')}</h2><button type="button" class="section-link" data-nav="categories">${t('common.seeAll')}</button></div>
      <div class="grid-categories">${CATEGORIES.map((c) => categoryCard(ctx, c)).join('')}</div>
    </section>

    <section class="section-block">
      <div class="section-header"><h2 class="section-title">${t('home.rewards')}</h2><button type="button" class="section-link" data-nav="shop">${t('home.shop')}</button></div>
      <div class="badges-grid">
        ${nextBadges.map((b) => `<div class="badge-card is-locked"><span class="badge-emblem">${icon(b.icon)}</span><strong style="font-size:.84rem">${t(`badge.${b.id}.n`)}</strong><span style="font-size:.72rem;color:var(--text-secondary)">${t(`badge.${b.id}.d`)}</span><span class="status-tag">+${i18n.formatNumber(b.rewardCoins)} ${icon('coin').replace('<svg', '<svg width="12" height="12"')}</span></div>`).join('') || `<p style="color:var(--text-secondary)">—</p>`}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header"><h2 class="section-title">${t('home.lastResults')}</h2><button type="button" class="section-link" data-nav="stats">${t('home.stats')}</button></div>
      <div class="leaderboard-list">
        ${lastResults.length ? lastResults.map((h, idx) => `
          <button type="button" class="lb-row" data-history="${idx}" style="text-align:start;width:100%">
            <span style="display:flex;flex-direction:column"><strong style="font-size:.88rem">${t(`mode.${h.mode}.name`)} • ${h.category === 'mixed' ? t('mode.allCategories') : t(`cat.${h.category}.name`)}</strong><span style="font-size:.74rem;color:var(--text-muted)">${i18n.formatDate(h.dateKey)} • ${i18n.formatNumber(h.accuracy)}%</span></span>
            <strong style="color:var(--gold-primary)">${i18n.formatNumber(h.score)}</strong>
          </button>`).join('') : `<p style="color:var(--text-secondary);font-size:.88rem">${t('home.noResults')}</p>`}
      </div>
    </section>`;

  root.querySelector('#btn-play-main')?.addEventListener('click', () => ctx.navigate('modes'));
  root.querySelector('#btn-explore-main')?.addEventListener('click', () => ctx.navigate('explorer'));
  root.querySelector('#btn-resume')?.addEventListener('click', () => ctx.resumeSaved());
  root.querySelector('#btn-discard')?.addEventListener('click', () => { store.clearActiveSession(); ctx.render(); });
  root.querySelector('#btn-daily')?.addEventListener('click', () => ctx.startDailyOrReview());
  bindCommon(ctx, root);
}

export function bindCommon(ctx, root) {
  root.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => ctx.navigate(b.getAttribute('data-nav'))));
  root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => ctx.openModeSetup(b.getAttribute('data-mode'))));
  root.querySelectorAll('[data-category]').forEach((b) => b.addEventListener('click', () => ctx.navigate('category', { id: b.getAttribute('data-category') })));
  root.querySelectorAll('[data-history]').forEach((b) => b.addEventListener('click', () => ctx.navigate('results', { historyIndex: Number(b.getAttribute('data-history')) })));
}

export function renderModes(ctx, root) {
  const t = ctx.i18n.t.bind(ctx.i18n);
  root.innerHTML = `
    <div class="view-enter">
      <h1 class="section-title" style="font-size:1.35rem;margin-bottom:.75rem">${t('home.modes')}</h1>
      <div class="grid-modes">${MODE_ORDER.map((m) => modeCard(ctx, m)).join('')}${modeCard(ctx, 'flags')}</div>
    </div>`;
  bindCommon(ctx, root);
}

export function renderCategories(ctx, root) {
  const t = ctx.i18n.t.bind(ctx.i18n);
  root.innerHTML = `
    <div class="view-enter">
      <h1 class="section-title" style="font-size:1.35rem;margin-bottom:.75rem">${t('home.categories')}</h1>
      <div class="grid-categories">${CATEGORIES.map((c) => categoryCard(ctx, c)).join('')}</div>
    </div>`;
  bindCommon(ctx, root);
}

export function renderCategoryDetail(ctx, root, params) {
  const { i18n, store } = ctx;
  const t = i18n.t.bind(i18n);
  const cat = CATEGORIES.find((c) => c.id === params?.id) || CATEGORIES[0];
  const s = store.getState();
  const cs = s.categoryStats[cat.id];
  const lvl = computeCategoryLevel(cs.xp);
  const acc = cs.questionsAnswered ? Math.round((cs.correct / cs.questionsAnswered) * 100) : 0;
  const done = new Set(s.antiAbuse.claimedChallenges);
  const playModes = ['classic', 'time_attack', 'survival', 'marathon', 'duel_local'];

  root.innerHTML = `
    <div class="view-enter" style="--cat-color:${cat.color};--cat-soft:${cat.colorSoft}">
      <button type="button" class="btn btn-ghost btn-sm" data-nav="categories">${icon('arrow_left')}<span>${t('common.back')}</span></button>
      <div class="hero-card" style="margin-top:.75rem">
        <div class="hero-content">
          <div style="display:flex;gap:.9rem;align-items:center">
            <span class="cat-icon-badge" style="width:54px;height:54px;border-radius:14px">${icon(cat.icon)}</span>
            <div><h1 class="hero-welcome" style="font-size:1.45rem">${t(`cat.${cat.id}.name`)}</h1>
            <p style="font-size:.84rem;color:#c9d5eb">${t(`cat.${cat.id}.desc`)}</p></div>
          </div>
          <div>
            <div class="level-row"><span class="level-title-label">${t('cat.level', { l: i18n.formatNumber(lvl.level) })}</span><span class="level-xp-text">${t('cat.questions', { n: i18n.formatNumber(ctx.questionCounts[cat.id] ?? 100) })}</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${lvl.progressPercent}%"></div></div>
          </div>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(cs.played)}</div><div class="kpi-label">${t('cat.played')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(acc)}%</div><div class="kpi-label">${t('cat.accuracy')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(cs.bestScore)}</div><div class="kpi-label">${t('cat.bestScore')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(cs.xp)}</div><div class="kpi-label">${t('common.xp')}</div></div>
      </div>
      <h2 class="section-title" style="margin-bottom:.6rem">${t('cat.play')}</h2>
      <div class="grid-modes">
        ${playModes.map((m) => `<button type="button" class="btn btn-secondary" data-cat-mode="${m}">${icon(GAME_MODES[m].icon)}<span>${t(`mode.${m}.name`)}</span></button>`).join('')}
        ${cat.hasFlagMode ? `<button type="button" class="btn btn-primary" data-cat-mode="flags">${icon('flag')}<span>${t('cat.flagsMode')}</span></button>` : ''}
      </div>
      <h2 class="section-title" style="margin:1.2rem 0 .6rem">${t('cat.challenges')}</h2>
      <div style="display:grid;gap:.6rem">
        ${cat.challenges.map((ch) => `
          <div class="banner-card">
            <div class="banner-body"><div class="banner-heading">${t(`challenge.${ch.id}`)}</div>
            <div class="banner-sub">${t('cat.challengeTarget', { n: i18n.formatNumber(ch.questionCount), acc: i18n.formatNumber(ch.targetAccuracy), coins: i18n.formatNumber(ch.rewardCoins) })}</div></div>
            ${done.has(ch.id) ? `<span class="status-tag" style="background:rgba(34,168,109,.16);color:var(--state-success)">${icon('check').replace('<svg', '<svg width="12" height="12"')} ${t('cat.challengeDone')}</span>` : ''}
            <button type="button" class="btn btn-primary btn-sm" data-challenge="${ch.id}">${icon('play')}</button>
          </div>`).join('')}
      </div>
    </div>`;

  bindCommon(ctx, root);
  root.querySelectorAll('[data-cat-mode]').forEach((b) => b.addEventListener('click', () => ctx.openModeSetup(b.getAttribute('data-cat-mode'), cat.id)));
  root.querySelectorAll('[data-challenge]').forEach((b) => b.addEventListener('click', () => {
    const ch = cat.challenges.find((c) => c.id === b.getAttribute('data-challenge'));
    ctx.startGame({
      mode: ch.type === 'flags' ? 'flags' : 'classic',
      category: cat.id,
      subcategory: ch.subcategory || null,
      difficulty: ch.difficulty || null,
      questionCount: ch.questionCount,
      challengeId: ch.id,
      challengeTargetAccuracy: ch.targetAccuracy,
      challengeRewardCoins: ch.rewardCoins
    });
  }));
}

export function openModeSetupModal(ctx, modeId, presetCategory = null) {
  const { i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const spec = GAME_MODES[modeId];
  if (spec.disabledPendingBackend) {
    showToast(t('mode.onlineDisabledMsg'), 'error', 4500);
    return;
  }
  if (modeId === 'daily') { ctx.startDailyOrReview(); return; }
  const fixedCat = modeId === 'flags' ? 'geography' : null;
  const isDuel = modeId === 'duel_local';
  const catOptions = [`<option value="mixed">${t('mode.allCategories')}</option>`].concat(
    CATEGORIES.map((c) => `<option value="${c.id}" ${presetCategory === c.id ? 'selected' : ''}>${t(`cat.${c.id}.name`)}</option>`)
  ).join('');
  const lives = spec.lives ? ` • ${t('quiz.lives')}: ${spec.lives}` : '';
  openModal(`
    <div class="modal-header"><h2 class="modal-title" id="modal-title">${t(`mode.${modeId}.name`)}</h2>
      <button type="button" class="icon-btn" data-modal-close aria-label="${t('common.close')}">${icon('close')}</button></div>
    <p style="color:var(--text-secondary);font-size:.9rem;margin-bottom:.9rem">${t(`mode.${modeId}.desc`)}</p>
    <p style="font-size:.8rem;color:var(--text-muted);margin-bottom:.9rem">${spec.timePerQuestionSec ? `${spec.timePerQuestionSec} ${t('unit.s')}` : spec.globalTimeSec ? `${spec.globalTimeSec} ${t('unit.s')}` : ''}${lives}</p>
    ${fixedCat ? '' : `<label style="font-size:.8rem;font-weight:700">${t('mode.chooseCategory')}</label>
    <select id="setup-category" class="input-field" style="margin:.3rem 0 .9rem">${catOptions}</select>`}
    ${isDuel ? `<label style="font-size:.8rem;font-weight:700">${t('mode.duelNames')}</label>
      <input id="setup-p1" class="input-field" maxlength="16" value="${t('mode.player1')}" style="margin:.3rem 0">
      <input id="setup-p2" class="input-field" maxlength="16" value="${t('mode.player2')}" style="margin:.3rem 0 .9rem">` : ''}
    <button type="button" class="btn btn-primary btn-block" id="setup-start">${icon('play')}<span>${t('mode.start')}</span></button>`);
  document.getElementById('setup-start')?.addEventListener('click', () => {
    const category = fixedCat || document.getElementById('setup-category')?.value || 'mixed';
    const cfg = { mode: modeId, category };
    if (isDuel) {
      cfg.player1Name = (document.getElementById('setup-p1')?.value || '').trim().slice(0, 16) || t('mode.player1');
      cfg.player2Name = (document.getElementById('setup-p2')?.value || '').trim().slice(0, 16) || t('mode.player2');
    }
    closeModal();
    ctx.startGame(cfg);
  });
}
