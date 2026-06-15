import { WaveConfig, WaveEvent } from '../types';

export const WAVE_CONFIG: WaveConfig = {
  baseSpawnRate: 1.0,
  spawnRateIncrease: 0.05,
  maxEnemies: 200,
  events: [
    { time: 0, type: 'announcement', message: '游戏开始！' },
    { time: 30, type: 'spawn', enemyType: 'chaser_basic', count: 20 },
    { time: 60, type: 'announcement', message: '第一波：蝙蝠来袭' },
    { time: 60, type: 'spawn', enemyType: 'chaser_basic', count: 30 },
    { time: 90, type: 'spawn', enemyType: 'chaser_fast', count: 15 },
    { time: 120, type: 'announcement', message: '第二波：幽灵出没' },
    { time: 120, type: 'spawn', enemyType: 'chaser_fast', count: 25 },
    { time: 120, type: 'spawn', enemyType: 'chaser_basic', count: 20 },
    { time: 180, type: 'elite_wave', duration: 30 },
    { time: 180, type: 'announcement', message: '精英来袭！' },
    { time: 240, type: 'announcement', message: '第三波：僵尸军团' },
    { time: 240, type: 'spawn', enemyType: 'chaser_tank', count: 20 },
    { time: 240, type: 'spawn', enemyType: 'ranged_basic', count: 10 },
    { time: 300, type: 'boss', enemyType: 'boss_demon_lord', count: 1 },
    { time: 300, type: 'announcement', message: '⚠️ BOSS：恶魔领主降临！' },
    { time: 360, type: 'announcement', message: '第四波：骷髅法师' },
    { time: 360, type: 'spawn', enemyType: 'ranged_basic', count: 20 },
    { time: 360, type: 'spawn', enemyType: 'ranged_archer', count: 15 },
    { time: 420, type: 'spawn', enemyType: 'bomber_basic', count: 15 },
    { time: 480, type: 'announcement', message: '第五波：爆炸史莱姆' },
    { time: 480, type: 'spawn', enemyType: 'bomber_basic', count: 25 },
    { time: 480, type: 'spawn', enemyType: 'chaser_fast', count: 20 },
    { time: 540, type: 'elite_wave', duration: 45 },
    { time: 540, type: 'announcement', message: '精英潮！小心！' },
    { time: 600, type: 'announcement', message: '第六波：死灵法师' },
    { time: 600, type: 'spawn', enemyType: 'summoner_basic', count: 8 },
    { time: 600, type: 'spawn', enemyType: 'ranged_archer', count: 15 },
    { time: 720, type: 'boss', enemyType: 'boss_dragon', count: 1 },
    { time: 720, type: 'announcement', message: '⚠️ BOSS：远古巨龙降临！' },
    { time: 840, type: 'announcement', message: '最终波：无尽敌潮' },
    { time: 840, type: 'elite_wave', duration: 120 },
    { time: 900, type: 'announcement', message: '15分钟达成！你是真正的幸存者！' },
    { time: 1200, type: 'announcement', message: '20分钟！传奇战士！' },
    { time: 1500, type: 'announcement', message: '25分钟！暗夜主宰！' },
    { time: 1800, type: 'announcement', message: '30分钟！无人能敌！' }
  ]
};

export const getDifficultyMultiplier = (time: number): number => {
  return 1 + time / 120;
};

export const getSpawnInterval = (time: number, baseRate: number, rateIncrease: number): number => {
  const difficulty = getDifficultyMultiplier(time);
  return Math.max(0.2, baseRate / (1 + rateIncrease * time / 60));
};

export const getCurrentTier = (time: number): number => {
  if (time < 60) return 1;
  if (time < 120) return 2;
  if (time < 240) return 3;
  if (time < 360) return 4;
  if (time < 480) return 5;
  return 6;
};

export const getEventsForTime = (events: WaveEvent[], currentTime: number, lastTime: number): WaveEvent[] => {
  return events.filter(e => e.time > lastTime && e.time <= currentTime);
};
