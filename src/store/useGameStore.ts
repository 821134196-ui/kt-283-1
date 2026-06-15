import { create } from 'zustand';
import { GameStats, UpgradeOption } from '../game/types';

interface GameState {
  gameTime: number;
  isPaused: boolean;
  isGameOver: boolean;
  isLevelUp: boolean;
  
  playerHp: number;
  playerMaxHp: number;
  playerLevel: number;
  playerExp: number;
  playerExpToNext: number;
  playerGold: number;
  playerDashCooldown: number;
  playerDashCooldownMax: number;
  
  gameStats: GameStats;
  upgradeOptions: UpgradeOption[];
  
  setGameTime: (time: number) => void;
  setPaused: (paused: boolean) => void;
  setGameOver: (over: boolean) => void;
  setLevelUp: (levelUp: boolean) => void;
  
  setPlayerHp: (hp: number, maxHp: number) => void;
  setPlayerLevel: (level: number, exp: number, expToNext: number) => void;
  setPlayerGold: (gold: number) => void;
  setPlayerDash: (cooldown: number, cooldownMax: number) => void;
  
  setGameStats: (stats: GameStats) => void;
  setUpgradeOptions: (options: UpgradeOption[]) => void;
  
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  gameTime: 0,
  isPaused: false,
  isGameOver: false,
  isLevelUp: false,
  
  playerHp: 100,
  playerMaxHp: 100,
  playerLevel: 1,
  playerExp: 0,
  playerExpToNext: 5,
  playerGold: 0,
  playerDashCooldown: 0,
  playerDashCooldownMax: 3,
  
  gameStats: {
    kills: 0,
    damageDealt: 0,
    damageTaken: 0,
    goldCollected: 0,
    expCollected: 0,
    chestsOpened: 0
  },
  upgradeOptions: [],
  
  setGameTime: (time) => set({ gameTime: time }),
  setPaused: (paused) => set({ isPaused: paused }),
  setGameOver: (over) => set({ isGameOver: over }),
  setLevelUp: (levelUp) => set({ isLevelUp: levelUp }),
  
  setPlayerHp: (hp, maxHp) => set({ playerHp: hp, playerMaxHp: maxHp }),
  setPlayerLevel: (level, exp, expToNext) => set({ playerLevel: level, playerExp: exp, playerExpToNext: expToNext }),
  setPlayerGold: (gold) => set({ playerGold: gold }),
  setPlayerDash: (cooldown, cooldownMax) => set({ playerDashCooldown: cooldown, playerDashCooldownMax: cooldownMax }),
  
  setGameStats: (stats) => set({ gameStats: { ...stats } }),
  setUpgradeOptions: (options) => set({ upgradeOptions: options }),
  
  resetGame: () => set({
    gameTime: 0,
    isPaused: false,
    isGameOver: false,
    isLevelUp: false,
    playerHp: 100,
    playerMaxHp: 100,
    playerLevel: 1,
    playerExp: 0,
    playerExpToNext: 5,
    playerGold: 0,
    playerDashCooldown: 0,
    playerDashCooldownMax: 3,
    gameStats: {
      kills: 0,
      damageDealt: 0,
      damageTaken: 0,
      goldCollected: 0,
      expCollected: 0,
      chestsOpened: 0
    },
    upgradeOptions: []
  })
}));
