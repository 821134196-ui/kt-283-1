import { MetaSaveData, LeaderboardEntry } from '../game/types';

const STORAGE_KEY = 'night_survivors_save';

export const loadMetaSave = (): MetaSaveData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load save:', e);
  }
  return createDefaultSave();
};

export const saveMetaSave = (data: MetaSaveData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save:', e);
  }
};

export const createDefaultSave = (): MetaSaveData => ({
  gold: 0,
  unlockedCharacters: ['survivor'],
  unlockedWeapons: ['knife', 'wand', 'whip'],
  talentNodes: {},
  leaderboard: [],
  highScore: 0,
  totalKills: 0,
  totalPlayTime: 0
});

export const addLeaderboardEntry = (
  save: MetaSaveData,
  score: number,
  time: number,
  kills: number,
  level: number,
  character: string
): MetaSaveData => {
  const entry: LeaderboardEntry = {
    rank: 0,
    score,
    time,
    kills,
    level,
    character,
    date: new Date().toLocaleDateString()
  };

  const newLeaderboard = [...save.leaderboard, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((e, i) => ({ ...e, rank: i + 1 }));

  return {
    ...save,
    leaderboard: newLeaderboard,
    highScore: Math.max(save.highScore, score),
    totalKills: save.totalKills + kills,
    totalPlayTime: save.totalPlayTime + time
  };
};

export const resetSave = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
