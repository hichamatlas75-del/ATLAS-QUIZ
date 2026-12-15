/**
 * ATLAS QUIZ — Play Arena (all 6 modes + Flags) & Results / Review Views
 */
import { GAME_MODES, LIFELINES } from '../data/game-rules.js';
import { renderFlagSvg } from '../data/flags-svg.js';
import { computePlayerLevel } from '../engine/progression-engine.js';
import { icon } from './icons.js';
import { esc, openModal, closeModal, showToast } from './dom.js';

const LETTERS = ['A', 'B', 'C', 'D'];
let keyHandler = null;

export function detachPlayKeyboard() {
  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
  }
}

export function updatePlayTimer({ remainingMs, totalMs, isGlobal }) {
  const fill = document.getElementById('timer-fill');
  const secEl = document.getElementById('timer-seconds');
  if (!fill || !secEl) return;
  const pct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;
  const secs = Math.max(0, Math.ceil(remainingMs / 1000));
  const urgent = isGlobal ? remainingMs <= 10000 : remainingMs <= 5000;
  fill.style.width = `${pct.toFixed(1)}%`;
  fill.classList.toggle('is-urgent', urgent);
  secEl.textContent = `${secs} s`;
  secEl.classList.toggle('is-urgent', urgent);
}

export function renderPlay(ctx, root) {
  detachPlayKeyboard();
  const { engine, store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const match = engine.getActiveMatch();

  if (!match || match.phase === 'FINISHED') {
    ctx.navigate('modes');
    return;
  }

  const state = store.getState();
  const q = engine.getCurrentQuestion();
  const modeSpec = GAME_MODES[match.mode] || GAME_MODES.classic;
  const totalQ = modeSpec.questionCount ? match.questions.length : null;
  const qLabel = totalQ
    ? t('quiz.question', { i: i18n.formatNumber(match.currentIndex + 1), n: i18n.formatNumber(totalQ) })
    : t('quiz.questionN', { i: i18n.formatNumber(match.currentIndex + 1) });

  // Local Duel Handoff Screen (secret pass-and-play)
  if (match.phase === 'DUEL_HANDOFF' && match.duel) {
    const activePlayer = match.duel.players[match.duel.activeSlot];
    const [p1, p2] = match.duel.players;
    root.innerHTML = `
      <section class="quiz-arena view-enter">
        <div class="quiz-topbar">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-quiz-quit">${icon('close')}<span>${t('quiz.quit')}</span></button>
          <div class="quiz-meta-pills">
            <span class="quiz-pill">${qLabel}</span>
            <span class="quiz-pill quiz-pill--score">${esc(p1.name)}: ${i18n.formatNumber(p1.score)}</span>
            <span class="quiz-pill quiz-pill--score">${esc(p2.name)}: ${i18n.formatNumber(p2.score)}</span>
          </div>
        </div>
        <div class="question-card" data-card-skin="${state.profile.cardSkin}" style="text-align:center;padding:var(--space-6) var(--space-5);">
          <div style="display:inline-flex;width:58px;height:58px;border-radius:50%;align-items:center;justify-content:center;background:var(--gold-soft);color:var(--gold-primary);margin-bottom:var(--space-3);">
            ${icon('swords')}
          </div>
          <h1 style="font-size:1.35rem;font-weight:800;margin-bottom:var(--space-2);">${t('quiz.handoffTitle', { name: esc(activePlayer.name) })}</h1>
          <p style="color:var(--text-secondary);font-size:.92rem;max-width:420px;margin:0 auto var(--space-5);">
            ${t('quiz.handoffText', { name: esc(activePlayer.name) })}
          </p>
          <button type="button" class="btn btn-primary" id="btn-duel-ready">${icon('play')}<span>${t('quiz.imReady')}</span></button>
        </div>
      </section>`;

    root.querySelector('#btn-duel-ready')?.addEventListener('click', () => engine.beginDuelPlayerTurn());
    root.querySelector('#btn-quiz-quit')?.addEventListener('click', () => confirmQuit(ctx, match));
    return;
  }

  if (!q) {
    ctx.navigate('modes');
    return;
  }

  const isFeedback = match.phase === 'FEEDBACK' || match.phase === 'DUEL_ROUND_REVEAL';
  const last = match.lastAnswerResult;
  const remMs = match.isGlobalTimer ? match.globalRemainingMs : match.questionRemainingMs;
  const totMs = match.isGlobalTimer ? match.globalDurationMs : match.questionWindowMs;
  const pct = totMs > 0 ? Math.max(0, Math.min(100, (remMs / totMs) * 100)) : 0;
  const secs = Math.max(0, Math.ceil(remMs / 1000));
  const urgent = match.isGlobalTimer ? remMs <= 10000 : remMs <= 5000;

  const livesHtml = typeof match.lives === 'number'
    ? `<span class="quiz-pill quiz-pill--lives" aria-label="${t('quiz.lives')}">${'♥'.repeat(match.lives)}${'♡'.repeat(Math.max(0, match.maxLives - match.lives))}</span>`
    : '';

  const streakHtml = match.streak >= 2
    ? `<span class="quiz-pill quiz-pill--streak">${icon('flame').replace('<svg', '<svg width="14" height="14"')} ${i18n.formatNumber(match.streak)}</span>`
    : '';

  const activePlayerBadge = match.duel
    ? `<span class="status-tag">${esc(match.duel.players[match.duel.activeSlot].name)}</span>`
    : '';

  const flagHtml = q.flagCode
    ? `<div class="question-flag-stage">${renderFlagSvg(q.flagCode)}<span style="font-size:.75rem;color:var(--text-muted);">${t('quiz.flagPrompt')}</span></div>`
    : '';

  const hintHtml = match.hintVisible
    ? `<div class="hint-banner">${icon('lightbulb')}<div><strong>${t('quiz.hint')}:</strong> ${esc(q.hint || q.explanation)}</div></div>`
    : '';

  const optionsHtml = q.options.map((opt, idx) => {
    const eliminated = match.eliminatedOptions.includes(idx);
    let cls = '';
    if (eliminated) cls += ' is-eliminated';
    if (isFeedback && last) {
      if (idx === q.correctAnswer) cls += ' is-correct';
      else if (match.phase === 'FEEDBACK' && idx === last.selectedAnswer && !last.isCorrect) cls += ' is-wrong';
      else if (match.phase === 'DUEL_ROUND_REVEAL' && ((idx === last.selectedAnswer && !last.isCorrect) || (idx === last.player2SelectedAnswer && !last.player2IsCorrect))) {
        cls += ' is-wrong';
      }
    }
    const disabled = match.phase !== 'QUESTION' || eliminated;
    return `
      <button type="button" class="option-btn ${cls}" data-option="${idx}" ${disabled ? 'disabled' : ''}>
        <span class="option-letter">${LETTERS[idx]}</span>
        <span class="option-text">${esc(opt)}</span>
      </button>`;
  }).join('');

  const lifelineIds = ['fifty', 'hint', 'time', 'skip'];
  const lifelineIcons = { fifty: 'half', hint: 'lightbulb', time: 'clock_plus', skip: 'skip' };
  const lifelinesHtml = match.lifelinesAllowed && match.phase === 'QUESTION'
    ? `<div class="lifelines-bar">
        ${lifelineIds.map((id) => {
          const rule = LIFELINES[id];
          const used = match.lifelinesUsed[id] || 0;
          const left = Math.max(0, rule.maxPerMatch - used);
          const cantUse = left === 0 || state.coins < rule.cost || (id === 'fifty' && match.eliminatedOptions.length > 0) || (id === 'hint' && match.hintVisible);
          return `
            <button type="button" class="lifeline-btn" data-lifeline="${id}" ${cantUse ? 'disabled' : ''}>
              ${icon(lifelineIcons[id])}
              <span class="lifeline-label">${t(`lifeline.${id}`)} (${left})</span>
              <span class="lifeline-cost">${i18n.formatNumber(rule.cost)}</span>
            </button>`;
        }).join('')}
      </div>`
    : '';

  let feedbackHtml = '';
  if (match.phase === 'FEEDBACK' && last && modeSpec.showExplanationImmediate) {
    const statusText = last.isCorrect ? t('quiz.correct') : last.isTimeout ? t('quiz.timeout') : t('quiz.wrong');
    const bonusParts = [];
    if (last.pointsEarned > 0) bonusParts.push(t('quiz.points', { p: i18n.formatNumber(last.pointsEarned) }));
    if (last.speedBonus > 0) bonusParts.push(t('quiz.speedBonus', { p: i18n.formatNumber(last.speedBonus) }));
    if (last.comboBonus > 0) bonusParts.push(t('quiz.comboBonus', { p: i18n.formatNumber(last.comboBonus) }));
    const willEnd = (typeof match.lives === 'number' && match.lives <= 0) || (totalQ && match.currentIndex + 1 >= totalQ);
    feedbackHtml = `
      <div class="explanation-panel ${last.isCorrect ? 'explanation-panel--correct' : 'explanation-panel--wrong'}">
        <div class="explanation-status">
          <span>${last.isCorrect ? icon('check') : icon('close')} ${statusText}</span>
          ${bonusParts.length ? `<span class="status-tag">${bonusParts.join(' • ')}</span>` : ''}
        </div>
        <p class="explanation-text"><strong>${t('quiz.explanation')}:</strong> ${esc(last.explanation)}</p>
        ${last.source ? `<div class="explanation-source">${t('quiz.source')}: ${esc(last.source)}</div>` : ''}
        <button type="button" class="btn btn-primary btn-block" id="btn-next-q" style="margin-top:.85rem;">
          <span>${willEnd ? t('quiz.finish') : t('quiz.next')}</span>
          ${icon('arrow_right')}
        </button>
      </div>`;
  } else if (match.phase === 'DUEL_ROUND_REVEAL' && last && match.duel) {
    const [p1, p2] = match.duel.players;
    const p1Ans = last.selectedAnswer >= 0 ? q.options[last.selectedAnswer] : t('quiz.duelNoAnswer');
    const p2Ans = last.player2SelectedAnswer >= 0 ? q.options[last.player2SelectedAnswer] : t('quiz.duelNoAnswer');
    const willEnd = totalQ && match.currentIndex + 1 >= totalQ;
    feedbackHtml = `
      <div class="explanation-panel explanation-panel--correct">
        <div class="explanation-status"><span>${t('quiz.roundResult')}</span></div>
        <div class="kpi-grid" style="margin:.6rem 0;">
          <div class="kpi-card">
            <div style="font-weight:800;font-size:.85rem;">${esc(p1.name)}</div>
            <div style="font-size:.78rem;color:${last.isCorrect ? 'var(--state-success)' : 'var(--state-error)'};">${esc(p1Ans)} (+${i18n.formatNumber(last.pointsEarned)})</div>
          </div>
          <div class="kpi-card">
            <div style="font-weight:800;font-size:.85rem;">${esc(p2.name)}</div>
            <div style="font-size:.78rem;color:${last.player2IsCorrect ? 'var(--state-success)' : 'var(--state-error)'};">${esc(p2Ans)} (+${i18n.formatNumber(last.player2PointsEarned)})</div>
          </div>
        </div>
        <p class="explanation-text"><strong>${t('quiz.explanation')}:</strong> ${esc(last.explanation)}</p>
        ${last.source ? `<div class="explanation-source">${t('quiz.source')}: ${esc(last.source)}</div>` : ''}
        <button type="button" class="btn btn-primary btn-block" id="btn-next-q" style="margin-top:.85rem;">
          <span>${willEnd ? t('quiz.finish') : t('quiz.next')}</span>
          ${icon('arrow_right')}
        </button>
      </div>`;
  }

  root.innerHTML = `
    <section class="quiz-arena view-enter">
      <div class="quiz-topbar">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-quiz-quit">${icon('close')}<span>${t('quiz.quit')}</span></button>
        <div class="quiz-meta-pills">
          <span class="quiz-pill">${qLabel}</span>
          ${match.duel
            ? `<span class="quiz-pill quiz-pill--score">${esc(match.duel.players[0].name)}: ${i18n.formatNumber(match.duel.players[0].score)} • ${esc(match.duel.players[1].name)}: ${i18n.formatNumber(match.duel.players[1].score)}</span>`
            : `<span class="quiz-pill quiz-pill--score">${t('quiz.score')}: ${i18n.formatNumber(match.score)}</span>`}
          ${livesHtml}
          ${streakHtml}
        </div>
      </div>

      <div class="timer-wrap">
        <div class="timer-header">
          <span>${match.isGlobalTimer ? t('quiz.timeAttackLeft') : t('quiz.time')}</span>
          <span id="timer-seconds" class="timer-seconds ${urgent ? 'is-urgent' : ''}">${secs} ${t('unit.s')}</span>
        </div>
        <div class="timer-bar-track"><div id="timer-fill" class="timer-bar-fill ${urgent ? 'is-urgent' : ''}" style="width:${pct.toFixed(1)}%"></div></div>
      </div>

      <article class="question-card" data-card-skin="${state.profile.cardSkin}">
        <div class="question-badges">
          <span class="status-tag">${t(`cat.${q.category}.name`)}</span>
          <span class="difficulty-badge difficulty-badge--${q.difficulty}">${t(`diff.${q.difficulty}`)}</span>
          ${activePlayerBadge}
        </div>
        ${flagHtml}
        <h2 class="question-stem">${esc(q.question)}</h2>
        ${hintHtml}
      </article>

      <div class="options-grid" role="group" aria-label="${t('quiz.questionN', { i: match.currentIndex + 1 })}">
        ${optionsHtml}
      </div>

      ${lifelinesHtml}
      ${feedbackHtml}
    </section>`;

  root.querySelector('#btn-quiz-quit')?.addEventListener('click', () => confirmQuit(ctx, match));

  root.querySelectorAll('[data-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-option'));
      engine.submitAnswer(idx, false);
    });
  });

  root.querySelectorAll('[data-lifeline]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lifeline');
      const res = engine.useLifeline(id);
      if (!res.ok) {
        showToast(t(`lifeline.err.${res.reason}`) || t('toast.error'), 'error');
      } else {
        ctx.renderHeader();
      }
    });
  });

  root.querySelector('#btn-next-q')?.addEventListener('click', () => engine.nextQuestion());

  // Keyboard shortcuts: 1-4 to answer, Enter/Space to advance
  keyHandler = (e) => {
    if (document.getElementById('modal-root') && !document.getElementById('modal-root').hidden) return;
    if (match.phase === 'QUESTION' && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (!match.eliminatedOptions.includes(idx)) {
        engine.submitAnswer(idx, false);
      }
    } else if (isFeedback && (e.key === 'Enter' || e.key === ' ')) {
      const nextBtn = document.getElementById('btn-next-q');
      if (nextBtn) {
        e.preventDefault();
        engine.nextQuestion();
      }
    }
  };
  document.addEventListener('keydown', keyHandler);
}

function confirmQuit(ctx, match) {
  const t = ctx.i18n.t.bind(ctx.i18n);
  if (match.mode === 'duel_local') {
    ctx.engine.stopTimers();
    ctx.engine.match = null;
    ctx.navigate('home');
    return;
  }
  openModal(`
    <div class="modal-header">
      <h2 class="modal-title" id="modal-title">${t('quiz.quitTitle')}</h2>
      <button type="button" class="icon-btn" data-modal-close aria-label="${t('common.close')}">${icon('close')}</button>
    </div>
    <p style="color:var(--text-secondary);font-size:.9rem;margin-bottom:1rem;">${t('quiz.quitText')}</p>
    <div style="display:flex;gap:.6rem;justify-content:flex-end;flex-wrap:wrap;">
      <button type="button" class="btn btn-secondary btn-sm" data-modal-close>${t('quiz.continue')}</button>
      <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-quit">${t('quiz.quitSave')}</button>
    </div>`);
  document.getElementById('btn-confirm-quit')?.addEventListener('click', () => {
    closeModal();
    ctx.engine.pauseAndSaveOnLeave();
    ctx.navigate('home');
  });
}

export function renderResults(ctx, root, params = {}) {
  detachPlayKeyboard();
  const { store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const state = store.getState();

  let summary = params?.summary || null;
  if (!summary && params?.dailyDate && state.dailyChallenges[params.dailyDate]) {
    const d = state.dailyChallenges[params.dailyDate];
    summary = {
      mode: 'daily',
      category: 'mixed',
      score: d.score,
      correct: d.correct,
      wrong: Math.max(0, (d.total || 0) - (d.correct || 0)),
      totalAnswered: d.total,
      accuracy: d.accuracy,
      avgTimeMs: d.avgTimeMs || 0,
      xpEarned: d.xpEarned || 0,
      coinsEarned: d.coinsEarned || 0,
      totalCoinsAdded: d.coinsEarned || 0,
      review: d.review || [],
      isHistorical: true
    };
  }
  if (!summary && typeof params?.historyIndex === 'number') {
    summary = state.history[params.historyIndex] || null;
  }
  if (!summary) {
    summary = ctx.lastMatchSummary || state.history[0] || null;
  }
  if (!summary) {
    ctx.navigate('home');
    return;
  }

  const lv = computePlayerLevel(state.xp);
  const title = t(lv.titleKey);
  const coinsShown = summary.totalCoinsAdded ?? summary.coinsEarned ?? 0;
  const xpShown = summary.totalXpAdded ?? summary.xpEarned ?? 0;
  const isDuel = summary.mode === 'duel_local' && Array.isArray(summary.duelPlayers) && summary.duelPlayers.length === 2;

  let duelHeroHtml = '';
  if (isDuel) {
    const [p1, p2] = summary.duelPlayers;
    const winnerText =
      p1.score > p2.score
        ? t('results.duelWinner', { name: esc(p1.name) })
        : p2.score > p1.score
          ? t('results.duelWinner', { name: esc(p2.name) })
          : t('results.duelDraw');
    duelHeroHtml = `
      <div style="font-size:1.35rem;font-weight:800;color:var(--gold-bright);margin:.5rem 0;">${winnerText}</div>
      <div class="kpi-grid" style="margin-top:.8rem;">
        <div class="kpi-card">
          <div style="font-weight:800;">${esc(p1.name)}</div>
          <div class="kpi-value">${i18n.formatNumber(p1.score)}</div>
          <div class="kpi-label">${i18n.formatNumber(p1.correct)}/${i18n.formatNumber(p1.totalAnswered)} (${i18n.formatNumber(p1.accuracy)}%)</div>
        </div>
        <div class="kpi-card">
          <div style="font-weight:800;">${esc(p2.name)}</div>
          <div class="kpi-value">${i18n.formatNumber(p2.score)}</div>
          <div class="kpi-label">${i18n.formatNumber(p2.correct)}/${i18n.formatNumber(p2.totalAnswered)} (${i18n.formatNumber(p2.accuracy)}%)</div>
        </div>
      </div>`;
  }

  const fxColors = {
    fx_gold: ['#ebd074', '#d4af37', '#f6f4ee'],
    fx_constellation: ['#60a5fa', '#ebd074', '#93c5fd'],
    fx_fireworks: ['#f97316', '#ebd074', '#22c55e', '#38bdf8'],
    fx_starlight: ['#e2e8f0', '#c084fc', '#ebd074']
  }[state.profile.victoryFx] || ['#ebd074', '#d4af37'];

  const showSparks = !state.settings.reducedMotion && (summary.accuracy >= 60 || isDuel) && !summary.isHistorical;
  const sparksHtml = showSparks
    ? `<div class="victory-fx" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => {
        const left = 6 + ((i * 7) % 88);
        const delay = (i % 5) * 120;
        const color = fxColors[i % fxColors.length];
        return `<span class="fx-spark" style="left:${left}%;top:${15 + (i % 3) * 20}%;background:${color};animation-delay:${delay}ms;"></span>`;
      }).join('')}</div>`
    : '';

  const levelUpHtml = summary.leveledUp
    ? `<div class="banner-card banner-card--daily" style="margin-bottom:var(--space-4);">
        <span class="banner-icon banner-icon--daily">${icon('crown')}</span>
        <div class="banner-body">
          <div class="banner-heading">${t('results.levelUp', { level: i18n.formatNumber(summary.newLevel), title: t(`lvl_${summary.newLevel}`) })}</div>
          ${summary.levelRewardCoins ? `<div class="banner-sub">+${i18n.formatNumber(summary.levelRewardCoins)} ${t('common.coins')}</div>` : ''}
        </div>
      </div>`
    : '';

  const badgesHtml = summary.newBadges?.length
    ? `<div class="section-block" style="margin-top:0;margin-bottom:var(--space-4);">
        <h2 class="section-title" style="margin-bottom:.5rem;">${t('results.badge')}</h2>
        <div class="badges-grid">
          ${summary.newBadges.map((b) => `
            <div class="badge-card is-unlocked">
              <span class="badge-emblem">${icon(b.icon)}</span>
              <strong style="font-size:.84rem;">${t(`badge.${b.id}.n`)}</strong>
              <span class="status-tag">+${i18n.formatNumber(b.rewardCoins)}</span>
            </div>`).join('')}
        </div>
      </div>`
    : '';

  const reviewItems = Array.isArray(summary.review) ? summary.review : [];

  root.innerHTML = `
    <div class="view-enter">
      <section class="results-hero" style="position:relative;overflow:hidden;">
        ${sparksHtml}
        <div class="hero-signature">${t(`mode.${summary.mode || 'classic'}.name`)}${summary.category && summary.category !== 'mixed' ? ` • ${t(`cat.${summary.category}.name`)}` : ''}</div>
        <h1 class="section-title" style="font-size:1.35rem;margin-top:.25rem;">${summary.finishReason ? t(`results.reason.${summary.finishReason}`) : t('results.title')}</h1>
        ${isDuel ? duelHeroHtml : `<div class="results-score-big">${i18n.formatNumber(summary.score || 0)}</div><div style="font-size:.82rem;color:var(--text-secondary);">${t('results.score')}</div>`}
      </section>

      ${levelUpHtml}
      ${badgesHtml}

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(summary.accuracy ?? 0)}%</div><div class="kpi-label">${t('results.accuracy')}</div></div>
        <div class="kpi-card"><div class="kpi-value" style="color:var(--state-success);">${i18n.formatNumber(summary.correct ?? 0)}</div><div class="kpi-label">${t('results.correct')}</div></div>
        <div class="kpi-card"><div class="kpi-value" style="color:var(--state-error);">${i18n.formatNumber(summary.wrong ?? 0)}</div><div class="kpi-label">${t('results.wrong')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatSeconds(summary.avgTimeMs || 0)}</div><div class="kpi-label">${t('results.avgTime')}</div></div>
        <div class="kpi-card"><div class="kpi-value">+${i18n.formatNumber(xpShown)}</div><div class="kpi-label">${t('results.xp')}</div></div>
        <div class="kpi-card"><div class="kpi-value">+${i18n.formatNumber(coinsShown)}</div><div class="kpi-label">${t('results.coins')}</div></div>
      </div>

      <div class="banner-card surface-progress" style="margin-bottom:var(--space-4);">
        <div class="banner-body">
          <div class="level-row">
            <span class="level-title-label">${t('home.level', { level: i18n.formatNumber(lv.level), title })}</span>
            <span class="level-xp-text">${i18n.formatNumber(state.xp)} ${t('common.xp')}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${lv.progressPercent}%"></div></div>
        </div>
      </div>

      <div class="results-actions">
        <button type="button" class="btn btn-primary" id="btn-res-replay">${icon('play')}<span>${t('results.replay')}</span></button>
        <button type="button" class="btn btn-secondary" data-nav="modes">${t('results.otherMode')}</button>
        <button type="button" class="btn btn-secondary" data-nav="categories">${t('results.otherCategory')}</button>
        <button type="button" class="btn btn-ghost" data-nav="home">${t('results.home')}</button>
      </div>

      ${reviewItems.length ? `
        <section class="section-block">
          <h2 class="section-title" style="margin-bottom:.75rem;">${t('results.review')} (${i18n.formatNumber(reviewItems.length)})</h2>
          <div class="review-list">
            ${reviewItems.map((item, idx) => {
              const userText = item.selectedAnswer >= 0 && item.options?.[item.selectedAnswer] ? item.options[item.selectedAnswer] : t('results.noAnswer');
              const correctText = item.options?.[item.correctAnswer] || '';
              return `
                <article class="review-item ${item.isCorrect ? 'review-item--correct' : 'review-item--wrong'}">
                  <div style="display:flex;justify-content:space-between;gap:.5rem;margin-bottom:.35rem;font-size:.75rem;color:var(--text-muted);">
                    <span>#${i18n.formatNumber(idx + 1)} • ${item.category ? t(`cat.${item.category}.name`) : ''}</span>
                    <span>${item.difficulty ? t(`diff.${item.difficulty}`) : ''}</span>
                  </div>
                  ${item.flagCode ? `<div style="margin:.35rem 0;">${renderFlagSvg(item.flagCode)}</div>` : ''}
                  <div style="font-weight:700;font-size:.92rem;margin-bottom:.4rem;">${esc(item.question)}</div>
                  <div style="font-size:.82rem;color:${item.isCorrect ? 'var(--state-success)' : 'var(--state-error)'};">
                    <strong>${t('results.yourAnswer')}:</strong> ${esc(userText)}
                  </div>
                  ${!item.isCorrect ? `<div style="font-size:.82rem;color:var(--state-success);margin-top:.15rem;"><strong>${t('results.correctAnswer')}:</strong> ${esc(correctText)}</div>` : ''}
                  <p style="font-size:.8rem;color:var(--text-secondary);margin-top:.4rem;">${esc(item.explanation || '')}</p>
                  ${item.source ? `<div class="explanation-source">${t('quiz.source')}: ${esc(item.source)}</div>` : ''}
                </article>`;
            }).join('')}
          </div>
        </section>` : ''}
    </div>`;

  root.querySelector('#btn-res-replay')?.addEventListener('click', () => {
    if (summary.mode === 'daily') {
      ctx.navigate('modes');
    } else if (ctx.lastMatchConfig) {
      ctx.startGame(ctx.lastMatchConfig);
    } else {
      ctx.startGame({ mode: summary.mode || 'classic', category: summary.category || 'mixed' });
    }
  });
  root.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => ctx.navigate(b.getAttribute('data-nav'))));
}
