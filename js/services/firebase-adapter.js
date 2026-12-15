/**
 * ATLAS QUIZ — Future Backend Integration Layer (Firebase & Online Duel)
 *
 * IMPORTANT ARCHITECTURAL POLICY (Per Specification Sections 7.5.B, 12, 13 & 25.8):
 * - Firebase is intentionally NOT activated in v1.0.0.
 * - Zero fake multiplayer bots or simulated online connections are permitted.
 * - Online Duel remains cleanly disabled in the UI until an authorized backend is configured.
 */

export const FIREBASE_CONFIG_STATUS = Object.freeze({
  enabled: false,
  onlineDuelEnabled: false,
  globalLeaderboardEnabled: false,
  cloudProfileSyncEnabled: false,
  reason: 'Disabled in standalone v1.0 — ready for future HICHAM JEUX backend activation.'
});

/**
 * Prepares a sanitized, schema-versioned payload ready for future Firestore profile sync.
 * Does NOT transmit anything over the network while FIREBASE_CONFIG_STATUS.enabled === false.
 */
export function buildCloudProfileSyncPayload(state) {
  return {
    schemaVersion: 1,
    preparedAt: new Date().toISOString(),
    playerId: state.profile.id,
    displayName: state.profile.name,
    avatar: state.profile.avatar,
    frame: state.profile.frame,
    xp: state.xp,
    coins: state.coins,
    unlockedBadges: [...state.unlockedBadges],
    statsSummary: {
      gamesPlayed: state.stats.gamesPlayed,
      questionsAnswered: state.stats.questionsAnswered,
      totalCorrect: state.stats.totalCorrect,
      bestScore: state.stats.bestScore,
      bestStreak: state.stats.bestStreak
    },
    explorerSummary: {
      discoveredCountries: [...(state.explorer?.discoveredCountries || [])],
      masteredCountries: [...(state.explorer?.masteredCountries || [])]
    }
  };
}

/**
 * Online Duel Service Contract (inactive until backend endpoint is supplied).
 */
export class OnlineDuelService {
  isAvailable() {
    return FIREBASE_CONFIG_STATUS.onlineDuelEnabled;
  }

  async createOrJoinRoom() {
    throw new Error('ONLINE_DUEL_BACKEND_NOT_CONFIGURED');
  }
}

export const onlineDuelService = new OnlineDuelService();
