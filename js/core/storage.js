/**
 * ATLAS QUIZ — LocalStorage Persistence & Date Utilities
 * Safe JSON serialization, memory fallback when storage is restricted, and local calendar date calculation.
 */

import { STORAGE_PREFIX } from '../data/game-rules.js';
import { logAppError } from './error-handler.js';

const memoryFallback = new Map();

function getStorageAdapter() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const testKey = `${STORAGE_PREFIX}__probe__`;
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    }
  } catch (_) {
    // Fallback to in-memory map if private browsing blocks storage
  }
  return null;
}

const nativeStorage = getStorageAdapter();

export function saveItem(key, value) {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    const serialized = JSON.stringify(value);
    if (nativeStorage) {
      nativeStorage.setItem(fullKey, serialized);
    } else {
      memoryFallback.set(fullKey, serialized);
    }
    return true;
  } catch (err) {
    logAppError(`storage.saveItem(${key})`, err);
    return false;
  }
}

export function loadItem(key, defaultValue = null) {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    const raw = nativeStorage ? nativeStorage.getItem(fullKey) : memoryFallback.get(fullKey);
    if (raw === null || raw === undefined) return defaultValue;
    return JSON.parse(raw);
  } catch (err) {
    logAppError(`storage.loadItem(${key})`, err);
    return defaultValue;
  }
}

export function removeItem(key) {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    if (nativeStorage) {
      nativeStorage.removeItem(fullKey);
    } else {
      memoryFallback.delete(fullKey);
    }
    return true;
  } catch (err) {
    logAppError(`storage.removeItem(${key})`, err);
    return false;
  }
}

/**
 * Returns local calendar date in YYYY-MM-DD format without UTC timezone drift.
 */
export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns ISO week identifier YYYY-Www for weekly records & analytics.
 */
export function getWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}
