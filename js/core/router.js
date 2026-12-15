/**
 * ATLAS QUIZ — Lightweight View Router
 * Handles clean view transitions, scroll restoration, and active-match auto-save safety on navigation.
 */

const VALID_ROUTES = new Set([
  'home',
  'modes',
  'categories',
  'category',
  'play',
  'results',
  'explorer',
  'leaderboard',
  'stats',
  'shop',
  'profile'
]);

class Router {
  constructor() {
    this.currentRoute = 'home';
    this.routeParams = {};
    this.onRouteChange = null;
    this.beforeLeaveGuard = null;
  }

  init(onRouteChange) {
    this.onRouteChange = onRouteChange;
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', (e) => {
        const state = e.state || { route: 'home', params: {} };
        this._applyRoute(state.route || 'home', state.params || {}, false);
      });
    }
  }

  setBeforeLeaveGuard(fn) {
    this.beforeLeaveGuard = fn;
  }

  navigate(route, params = {}, pushHistory = true) {
    const target = VALID_ROUTES.has(route) ? route : 'home';
    this._applyRoute(target, params, pushHistory);
  }

  _applyRoute(target, params, pushHistory) {
    if (this.beforeLeaveGuard && this.currentRoute === 'play' && target !== 'play') {
      this.beforeLeaveGuard(target, params);
    }
    this.currentRoute = target;
    this.routeParams = params || {};

    if (pushHistory && typeof window !== 'undefined' && window.history) {
      try {
        window.history.pushState({ route: target, params: this.routeParams }, '', `#${target}`);
      } catch (_) {
        // Ignore history push errors in sandboxed contexts
      }
    }

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange(this.currentRoute, this.routeParams);
    }
  }
}

export const router = new Router();
