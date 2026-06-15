import { create } from 'zustand';
import { MetaSaveData, TalentNodeConfig } from '../game/types';
import { loadMetaSave, saveMetaSave, addLeaderboardEntry, createDefaultSave } from '../utils/storage';
import { TALENT_TREE, getTalentCost, canUnlockTalent, calculateTalentStats } from '../game/config/talents';
import { getAllCharacters } from '../game/config/characters';

interface MetaState {
  saveData: MetaSaveData;
  currentScreen: 'menu' | 'character_select' | 'talent' | 'leaderboard' | 'game';
  selectedCharacter: string;

  loadSave: () => void;
  saveSave: () => void;
  setScreen: (screen: MetaState['currentScreen']) => void;
  setSelectedCharacter: (id: string) => void;
  
  addGold: (amount: number) => void;
  spendGold: (amount: number) => boolean;
  
  unlockTalent: (talentId: string) => boolean;
  getTalentLevel: (talentId: string) => number;
  canUnlockTalentNode: (node: TalentNodeConfig) => boolean;
  getTalentStats: () => Record<string, number>;
  
  addScore: (score: number, time: number, kills: number, level: number, character: string) => void;
  
  checkCharacterUnlocks: (kills: number, time: number, level: number) => string[];
  isCharacterUnlocked: (characterId: string) => boolean;
}

export const useMetaStore = create<MetaState>((set, get) => ({
  saveData: createDefaultSave(),
  currentScreen: 'menu',
  selectedCharacter: 'survivor',

  loadSave: () => {
    const data = loadMetaSave();
    set({ saveData: data });
  },

  saveSave: () => {
    const { saveData } = get();
    saveMetaSave(saveData);
  },

  setScreen: (screen) => set({ currentScreen: screen }),
  
  setSelectedCharacter: (id) => set({ selectedCharacter: id }),

  addGold: (amount) => {
    set((state) => ({
      saveData: { ...state.saveData, gold: state.saveData.gold + amount }
    }));
    get().saveSave();
  },

  spendGold: (amount) => {
    const { saveData } = get();
    if (saveData.gold < amount) return false;
    set((state) => ({
      saveData: { ...state.saveData, gold: state.saveData.gold - amount }
    }));
    get().saveSave();
    return true;
  },

  unlockTalent: (talentId) => {
    const { saveData, spendGold, saveSave } = get();
    const node = TALENT_TREE.find(t => t.id === talentId);
    if (!node) return false;

    const currentLevel = saveData.talentNodes[talentId] || 0;
    if (currentLevel >= node.maxLevel) return false;

    const cost = getTalentCost(node, currentLevel);
    if (!canUnlockTalent(node, saveData.talentNodes, saveData.gold)) return false;

    if (!spendGold(cost)) return false;

    set((state) => ({
      saveData: {
        ...state.saveData,
        talentNodes: {
          ...state.saveData.talentNodes,
          [talentId]: currentLevel + 1
        }
      }
    }));
    saveSave();
    return true;
  },

  getTalentLevel: (talentId) => {
    const { saveData } = get();
    return saveData.talentNodes[talentId] || 0;
  },

  canUnlockTalentNode: (node) => {
    const { saveData } = get();
    return canUnlockTalent(node, saveData.talentNodes, saveData.gold);
  },

  getTalentStats: () => {
    const { saveData } = get();
    return calculateTalentStats(saveData.talentNodes);
  },

  addScore: (score, time, kills, level, character) => {
    const { saveData } = get();
    const newSave = addLeaderboardEntry(saveData, score, time, kills, level, character);
    set({ saveData: newSave });
    get().saveSave();
  },

  checkCharacterUnlocks: (kills, time, level) => {
    const { saveData } = get();
    const newUnlocks: string[] = [];
    const characters = getAllCharacters();

    for (const char of characters) {
      if (char.unlocked || saveData.unlockedCharacters.includes(char.id)) continue;

      let unlocked = false;
      if (char.id === 'mage' && saveData.totalKills + kills >= 500) unlocked = true;
      if (char.id === 'warrior' && time >= 600) unlocked = true;
      if (char.id === 'rogue' && level >= 30) unlocked = true;

      if (unlocked) {
        newUnlocks.push(char.id);
      }
    }

    if (newUnlocks.length > 0) {
      set((state) => ({
        saveData: {
          ...state.saveData,
          unlockedCharacters: [...state.saveData.unlockedCharacters, ...newUnlocks]
        }
      }));
      get().saveSave();
    }

    return newUnlocks;
  },

  isCharacterUnlocked: (characterId) => {
    const { saveData } = get();
    const char = getAllCharacters().find(c => c.id === characterId);
    return char?.unlocked || saveData.unlockedCharacters.includes(characterId);
  }
}));
