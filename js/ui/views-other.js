/**
 * ATLAS QUIZ — Secondary Views: Profile, Statistics, Local Leaderboards, Shop, Settings & Country Dossier Modal
 */
import { APP_VERSION, CATEGORIES, BADGES, SHOP_ITEMS, GAME_MODES, SUPPORTED_LANGUAGES } from '../data/game-rules.js';
import { renderFlagSvg } from '../data/flags-svg.js';
import { computePlayerLevel, computeCategoryLevel, getFavoriteCategory } from '../engine/progression-engine.js';
import { purchaseOrEquipShopItem } from '../engine/economy-engine.js';
import { getLocalDateKey, getWeekKey, getMonthKey } from '../core/storage.js';
import { audioEngine } from '../engine/audio-engine.js';
import { icon } from './icons.js';
import { esc, openModal, closeModal, showToast } from './dom.js';
import { avatarIcon } from './views-main.js';

let activeShopTab = 'themes';
let activeLbTab = 'general';
let activeLbCategory = 'all';

export function renderProfile(ctx, root) {
  const { store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const s = store.getState();
  const lv = computePlayerLevel(s.xp);
  const rate = s.stats.questionsAnswered ? Math.round((s.stats.totalCorrect / s.stats.questionsAnswered) * 100) : 0;
  const avgMs = s.stats.questionsAnswered ? Math.round(s.stats.totalResponseTimeMs / s.stats.questionsAnswered) : 0;
  const favCatId = getFavoriteCategory(s);
  const unlockedSet = new Set(s.unlockedBadges);

  root.innerHTML = `
    <div class="view-enter">
      <div class="hero-card">
        <div class="hero-content">
          <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;">
            <div class="avatar-showcase" data-frame="${s.profile.frame}">${avatarIcon(s.profile.avatar)}</div>
            <div style="flex:1;min-width:180px;">
              <h1 class="hero-welcome" style="font-size:1.35rem;">${esc(s.profile.name)}</h1>
              <div style="font-size:.84rem;color:#ebd074;font-weight:700;">${t('home.level', { level: i18n.formatNumber(lv.level), title: t(lv.titleKey) })}</div>
              <div style="display:flex;gap:.5rem;margin-top:.5rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary btn-sm" id="btn-edit-name">${t('profile.edit')}</button>
                <button type="button" class="btn btn-primary btn-sm" data-nav="shop">${icon('shop')}<span>${t('home.shop')}</span></button>
                <button type="button" class="btn btn-ghost btn-sm" data-nav="stats" style="color:#f6f4ee;">${t('home.stats')}</button>
              </div>
            </div>
          </div>
          <div class="hero-level-box surface-progress">
            <div class="level-row">
              <span class="level-title-label">${t('profile.xpTotal')}: ${i18n.formatNumber(s.xp)} ${t('common.xp')}</span>
              <span class="level-xp-text">${i18n.formatNumber(s.coins)} ${t('common.coins')}</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${lv.progressPercent}%"></div></div>
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(s.stats.gamesPlayed)}</div><div class="kpi-label">${t('profile.games')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(rate)}%</div><div class="kpi-label">${t('profile.rate')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(s.stats.bestScore)}</div><div class="kpi-label">${t('profile.bestScore')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatSeconds(avgMs)}</div><div class="kpi-label">${t('profile.avgTime')}</div></div>
        <div class="kpi-card"><div class="kpi-value" style="font-size:1rem;">${favCatId ? t(`cat.${favCatId}.name`) : t('common.none')}</div><div class="kpi-label">${t('profile.favCat')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(s.unlockedBadges.length)}/${i18n.formatNumber(BADGES.length)}</div><div class="kpi-label">${t('profile.badges')}</div></div>
      </div>

      <section class="section-block">
        <h2 class="section-title" style="margin-bottom:.65rem;">${t('profile.catProgress')}</h2>
        <div class="chart-card" style="display:grid;gap:.65rem;">
          ${CATEGORIES.map((cat) => {
            const cs = s.categoryStats[cat.id];
            const clv = computeCategoryLevel(cs.xp);
            const acc = cs.questionsAnswered ? Math.round((cs.correct / cs.questionsAnswered) * 100) : 0;
            return `
              <div class="cat-perf-row">
                <div style="display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:.25rem;">
                  <strong>${t(`cat.${cat.id}.name`)}</strong>
                  <span style="color:var(--text-secondary);">${t('cat.level', { l: i18n.formatNumber(clv.level) })} • ${i18n.formatNumber(acc)}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${clv.progressPercent}%;background:${cat.color};"></div></div>
              </div>`;
          }).join('')}
        </div>
      </section>

      <section class="section-block">
        <div class="section-header">
          <h2 class="section-title">${t('profile.badges')}</h2>
          <span class="status-tag">${t('profile.badgesCount', { n: i18n.formatNumber(s.unlockedBadges.length), total: i18n.formatNumber(BADGES.length) })}</span>
        </div>
        <div class="badges-grid">
          ${BADGES.map((b) => {
            const ok = unlockedSet.has(b.id);
            const dt = s.badgeUnlockDates?.[b.id];
            return `
              <div class="badge-card ${ok ? 'is-unlocked' : 'is-locked'}">
                <span class="badge-emblem">${icon(b.icon)}</span>
                <strong style="font-size:.84rem;">${t(`badge.${b.id}.n`)}</strong>
                <span style="font-size:.72rem;color:var(--text-secondary);">${t(`badge.${b.id}.d`)}</span>
                <span class="status-tag">${ok && dt ? t('profile.unlockedOn', { date: i18n.formatDate(dt) }) : `+${i18n.formatNumber(b.rewardCoins)}`}</span>
              </div>`;
          }).join('')}
        </div>
      </section>

      <section class="section-block">
        <h2 class="section-title" style="margin-bottom:.65rem;">${t('profile.history')}</h2>
        <div class="leaderboard-list">
          ${s.history.length ? s.history.slice(0, 12).map((h, idx) => `
            <button type="button" class="lb-row" data-history="${idx}" style="text-align:start;width:100%;">
              <span style="display:flex;flex-direction:column;">
                <strong style="font-size:.86rem;">${t(`mode.${h.mode}.name`)} • ${h.category === 'mixed' ? t('mode.allCategories') : t(`cat.${h.category}.name`)}</strong>
                <span style="font-size:.73rem;color:var(--text-muted);">${i18n.formatDate(h.dateKey)} • ${i18n.formatNumber(h.correct)}/${i18n.formatNumber(h.totalAnswered)} (${i18n.formatNumber(h.accuracy)}%)</span>
              </span>
              <strong style="color:var(--gold-primary);">${i18n.formatNumber(h.score)}</strong>
            </button>`).join('') : `<p style="color:var(--text-secondary);font-size:.88rem;">${t('profile.noHistory')}</p>`}
        </div>
      </section>

      <p style="font-size:.75rem;color:var(--text-muted);margin-top:var(--space-5);text-align:center;">${t('profile.syncNote')}</p>
    </div>`;

  root.querySelector('#btn-edit-name')?.addEventListener('click', () => {
    openModal(`
      <div class="modal-header">
        <h2 class="modal-title" id="modal-title">${t('profile.name')}</h2>
        <button type="button" class="icon-btn" data-modal-close aria-label="${t('common.close')}">${icon('close')}</button>
      </div>
      <input id="input-player-name" class="input-field" maxlength="20" value="${esc(s.profile.name)}" style="margin-bottom:1rem;" />
      <button type="button" class="btn btn-primary btn-block" id="btn-save-name">${t('profile.save')}</button>`);
    document.getElementById('btn-save-name')?.addEventListener('click', () => {
      const val = (document.getElementById('input-player-name')?.value || '').trim().slice(0, 20);
      if (val) {
        store.update((st) => { st.profile.name = val; });
        closeModal();
        ctx.renderHeader();
        ctx.render();
      }
    });
  });

  root.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => ctx.navigate(b.getAttribute('data-nav'))));
  root.querySelectorAll('[data-history]').forEach((b) => b.addEventListener('click', () => ctx.navigate('results', { historyIndex: Number(b.getAttribute('data-history')) })));
}

export function renderStats(ctx, root) {
  const { store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const s = store.getState();
  const rate = s.stats.questionsAnswered ? Math.round((s.stats.totalCorrect / s.stats.questionsAnswered) * 100) : 0;
  const avgMs = s.stats.questionsAnswered ? Math.round(s.stats.totalResponseTimeMs / s.stats.questionsAnswered) : 0;

  // Build last 7 days XP series
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getLocalDateKey(d);
    const bucket = s.stats.dailyActivity?.[key] || { xp: 0, played: 0 };
    days.push({ key, label: key.slice(5), xp: bucket.xp || 0 });
  }
  const maxXp = Math.max(50, ...days.map((d) => d.xp));

  const barSvg = `
    <svg viewBox="0 0 350 130" style="width:100%;height:auto;" role="img" aria-label="${t('stats.weekly')}">
      ${days.map((d, i) => {
        const x = 14 + i * 48;
        const h = Math.max(4, Math.round((d.xp / maxXp) * 86));
        const y = 98 - h;
        return `
          <g>
            <rect x="${x}" y="${y}" width="28" height="${h}" rx="6" fill="url(#goldBarGrad)" />
            <text x="${x + 14}" y="${y - 5}" text-anchor="middle" fill="currentColor" font-size="9" opacity="0.8">${d.xp > 0 ? d.xp : ''}</text>
            <text x="${x + 14}" y="116" text-anchor="middle" fill="currentColor" font-size="9" opacity="0.65">${d.label}</text>
          </g>`;
      }).join('')}
      <defs>
        <linearGradient id="goldBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ebd074" />
          <stop offset="100%" stop-color="#a8841e" />
        </linearGradient>
      </defs>
    </svg>`;

  const modesList = ['classic', 'time_attack', 'survival', 'daily', 'duel_local', 'marathon', 'flags'];

  root.innerHTML = `
    <div class="view-enter">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.75rem;">
        <h1 class="section-title" style="font-size:1.35rem;">${t('stats.title')}</h1>
        <button type="button" class="btn btn-ghost btn-sm" data-nav="profile">${icon('arrow_left')}<span>${t('nav.profile')}</span></button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(s.stats.gamesPlayed)}</div><div class="kpi-label">${t('stats.games')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(s.stats.questionsAnswered)}</div><div class="kpi-label">${t('stats.answered')}</div></div>
        <div class="kpi-card"><div class="kpi-value" style="color:var(--state-success);">${i18n.formatNumber(s.stats.totalCorrect)}</div><div class="kpi-label">${t('stats.correct')}</div></div>
        <div class="kpi-card"><div class="kpi-value" style="color:var(--state-error);">${i18n.formatNumber(s.stats.totalWrong)}</div><div class="kpi-label">${t('stats.wrong')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(rate)}%</div><div class="kpi-label">${t('stats.rate')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatSeconds(avgMs)}</div><div class="kpi-label">${t('stats.avgTime')}</div></div>
        <div class="kpi-card"><div class="kpi-value">${i18n.formatNumber(s.stats.bestStreak)}</div><div class="kpi-label">${t('stats.bestStreak')}</div></div>
      </div>

      <section class="section-block">
        <h2 class="section-title" style="margin-bottom:.6rem;">${t('stats.weekly')}</h2>
        <div class="chart-card">${barSvg}</div>
      </section>

      <section class="section-block">
        <h2 class="section-title" style="margin-bottom:.6rem;">${t('stats.byCategory')}</h2>
        <div class="chart-card" style="display:grid;gap:.65rem;">
          ${CATEGORIES.map((cat) => {
            const cs = s.categoryStats[cat.id];
            const acc = cs.questionsAnswered ? Math.round((cs.correct / cs.questionsAnswered) * 100) : 0;
            return `
              <div class="cat-perf-row">
                <div style="display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:.25rem;">
                  <strong>${t(`cat.${cat.id}.name`)}</strong>
                  <span style="color:var(--text-secondary);">${i18n.formatNumber(cs.correct)}/${i18n.formatNumber(cs.questionsAnswered)} (${i18n.formatNumber(acc)}%)</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${acc}%;background:${cat.color};"></div></div>
              </div>`;
          }).join('')}
        </div>
      </section>

      <section class="section-block">
        <h2 class="section-title" style="margin-bottom:.6rem;">${t('stats.modeRecords')}</h2>
        <div class="leaderboard-list">
          ${modesList.map((m) => {
            const rec = s.stats.modeRecords[m] || { bestScore: 0, played: 0 };
            return `
              <div class="lb-row">
                <span><strong>${t(`mode.${m}.name`)}</strong> <span style="font-size:.75rem;color:var(--text-muted);">(${i18n.formatNumber(rec.played || 0)})</span></span>
                <strong style="color:var(--gold-primary);">${i18n.formatNumber(rec.bestScore || 0)}</strong>
              </div>`;
          }).join('')}
        </div>
      </section>
    </div>`;

  root.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => ctx.navigate(b.getAttribute('data-nav'))));
}

export function renderLeaderboard(ctx, root) {
  const { store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const s = store.getState();
  const curWeek = getWeekKey();
  const curMonth = getMonthKey();

  let entries = [...(s.leaderboard || [])];
  if (activeLbTab === 'weekly') {
    entries = entries.filter((e) => e.weekKey === curWeek);
  } else if (activeLbTab === 'monthly') {
    entries = entries.filter((e) => e.monthKey === curMonth);
  } else if (activeLbTab === 'category' && activeLbCategory !== 'all') {
    entries = entries.filter((e) => e.category === activeLbCategory);
  }
  entries.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
  entries = entries.slice(0, 30);

  const tabs = [
    { id: 'general', label: t('lb.general') },
    { id: 'category', label: t('lb.category') },
    { id: 'weekly', label: t('lb.weekly') },
    { id: 'monthly', label: t('lb.monthly') }
  ];

  const surv = s.stats.modeRecords.survival || { bestScore: 0, bestStreak: 0 };

  root.innerHTML = `
    <div class="view-enter">
      <h1 class="section-title" style="font-size:1.35rem;margin-bottom:.5rem;">${t('lb.title')}</h1>
      <div class="banner-card" style="margin-bottom:var(--space-4);padding:.75rem 1rem;">
        <div class="banner-body"><span style="font-size:.8rem;color:var(--text-secondary);">${t('lb.localNote')}</span></div>
      </div>

      <div class="continent-pills" role="tablist" style="margin-bottom:var(--space-3);">
        ${tabs.map((tb) => `<button type="button" class="pill-btn ${activeLbTab === tb.id ? 'is-active' : ''}" data-lb-tab="${tb.id}">${tb.label}</button>`).join('')}
      </div>

      ${activeLbTab === 'category' ? `
        <select id="lb-cat-select" class="input-field" style="margin-bottom:var(--space-3);">
          <option value="all" ${activeLbCategory === 'all' ? 'selected' : ''}>${t('lb.allCategories')}</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${activeLbCategory === c.id ? 'selected' : ''}>${t(`cat.${c.id}.name`)}</option>`).join('')}
        </select>` : ''}

      <div class="banner-card" style="margin-bottom:var(--space-3);padding:.7rem 1rem;">
        <div class="banner-body" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem;">
          <span style="font-size:.82rem;font-weight:700;">${t('lb.survival')}</span>
          <span class="status-tag">${i18n.formatNumber(surv.bestScore || 0)} ${t('common.points')} • ${t('quiz.streak')}: ${i18n.formatNumber(surv.bestStreak || 0)}</span>
        </div>
      </div>

      <div class="leaderboard-list">
        ${entries.length ? entries.map((e, i) => `
          <div class="lb-row">
            <div style="display:flex;align-items:center;gap:.75rem;min-width:0;">
              <span class="lb-rank">#${i18n.formatNumber(i + 1)}</span>
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(e.playerName)}</div>
                <div style="font-size:.73rem;color:var(--text-muted);">
                  ${t(`mode.${e.mode || 'classic'}.name`)} • ${e.category === 'mixed' ? t('mode.allCategories') : t(`cat.${e.category}.name`)} • ${i18n.formatDate(e.dateKey)}
                </div>
              </div>
            </div>
            <div style="text-align:end;flex-shrink:0;">
              <div style="font-weight:800;color:var(--gold-primary);">${i18n.formatNumber(e.score)}</div>
              <div style="font-size:.72rem;color:var(--text-muted);">${i18n.formatNumber(e.accuracy || 0)}%</div>
            </div>
          </div>`).join('') : `<p style="color:var(--text-secondary);font-size:.9rem;padding:1rem 0;">${t('lb.empty')}</p>`}
      </div>
    </div>`;

  root.querySelectorAll('[data-lb-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      activeLbTab = b.getAttribute('data-lb-tab');
      renderLeaderboard(ctx, root);
    });
  });
  root.querySelector('#lb-cat-select')?.addEventListener('change', (e) => {
    activeLbCategory = e.target.value;
    renderLeaderboard(ctx, root);
  });
}

export function renderShop(ctx, root) {
  const { store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const s = store.getState();
  const categories = ['themes', 'avatars', 'frames', 'cards', 'effects'];
  const items = SHOP_ITEMS.filter((i) => i.category === activeShopTab);

  const isEquipped = (item) =>
    (item.category === 'themes' && s.profile.theme === item.id) ||
    (item.category === 'avatars' && s.profile.avatar === item.id) ||
    (item.category === 'frames' && s.profile.frame === item.id) ||
    (item.category === 'cards' && s.profile.cardSkin === item.id) ||
    (item.category === 'effects' && s.profile.victoryFx === item.id);

  root.innerHTML = `
    <div class="view-enter">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-bottom:.5rem;">
        <h1 class="section-title" style="font-size:1.35rem;">${t('shop.title')}</h1>
        <span class="header-chip header-chip--coins">${icon('coin').replace('<svg', '<svg width="15" height="15"')} ${i18n.formatNumber(s.coins)}</span>
      </div>
      <p style="font-size:.78rem;color:var(--text-muted);margin-bottom:var(--space-3);">${t('shop.note')}</p>

      <div class="continent-pills" role="tablist" style="margin-bottom:var(--space-4);">
        ${categories.map((c) => `<button type="button" class="pill-btn ${activeShopTab === c ? 'is-active' : ''}" data-shop-tab="${c}">${t(`shop.cat.${c}`)}</button>`).join('')}
      </div>

      <div class="shop-grid">
        ${items.map((item) => {
          const unlocked = s.unlockedItems.includes(item.id);
          const equipped = isEquipped(item);
          let preview = `<span class="badge-emblem">${icon(item.icon || 'star')}</span>`;
          if (item.category === 'themes') {
            preview = `<span class="badge-emblem" style="background:${item.previewColor};border:2px solid var(--gold-border);"></span>`;
          } else if (item.category === 'frames') {
            preview = `<div class="avatar-showcase" style="width:48px;height:48px;" data-frame="${item.id}">${avatarIcon(s.profile.avatar)}</div>`;
          }
          const btnLabel = equipped ? t('shop.equipped') : unlocked ? t('shop.equip') : `${t('shop.buy')} (${i18n.formatNumber(item.cost)})`;
          return `
            <div class="shop-card ${equipped ? 'is-unlocked' : ''}">
              ${preview}
              <strong style="font-size:.86rem;">${t(`item.${item.id}`)}</strong>
              <button type="button" class="btn ${equipped ? 'btn-ghost' : unlocked ? 'btn-secondary' : 'btn-primary'} btn-sm btn-block" data-shop-item="${item.id}" ${equipped ? 'disabled' : ''}>
                ${btnLabel}
              </button>
            </div>`;
        }).join('')}
      </div>
    </div>`;

  root.querySelectorAll('[data-shop-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      activeShopTab = b.getAttribute('data-shop-tab');
      renderShop(ctx, root);
    });
  });

  root.querySelectorAll('[data-shop-item]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-shop-item');
      const res = purchaseOrEquipShopItem(store, id);
      if (!res.ok) {
        showToast(t('shop.notEnough'), 'error');
        return;
      }
      audioEngine.playUnlock();
      ctx.applyVisualPrefs();
      ctx.renderHeader();
      showToast(res.action === 'purchased_and_equipped' ? t('shop.purchased') : t('shop.equippedToast'), 'success');
      renderShop(ctx, root);
    });
  });
}

export function openCountryModal(ctx, country) {
  const { store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const lang = i18n.getLang();
  const s = store.getState();
  const bestAcc = s.explorer?.countryBestAccuracy?.[country.code];

  openModal(`
    <div class="modal-header">
      <div style="display:flex;align-items:center;gap:.75rem;">
        ${renderFlagSvg(country.code)}
        <div>
          <h2 class="modal-title" id="modal-title">${esc(country.name[lang] || country.name.fr)}</h2>
          ${bestAcc != null ? `<div style="font-size:.76rem;color:var(--gold-primary);font-weight:700;">${t('country.best', { acc: i18n.formatNumber(bestAcc) })}</div>` : ''}
        </div>
      </div>
      <button type="button" class="icon-btn" data-modal-close aria-label="${t('common.close')}">${icon('close')}</button>
    </div>

    <div class="dossier-facts">
      <div class="fact-box"><div class="fact-label">${t('country.capital')}</div><div class="fact-value">${esc(country.capital[lang] || country.capital.fr)}</div></div>
      <div class="fact-box"><div class="fact-label">${t('country.language')}</div><div class="fact-value">${esc(country.language[lang] || country.language.fr)}</div></div>
      <div class="fact-box"><div class="fact-label">${t('country.currency')}</div><div class="fact-value">${esc(country.currency[lang] || country.currency.fr)}</div></div>
      <div class="fact-box"><div class="fact-label">${t('country.monument')}</div><div class="fact-value">${esc(country.monument[lang] || country.monument.fr)}</div></div>
    </div>

    <p style="font-size:.84rem;color:var(--text-secondary);margin-bottom:.55rem;"><strong>${t('country.geography')}:</strong> ${esc(country.geography[lang] || country.geography.fr)}</p>
    <p style="font-size:.84rem;color:var(--text-secondary);margin-bottom:.75rem;"><strong>${t('country.culture')}:</strong> ${esc(country.culture[lang] || country.culture.fr)}</p>
    <p style="font-size:.74rem;color:var(--text-muted);margin-bottom:1rem;">${t('country.quizNote')}</p>

    <div style="display:grid;gap:.55rem;">
      <button type="button" class="btn btn-primary btn-block" id="btn-country-quiz">${icon('play')}<span>${t('country.startQuiz')}</span></button>
      ${country.code === 'MA' ? `<button type="button" class="btn btn-royal btn-block" id="btn-country-morocco-trail">${icon('zellige')}<span>${t('country.moroccoTrail')}</span></button>` : ''}
    </div>`);

  document.getElementById('btn-country-quiz')?.addEventListener('click', () => {
    closeModal();
    ctx.startGame({
      mode: 'classic',
      category: country.code === 'MA' ? 'morocco' : 'mixed',
      countryCode: country.code,
      countryKeywords: country.keywords || [],
      questionCount: 10,
      titleLabel: country.name[lang] || country.name.fr
    });
  });

  document.getElementById('btn-country-morocco-trail')?.addEventListener('click', () => {
    closeModal();
    ctx.explorer.mode = 'morocco';
    ctx.render();
  });
}

export function openSettingsModal(ctx) {
  const { store, i18n } = ctx;
  const t = i18n.t.bind(i18n);
  const s = store.getState();

  openModal(`
    <div class="modal-header">
      <h2 class="modal-title" id="modal-title">${t('settings.title')}</h2>
      <button type="button" class="icon-btn" data-modal-close aria-label="${t('common.close')}">${icon('close')}</button>
    </div>

    <div class="settings-row">
      <label for="set-lang" style="font-weight:700;font-size:.88rem;">${t('settings.language')}</label>
      <select id="set-lang" class="input-field" style="width:auto;min-width:120px;">
        <option value="fr" ${s.settings.language === 'fr' ? 'selected' : ''}>Français</option>
        <option value="en" ${s.settings.language === 'en' ? 'selected' : ''}>English</option>
        <option value="ar" ${s.settings.language === 'ar' ? 'selected' : ''}>العربية</option>
      </select>
    </div>

    <div class="settings-row">
      <label for="set-sound" style="font-weight:700;font-size:.88rem;">${t('settings.sound')}</label>
      <input type="checkbox" id="set-sound" ${!s.settings.muted ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--gold-primary);" />
    </div>

    <div class="settings-row">
      <label for="set-vol" style="font-weight:700;font-size:.88rem;">${t('settings.volume')}</label>
      <input type="range" id="set-vol" min="0" max="100" value="${Math.round((s.settings.volume ?? 0.75) * 100)}" style="width:140px;accent-color:var(--gold-primary);" />
    </div>

    <div class="settings-row">
      <label for="set-motion" style="font-weight:700;font-size:.88rem;">${t('settings.reducedMotion')}</label>
      <input type="checkbox" id="set-motion" ${s.settings.reducedMotion ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--gold-primary);" />
    </div>

    ${ctx.deferredInstallPrompt ? `
      <div style="margin-top:.85rem;">
        <button type="button" class="btn btn-primary btn-block btn-sm" id="btn-pwa-install">${t('settings.pwaInstall')}</button>
      </div>` : ''}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:.55rem;margin-top:1rem;">
      <button type="button" class="btn btn-secondary btn-sm" id="btn-export-save">${t('settings.export')}</button>
      <label class="btn btn-secondary btn-sm" style="cursor:pointer;text-align:center;">
        ${t('settings.import')}
        <input type="file" id="input-import-save" accept="application/json" style="display:none;" />
      </label>
    </div>

    <div style="margin-top:.75rem;">
      <button type="button" class="btn btn-ghost btn-sm btn-block" id="btn-reset-profile" style="color:var(--state-error);">${t('settings.reset')}</button>
    </div>

    <p style="font-size:.74rem;color:var(--text-muted);text-align:center;margin-top:1rem;">
      ${t('settings.offline')} • ${t('settings.version', { v: APP_VERSION })}
    </p>`);

  document.getElementById('set-lang')?.addEventListener('change', (e) => {
    const lang = e.target.value;
    if (SUPPORTED_LANGUAGES.includes(lang)) {
      ctx.changeLanguage(lang);
      closeModal();
    }
  });

  document.getElementById('set-sound')?.addEventListener('change', (e) => {
    const muted = !e.target.checked;
    store.update((st) => { st.settings.muted = muted; });
    audioEngine.configure({ muted });
    if (!muted) audioEngine.playClick();
  });

  document.getElementById('set-vol')?.addEventListener('input', (e) => {
    const volume = Number(e.target.value) / 100;
    store.update((st) => { st.settings.volume = volume; });
    audioEngine.configure({ volume });
  });

  document.getElementById('set-motion')?.addEventListener('change', (e) => {
    const reduced = e.target.checked;
    store.update((st) => { st.settings.reducedMotion = reduced; });
    ctx.applyVisualPrefs();
  });

  document.getElementById('btn-pwa-install')?.addEventListener('click', async () => {
    if (!ctx.deferredInstallPrompt) return;
    ctx.deferredInstallPrompt.prompt();
    await ctx.deferredInstallPrompt.userChoice;
    ctx.deferredInstallPrompt = null;
    closeModal();
  });

  document.getElementById('btn-export-save')?.addEventListener('click', () => {
    const blob = new Blob([store.exportBackupJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas-quiz-backup-${getLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('input-import-save')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      store.importBackupJson(text);
      ctx.applyVisualPrefs();
      ctx.changeLanguage(store.getState().settings.language);
      closeModal();
      showToast(t('settings.importOk'), 'success');
    } catch (_) {
      showToast(t('settings.importErr'), 'error');
    }
  });

  document.getElementById('btn-reset-profile')?.addEventListener('click', () => {
    if (window.confirm(t('settings.resetConfirm'))) {
      store.resetProfile(true);
      ctx.applyVisualPrefs();
      closeModal();
      showToast(t('settings.resetDone'), 'info');
      ctx.navigate('home');
    }
  });
}
