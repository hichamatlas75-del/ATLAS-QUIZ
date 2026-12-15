/**
 * ATLAS QUIZ — Atlas Explorer Interactive Map Controller
 * Provides real interactive SVG world map with Zoom, Pan, Continent Selection,
 * Country Selection, Continent Mastery Bars, and the Special Morocco Trail Map!
 */

import {
  CONTINENTS,
  WORLD_COUNTRIES,
  MOROCCO_OUTLINE_COORDS,
  MOROCCO_TRAIL_STAGES,
  projectWorldLatLon,
  polygonFromLatLonList,
  projectMoroccoLatLon
} from './world-map-data.js';
import { renderFlagSvg } from '../data/flags-svg.js';
import { icon } from '../ui/icons.js';

export class AtlasExplorerController {
  constructor(store, i18n, onLaunchExplorerQuiz) {
    this.store = store;
    this.i18n = i18n;
    this.onLaunchExplorerQuiz = onLaunchExplorerQuiz;

    this.mode = 'world'; // 'world' | 'morocco'
    this.selectedContinent = 'all';
    this.activeCountryCode = null;

    // Interactive SVG camera transform
    this.scale = 1;
    this.panX = 0;
    this.panY = 0;
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0, panX: 0, panY: 0 };
  }

  getExplorerProgress() {
    const state = this.store.getState();
    const discovered = new Set(state.explorer?.discoveredCountries || []);
    const mastered = new Set(state.explorer?.masteredCountries || []);

    const byContinent = {};
    for (const cont of CONTINENTS) {
      const countries = WORLD_COUNTRIES.filter((c) => c.continent === cont.id);
      const discCount = countries.filter((c) => discovered.has(c.code)).length;
      const mastCount = countries.filter((c) => mastered.has(c.code)).length;
      byContinent[cont.id] = {
        total: countries.length,
        discovered: discCount,
        mastered: mastCount,
        percent: countries.length ? Math.round((mastCount / countries.length) * 100) : 0
      };
    }

    const moroccoStages = state.explorer?.moroccoTrailStages || {};
    const moroccoCompleted = MOROCCO_TRAIL_STAGES.filter((s) => moroccoStages[s.id]?.completed).length;

    return {
      totalCountries: WORLD_COUNTRIES.length,
      discoveredTotal: WORLD_COUNTRIES.filter((c) => discovered.has(c.code)).length,
      masteredTotal: WORLD_COUNTRIES.filter((c) => mastered.has(c.code)).length,
      byContinent,
      moroccoCompleted,
      moroccoTotal: MOROCCO_TRAIL_STAGES.length
    };
  }

  markCountryDiscovered(code) {
    this.store.update((s) => {
      if (!s.explorer.discoveredCountries.includes(code)) {
        s.explorer.discoveredCountries.push(code);
      }
    });
  }

  focusContinent(continentId) {
    this.selectedContinent = continentId;
    if (continentId === 'all') {
      this.scale = 1;
      this.panX = 0;
      this.panY = 0;
      return;
    }
    const cont = CONTINENTS.find((c) => c.id === continentId);
    if (cont && cont.viewBoxFocus) {
      this.scale = cont.viewBoxFocus.scale;
      this.panX = 500 - cont.viewBoxFocus.x * this.scale;
      this.panY = 260 - cont.viewBoxFocus.y * this.scale;
      this._clampCamera();
    }
  }

  zoomBy(factor) {
    const nextScale = Math.max(1, Math.min(4, this.scale * factor));
    const ratio = nextScale / this.scale;
    this.panX = 500 - (500 - this.panX) * ratio;
    this.panY = 260 - (260 - this.panY) * ratio;
    this.scale = nextScale;
    this._clampCamera();
    this._applySvgTransform();
  }

  resetZoom() {
    this.scale = 1;
    this.panX = 0;
    this.panY = 0;
    this._applySvgTransform();
  }

  _clampCamera() {
    const maxPanX = 0;
    const minPanX = 1000 - 1000 * this.scale;
    const maxPanY = 0;
    const minPanY = 520 - 520 * this.scale;
    this.panX = Math.min(maxPanX, Math.max(minPanX, this.panX));
    this.panY = Math.min(maxPanY, Math.max(minPanY, this.panY));
  }

  _applySvgTransform() {
    const group = document.getElementById('explorer-camera-group');
    if (group) {
      group.setAttribute('transform', `translate(${this.panX.toFixed(1)}, ${this.panY.toFixed(1)}) scale(${this.scale.toFixed(3)})`);
    }
  }

  renderView(container, openCountryModalFn) {
    const t = (k, p) => this.i18n.t(k, p);
    const lang = this.i18n.getLang();
    const state = this.store.getState();
    const progress = this.getExplorerProgress();
    const discovered = new Set(state.explorer?.discoveredCountries || []);
    const mastered = new Set(state.explorer?.masteredCountries || []);

    if (this.mode === 'morocco') {
      container.innerHTML = this._renderMoroccoTrailHtml(lang, t, progress, state);
      this._bindMoroccoEvents(container);
      return;
    }

    const visibleCountries =
      this.selectedContinent === 'all'
        ? WORLD_COUNTRIES
        : WORLD_COUNTRIES.filter((c) => c.continent === this.selectedContinent);

    const contStats =
      this.selectedContinent !== 'all' ? progress.byContinent[this.selectedContinent] : null;

    container.innerHTML = `
      <div class="explorer-layout view-enter">
        <div class="explorer-toolbar">
          <div>
            <h1 class="section-title" style="font-size:1.35rem;">${t('explorer.title')}</h1>
            <p style="font-size:0.83rem;color:var(--text-secondary);">
              ${t('explorer.subtitle', {
                discovered: this.i18n.formatNumber(progress.discoveredTotal),
                mastered: this.i18n.formatNumber(progress.masteredTotal),
                total: this.i18n.formatNumber(progress.totalCountries)
              })}
            </p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-open-morocco-trail">
            ${icon('zellige')}
            <span>${t('explorer.moroccoTrailBtn')} (${this.i18n.formatNumber(progress.moroccoCompleted)}/${this.i18n.formatNumber(progress.moroccoTotal)})</span>
          </button>
        </div>

        <!-- 7 Continents Interactive Filter -->
        <div class="continent-pills" role="tablist" aria-label="${t('explorer.continentsAria')}">
          <button type="button" class="pill-btn ${this.selectedContinent === 'all' ? 'is-active' : ''}" data-continent="all">
            ${t('explorer.allWorld')} (${this.i18n.formatNumber(progress.totalCountries)})
          </button>
          ${CONTINENTS.map((c) => {
            const st = progress.byContinent[c.id];
            return `<button type="button" class="pill-btn ${this.selectedContinent === c.id ? 'is-active' : ''}" data-continent="${c.id}">
              ${c.name[lang] || c.name.fr} (${this.i18n.formatNumber(st.mastered)}/${this.i18n.formatNumber(st.total)})
            </button>`;
          }).join('')}
        </div>

        ${contStats ? `
          <div class="banner-card surface-progress" style="padding:0.85rem 1.1rem;">
            <div class="banner-body">
              <div class="level-row" style="margin-bottom:0.35rem;">
                <strong>${CONTINENTS.find((c) => c.id === this.selectedContinent)?.name[lang]}</strong>
                <span style="font-size:0.78rem;color:var(--text-secondary);">
                  ${t('explorer.discoveredLabel')}: ${this.i18n.formatNumber(contStats.discovered)}/${this.i18n.formatNumber(contStats.total)} •
                  ${t('explorer.masteredLabel')}: ${this.i18n.formatNumber(contStats.mastered)}/${this.i18n.formatNumber(contStats.total)}
                </span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${contStats.percent}%"></div></div>
            </div>
          </div>
        ` : ''}

        <!-- Interactive Zoomable & Pannable Vector World Map -->
        <div class="map-stage-card" id="world-map-stage">
          <svg id="world-map-svg" class="world-map-svg" viewBox="0 0 1000 520" role="application" aria-label="${t('explorer.mapAria')}">
            <defs>
              <radialGradient id="oceanGlow" cx="50%" cy="45%" r="65%">
                <stop offset="0%" stop-color="#0f254d"/>
                <stop offset="100%" stop-color="#071226"/>
              </radialGradient>
            </defs>
            <rect width="1000" height="520" fill="url(#oceanGlow)"/>
            <g id="explorer-camera-group" transform="translate(${this.panX.toFixed(1)}, ${this.panY.toFixed(1)}) scale(${this.scale.toFixed(3)})">
              <!-- Subtle Latitude Parallels (Equator & Tropics) -->
              <line x1="0" y1="251" x2="1000" y2="251" stroke="rgba(212,175,55,0.14)" stroke-dasharray="4 6" stroke-width="0.9"/>
              <line x1="0" y1="181" x2="1000" y2="181" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 6" stroke-width="0.7"/>
              <line x1="0" y1="321" x2="1000" y2="321" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 6" stroke-width="0.7"/>

              <!-- 7 Clickable Vector Continents -->
              ${CONTINENTS.map((cont) => {
                const isSel = this.selectedContinent === cont.id;
                const d = cont.polygons.map((poly) => polygonFromLatLonList(poly)).join(' ');
                return `<path class="map-continent-shape ${isSel ? 'is-selected' : ''}" data-continent-shape="${cont.id}" d="${d}">
                  <title>${cont.name[lang] || cont.name.fr}</title>
                </path>`;
              }).join('')}

              <!-- Interactive Country Pins -->
              ${WORLD_COUNTRIES.map((country) => {
                const [cx, cy] = projectWorldLatLon(country.lat, country.lon);
                const isMast = mastered.has(country.code);
                const isDisc = discovered.has(country.code);
                const isDim = this.selectedContinent !== 'all' && country.continent !== this.selectedContinent;
                const stateCls = isMast ? 'is-mastered' : isDisc ? 'is-discovered' : '';
                return `<g class="map-country-node ${stateCls}" data-country-pin="${country.code}" transform="translate(${cx}, ${cy})" style="opacity:${isDim ? '0.32' : '1'}">
                  <circle r="10" fill="transparent"/>
                  <circle class="map-country-dot" r="${country.code === 'MA' ? '5.4' : '4.3'}"/>
                  <title>${country.name[lang] || country.name.fr}</title>
                </g>`;
              }).join('')}
            </g>
          </svg>

          <div class="map-zoom-controls">
            <button type="button" class="map-zoom-btn" id="btn-map-zoom-in" aria-label="Zoom +">+</button>
            <button type="button" class="map-zoom-btn" id="btn-map-zoom-out" aria-label="Zoom −">−</button>
            <button type="button" class="map-zoom-btn" id="btn-map-zoom-reset" aria-label="Reset" style="font-size:0.75rem;">⟲</button>
          </div>

          <div class="map-legend">
            <span><i class="legend-dot" style="background:#d4af37"></i>${t('explorer.legendUndiscovered')}</span>
            <span><i class="legend-dot" style="background:#38bdf8"></i>${t('explorer.discoveredLabel')}</span>
            <span><i class="legend-dot" style="background:#22c55e"></i>${t('explorer.masteredLabel')}</span>
          </div>
        </div>

        <!-- Country Cards List for Selected Continent -->
        <div class="section-header" style="margin-top:0.25rem;margin-bottom:0;">
          <h2 class="section-title">${t('explorer.countriesAvailable')} (${this.i18n.formatNumber(visibleCountries.length)})</h2>
        </div>
        <div class="country-grid">
          ${visibleCountries.map((country) => {
            const isMast = mastered.has(country.code);
            const isDisc = discovered.has(country.code);
            const bestAcc = state.explorer?.countryBestAccuracy?.[country.code];
            return `
              <button type="button" class="country-card" data-country-card="${country.code}">
                ${renderFlagSvg(country.code)}
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:800;font-size:0.9rem;display:flex;align-items:center;justify-content:space-between;gap:0.35rem;">
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${country.name[lang] || country.name.fr}</span>
                    ${isMast ? `<span class="status-tag" style="background:rgba(34,168,109,0.18);color:var(--state-success);">✓</span>` : ''}
                  </div>
                  <div style="font-size:0.75rem;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    ${country.capital[lang] || country.capital.fr}
                  </div>
                  <div style="font-size:0.68rem;color:var(--text-muted);margin-top:0.15rem;">
                    ${isMast
                      ? `${t('explorer.masteredLabel')} (${this.i18n.formatNumber(bestAcc || 100)}%)`
                      : isDisc
                        ? t('explorer.discoveredLabel')
                        : t('explorer.tapToExplore')}
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    this._bindWorldMapEvents(container, openCountryModalFn);
  }

  _renderMoroccoTrailHtml(lang, t, progress, state) {
    const pathD = MOROCCO_OUTLINE_COORDS.map(([lat, lon], idx) => {
      const [x, y] = projectMoroccoLatLon(lat, lon);
      return `${idx === 0 ? 'M' : 'L'}${x} ${y}`;
    }).join(' ') + ' Z';

    const stagesState = state.explorer?.moroccoTrailStages || {};
    const trailLinePts = MOROCCO_TRAIL_STAGES.map((st) => projectMoroccoLatLon(st.lat, st.lon).join(',')).join(' ');

    return `
      <div class="explorer-layout view-enter">
        <div class="explorer-toolbar">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-back-world-map">
            ${icon('arrow_left')}
            <span>${t('explorer.backToWorld')}</span>
          </button>
          <span class="status-tag">${t('explorer.moroccoProgress', {
            done: this.i18n.formatNumber(progress.moroccoCompleted),
            total: this.i18n.formatNumber(progress.moroccoTotal)
          })}</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:var(--space-4);align-items:start;">
          <!-- Interactive Complete Vector Map of Morocco -->
          <div class="map-stage-card" style="padding:var(--space-3);">
            <div style="text-align:center;font-weight:800;color:#ebd074;font-size:0.95rem;margin-bottom:0.35rem;">
              ${t('explorer.moroccoTrailTitle')}
            </div>
            <svg viewBox="0 0 440 460" style="width:100%;max-height:420px;margin-inline:auto;">
              <path d="${pathD}" fill="#173873" stroke="#ebd074" stroke-width="2" stroke-linejoin="round"/>
              <polyline points="${trailLinePts}" fill="none" stroke="rgba(235,208,116,0.45)" stroke-width="2" stroke-dasharray="5 5"/>
              ${MOROCCO_TRAIL_STAGES.map((st, index) => {
                const [cx, cy] = projectMoroccoLatLon(st.lat, st.lon);
                const done = stagesState[st.id]?.completed;
                const fill = done ? '#22c55e' : '#ebd074';
                return `<g class="map-country-node" data-morocco-stage="${st.id}" transform="translate(${cx}, ${cy})">
                  <circle r="13" fill="rgba(7,15,32,0.55)" stroke="${fill}" stroke-width="2"/>
                  <text y="4" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800">${index + 1}</text>
                  <title>${st.title[lang] || st.title.fr}</title>
                </g>`;
              }).join('')}
            </svg>
          </div>

          <!-- 8 Moroccan Stages Cards -->
          <div style="display:grid;gap:0.65rem;">
            ${MOROCCO_TRAIL_STAGES.map((st) => {
              const record = stagesState[st.id];
              return `
                <div class="banner-card" style="align-items:flex-start;">
                  <div class="banner-body">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                      <strong style="font-size:0.92rem;">${st.title[lang] || st.title.fr}</strong>
                      ${record?.completed
                        ? `<span class="status-tag" style="background:rgba(34,168,109,0.16);color:var(--state-success);">${this.i18n.formatNumber(record.bestAccuracy)}%</span>`
                        : `<span class="status-tag status-tag--muted">${t('explorer.toDiscover')}</span>`}
                    </div>
                    <p style="font-size:0.78rem;color:var(--text-secondary);margin-block:0.25rem 0.55rem;">
                      ${st.subtitle[lang] || st.subtitle.fr}
                    </p>
                    <button type="button" class="btn btn-primary btn-sm" data-launch-morocco-stage="${st.id}">
                      ${icon('play')}
                      <span>${t('explorer.launchStageQuiz')}</span>
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  _bindMoroccoEvents(container) {
    container.querySelector('#btn-back-world-map')?.addEventListener('click', () => {
      this.mode = 'world';
      this.renderView(container, this._lastModalFn);
    });

    const launchStage = (stageId) => {
      const stage = MOROCCO_TRAIL_STAGES.find((s) => s.id === stageId);
      if (!stage) return;
      const lang = this.i18n.getLang();
      this.onLaunchExplorerQuiz({
        mode: 'classic',
        category: 'morocco',
        questionCount: 8,
        moroccoStageId: stage.id,
        moroccoSubcategories: stage.subcategories,
        moroccoKeywords: stage.keywords,
        titleLabel: stage.title[lang] || stage.title.fr
      });
    };

    container.querySelectorAll('[data-launch-morocco-stage]').forEach((btn) => {
      btn.addEventListener('click', () => launchStage(btn.getAttribute('data-launch-morocco-stage')));
    });

    container.querySelectorAll('[data-morocco-stage]').forEach((node) => {
      node.addEventListener('click', () => launchStage(node.getAttribute('data-morocco-stage')));
    });
  }

  _bindWorldMapEvents(container, openCountryModalFn) {
    this._lastModalFn = openCountryModalFn;

    container.querySelector('#btn-open-morocco-trail')?.addEventListener('click', () => {
      this.mode = 'morocco';
      this.renderView(container, openCountryModalFn);
    });

    container.querySelectorAll('[data-continent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const contId = btn.getAttribute('data-continent');
        this.focusContinent(contId);
        this.renderView(container, openCountryModalFn);
      });
    });

    container.querySelectorAll('[data-continent-shape]').forEach((shape) => {
      shape.addEventListener('click', (e) => {
        if (this.didPanMove) return;
        e.stopPropagation();
        const contId = shape.getAttribute('data-continent-shape');
        this.focusContinent(contId);
        this.renderView(container, openCountryModalFn);
      });
    });

    const openCountry = (code) => {
      const country = WORLD_COUNTRIES.find((c) => c.code === code);
      if (!country) return;
      this.activeCountryCode = code;
      this.markCountryDiscovered(code);
      if (typeof openCountryModalFn === 'function') {
        openCountryModalFn(country);
      }
    };

    container.querySelectorAll('[data-country-pin]').forEach((pin) => {
      pin.addEventListener('click', (e) => {
        if (this.didPanMove) return;
        e.stopPropagation();
        openCountry(pin.getAttribute('data-country-pin'));
      });
    });

    container.querySelectorAll('[data-country-card]').forEach((card) => {
      card.addEventListener('click', () => openCountry(card.getAttribute('data-country-card')));
    });

    container.querySelector('#btn-map-zoom-in')?.addEventListener('click', () => this.zoomBy(1.35));
    container.querySelector('#btn-map-zoom-out')?.addEventListener('click', () => this.zoomBy(1 / 1.35));
    container.querySelector('#btn-map-zoom-reset')?.addEventListener('click', () => {
      this.selectedContinent = 'all';
      this.resetZoom();
      this.renderView(container, openCountryModalFn);
    });

    // Pointer Drag-to-Pan & Wheel Zoom on SVG Map
    const svg = container.querySelector('#world-map-svg');
    if (svg) {
      svg.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          this.zoomBy(e.deltaY < 0 ? 1.18 : 1 / 1.18);
        },
        { passive: false }
      );

      svg.addEventListener('pointerdown', (e) => {
        if (this.scale <= 1.02) return;
        this.isDragging = true;
        this.didPanMove = false;
        this.dragStart = { x: e.clientX, y: e.clientY, panX: this.panX, panY: this.panY };
      });

      svg.addEventListener('pointermove', (e) => {
        if (!this.isDragging) return;
        const rect = svg.getBoundingClientRect();
        const scaleSvgX = 1000 / Math.max(1, rect.width);
        const scaleSvgY = 520 / Math.max(1, rect.height);
        const dx = (e.clientX - this.dragStart.x) * scaleSvgX;
        const dy = (e.clientY - this.dragStart.y) * scaleSvgY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          this.didPanMove = true;
        }
        this.panX = this.dragStart.panX + dx;
        this.panY = this.dragStart.panY + dy;
        this._clampCamera();
        this._applySvgTransform();
      });

      const endDrag = () => {
        this.isDragging = false;
        setTimeout(() => {
          this.didPanMove = false;
        }, 40);
      };
      svg.addEventListener('pointerup', endDrag);
      svg.addEventListener('pointercancel', endDrag);
      svg.addEventListener('pointerleave', endDrag);
    }
  }
}
