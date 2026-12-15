/**
 * ATLAS QUIZ — i18n Manager (FR / EN / AR with RTL, localized digits & dates)
 */
import { SUPPORTED_LANGUAGES } from '../data/game-rules.js';
import { FR } from './fr.js';
import { EN } from './en.js';
import { AR } from './ar.js';

const DICTS = { fr: FR, en: EN, ar: AR };
const LOCALES = { fr: 'fr-FR', en: 'en-US', ar: 'ar-MA-u-nu-arab' };

class I18n {
  constructor() {
    this.lang = 'fr';
  }

  setLang(lang) {
    this.lang = SUPPORTED_LANGUAGES.includes(lang) ? lang : 'fr';
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.lang;
      document.documentElement.dir = this.lang === 'ar' ? 'rtl' : 'ltr';
    }
  }

  getLang() {
    return this.lang;
  }

  isRtl() {
    return this.lang === 'ar';
  }

  t(key, params = {}) {
    let str = DICTS[this.lang]?.[key];
    if (str === undefined) str = DICTS.fr[key];
    if (str === undefined) return key;
    return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? params[k] : `{${k}}`));
  }

  has(key) {
    return DICTS[this.lang]?.[key] !== undefined;
  }

  formatNumber(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return String(n);
    try {
      return new Intl.NumberFormat(LOCALES[this.lang]).format(v);
    } catch (_) {
      return String(v);
    }
  }

  formatDate(iso) {
    try {
      const d = typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso);
      return new Intl.DateTimeFormat(LOCALES[this.lang], { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
    } catch (_) {
      return String(iso);
    }
  }

  formatSeconds(ms) {
    return `${this.formatNumber((ms / 1000).toFixed(1).replace(/\.0$/, ''))} ${this.t('unit.s')}`;
  }
}

export const i18n = new I18n();
export const DICTIONARIES = DICTS;
