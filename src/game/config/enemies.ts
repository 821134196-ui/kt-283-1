import { EnemyConfig } from '../types';

export const ENEMIES: Record<string, EnemyConfig> = {
  chaser_basic: {
    type: 'chaser',
    name: '蝙蝠',
    hp: 20,
    speed: 60,
    damage: 5,
    radius: 12,
    color: '#4a4a4a',
    expDrop: 1,
    goldDrop: 1
  },
  chaser_fast: {
    type: 'chaser',
    name: '幽灵',
    hp: 15,
    speed: 100,
    damage: 8,
    radius: 10,
    color: '#9370db',
    expDrop: 2,
    goldDrop: 2
  },
  chaser_tank: {
    type: 'chaser',
    name: '僵尸',
    hp: 60,
    speed: 35,
    damage: 12,
    radius: 18,
    color: '#2e8b57',
    expDrop: 3,
    goldDrop: 3
  },
  ranged_basic: {
    type: 'ranged',
    name: '骷髅法师',
    hp: 25,
    speed: 40,
    damage: 10,
    radius: 14,
    color: '#f5deb3',
    expDrop: 3,
    goldDrop: 3,
    attackRange: 250,
    attackCooldown: 2.0
  },
  ranged_archer: {
    type: 'ranged',
    name: '暗影弓手',
    hp: 20,
    speed: 50,
    damage: 8,
    radius: 12,
    color: '#2f4f4f',
    expDrop: 3,
    goldDrop: 4,
    attackRange: 350,
    attackCooldown: 1.5
  },
  bomber_basic: {
    type: 'bomber',
    name: '爆炸史莱姆',
    hp: 30,
    speed: 70,
    damage: 25,
    radius: 16,
    color: '#ff6347',
    expDrop: 4,
    goldDrop: 4,
    explosionRadius: 60
  },
  summoner_basic: {
    type: 'summoner',
    name: '死灵法师',
    hp: 40,
    speed: 30,
    damage: 5,
    radius: 16,
    color: '#4b0082',
    expDrop: 5,
    goldDrop: 5,
    summonInterval: 5.0,
    summonType: 'chaser'
  },
  elite_charger: {
    type: 'elite',
    name: '精英冲锋者',
    hp: 200,
    speed: 80,
    damage: 20,
    radius: 24,
    color: '#ff4500',
    expDrop: 20,
    goldDrop: 20,
    isElite: true
  },
  elite_titan: {
    type: 'elite',
    name: '精英泰坦',
    hp: 500,
    speed: 25,
    damage: 30,
    radius: 32,
    color: '#8b0000',
    expDrop: 40,
    goldDrop: 40,
    isElite: true
  },
  boss_demon_lord: {
    type: 'boss',
    name: '恶魔领主',
    hp: 2000,
    speed: 40,
    damage: 40,
    radius: 50,
    color: '#8b0000',
    expDrop: 200,
    goldDrop: 200,
    isBoss: true,
    attackRange: 300,
    attackCooldown: 3.0
  },
  boss_dragon: {
    type: 'boss',
    name: '远古巨龙',
    hp: 5000,
    speed: 30,
    damage: 50,
    radius: 70,
    color: '#228b22',
    expDrop: 500,
    goldDrop: 500,
    isBoss: true,
    attackRange: 400,
    attackCooldown: 2.5
  }
};

export const getEnemyConfig = (type: string, difficulty: number = 1): EnemyConfig => {
  const base = ENEMIES[type] || ENEMIES.chaser_basic;
  return {
    ...base,
    hp: Math.floor(base.hp * difficulty),
    damage: Math.floor(base.damage * difficulty),
    speed: base.speed * Math.min(1 + (difficulty - 1) * 0.2, 2),
    expDrop: Math.floor(base.expDrop * difficulty),
    goldDrop: Math.floor(base.goldDrop * difficulty)
  };
};

export const getEnemyTypesByTier = (tier: number): string[] => {
  if (tier <= 1) return ['chaser_basic'];
  if (tier <= 2) return ['chaser_basic', 'chaser_fast'];
  if (tier <= 3) return ['chaser_basic', 'chaser_fast', 'chaser_tank', 'ranged_basic'];
  if (tier <= 4) return ['chaser_basic', 'chaser_fast', 'chaser_tank', 'ranged_basic', 'bomber_basic'];
  if (tier <= 5) return ['chaser_fast', 'chaser_tank', 'ranged_basic', 'ranged_archer', 'bomber_basic', 'summoner_basic'];
  return ['chaser_fast', 'chaser_tank', 'ranged_basic', 'ranged_archer', 'bomber_basic', 'summoner_basic'];
};

export const getEliteTypes = (): string[] => {
  return ['elite_charger', 'elite_titan'];
};

export const getBossTypes = (): string[] => {
  return ['boss_demon_lord', 'boss_dragon'];
};
