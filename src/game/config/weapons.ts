import { WeaponConfig } from '../types';

export const WEAPONS: Record<string, WeaponConfig> = {
  knife: {
    id: 'knife',
    name: '飞刀',
    description: '发射追踪敌人的飞刀',
    type: 'projectile',
    baseDamage: 10,
    baseCooldown: 1.0,
    baseRange: 300,
    projectileSpeed: 400,
    projectileCount: 1,
    color: '#c0c0c0',
    maxLevel: 8,
    evolution: {
      requiredPassive: 'bracelet',
      evolvedWeaponId: 'thousand_edges',
      name: '千刃',
      description: '飞刀进化形态，数量大幅增加'
    },
    levelStats: [
      { damage: 5, projectileCount: 1 },
      { damage: 5, cooldown: -0.1 },
      { damage: 8, projectileCount: 1 },
      { damage: 8, cooldown: -0.1 },
      { damage: 10, projectileCount: 1 },
      { damage: 10, cooldown: -0.15 },
      { damage: 15, projectileCount: 2 },
      { damage: 20, special: '可进化' }
    ]
  },
  wand: {
    id: 'wand',
    name: '魔杖',
    description: '发射穿透性魔法弹',
    type: 'projectile',
    baseDamage: 15,
    baseCooldown: 1.5,
    baseRange: 400,
    projectileSpeed: 350,
    projectileCount: 1,
    color: '#9b59b6',
    maxLevel: 8,
    evolution: {
      requiredPassive: 'spellbook',
      evolvedWeaponId: 'holy_wand',
      name: '圣光杖',
      description: '魔杖进化形态，穿透更多敌人'
    },
    levelStats: [
      { damage: 8, projectileCount: 1 },
      { damage: 8, cooldown: -0.15 },
      { damage: 12, range: 50 },
      { damage: 12, projectileCount: 1 },
      { damage: 15, cooldown: -0.2 },
      { damage: 15, range: 80 },
      { damage: 20, projectileCount: 1 },
      { damage: 30, special: '可进化' }
    ]
  },
  whip: {
    id: 'whip',
    name: '鞭子',
    description: '横扫前方的范围攻击',
    type: 'melee',
    baseDamage: 20,
    baseCooldown: 1.2,
    baseRange: 120,
    color: '#8b4513',
    maxLevel: 8,
    evolution: {
      requiredPassive: 'vest',
      evolvedWeaponId: 'bloody_whip',
      name: '嗜血鞭',
      description: '鞭子进化形态，攻击回复生命'
    },
    levelStats: [
      { damage: 10 },
      { damage: 10, range: 20 },
      { damage: 15, cooldown: -0.1 },
      { damage: 15, range: 30 },
      { damage: 20, cooldown: -0.15 },
      { damage: 20, range: 40 },
      { damage: 30, cooldown: -0.2 },
      { damage: 40, special: '可进化' }
    ]
  },
  lightning: {
    id: 'lightning',
    name: '雷电',
    description: '随机劈向敌人的闪电',
    type: 'lightning',
    baseDamage: 25,
    baseCooldown: 2.0,
    baseRange: 350,
    projectileCount: 1,
    color: '#f1c40f',
    maxLevel: 8,
    evolution: {
      requiredPassive: 'ring',
      evolvedWeaponId: 'thunder_god',
      name: '雷神之怒',
      description: '雷电进化形态，连锁闪电'
    },
    levelStats: [
      { damage: 15, projectileCount: 1 },
      { damage: 15, cooldown: -0.2 },
      { damage: 20, range: 50 },
      { damage: 20, projectileCount: 1 },
      { damage: 30, cooldown: -0.25 },
      { damage: 30, range: 80 },
      { damage: 40, projectileCount: 1 },
      { damage: 50, special: '可进化' }
    ]
  },
  fireball: {
    id: 'fireball',
    name: '火球术',
    description: '发射爆炸火球造成范围伤害',
    type: 'aoe',
    baseDamage: 30,
    baseCooldown: 2.5,
    baseRange: 350,
    projectileSpeed: 250,
    projectileCount: 1,
    color: '#e74c3c',
    maxLevel: 8,
    evolution: {
      requiredPassive: 'heart',
      evolvedWeaponId: 'hellfire',
      name: '地狱火',
      description: '火球进化形态，留下燃烧地面'
    },
    levelStats: [
      { damage: 15, range: 30 },
      { damage: 15, cooldown: -0.2 },
      { damage: 20, projectileCount: 1 },
      { damage: 20, range: 50 },
      { damage: 30, cooldown: -0.3 },
      { damage: 30, projectileCount: 1 },
      { damage: 40, range: 80 },
      { damage: 60, special: '可进化' }
    ]
  },
  orbiting_blades: {
    id: 'orbiting_blades',
    name: '回旋刃',
    description: '围绕玩家旋转的刀刃',
    type: 'orbital',
    baseDamage: 8,
    baseCooldown: 0.5,
    baseRange: 80,
    projectileCount: 2,
    color: '#3498db',
    maxLevel: 8,
    evolution: {
      requiredPassive: 'gloves',
      evolvedWeaponId: 'blade_storm',
      name: '刃风暴',
      description: '回旋刃进化形态，更多刀刃更快旋转'
    },
    levelStats: [
      { damage: 4, projectileCount: 1 },
      { damage: 4, range: 15 },
      { damage: 6, projectileCount: 1 },
      { damage: 6, cooldown: -0.05 },
      { damage: 8, projectileCount: 1 },
      { damage: 8, range: 25 },
      { damage: 10, projectileCount: 1 },
      { damage: 15, special: '可进化' }
    ]
  }
};

export const EVOLVED_WEAPONS: Record<string, WeaponConfig> = {
  thousand_edges: {
    id: 'thousand_edges',
    name: '千刃',
    description: '飞刀进化形态，数量大幅增加',
    type: 'projectile',
    baseDamage: 30,
    baseCooldown: 0.5,
    baseRange: 400,
    projectileSpeed: 500,
    projectileCount: 5,
    color: '#e0e0e0',
    maxLevel: 1,
    levelStats: []
  },
  holy_wand: {
    id: 'holy_wand',
    name: '圣光杖',
    description: '魔杖进化形态，穿透更多敌人',
    type: 'projectile',
    baseDamage: 50,
    baseCooldown: 0.8,
    baseRange: 600,
    projectileSpeed: 400,
    projectileCount: 3,
    color: '#fff8dc',
    maxLevel: 1,
    levelStats: []
  },
  bloody_whip: {
    id: 'bloody_whip',
    name: '嗜血鞭',
    description: '鞭子进化形态，攻击回复生命',
    type: 'melee',
    baseDamage: 60,
    baseCooldown: 0.6,
    baseRange: 200,
    color: '#8b0000',
    maxLevel: 1,
    levelStats: []
  },
  thunder_god: {
    id: 'thunder_god',
    name: '雷神之怒',
    description: '雷电进化形态，连锁闪电',
    type: 'lightning',
    baseDamage: 80,
    baseCooldown: 0.8,
    baseRange: 500,
    projectileCount: 5,
    color: '#ffd700',
    maxLevel: 1,
    levelStats: []
  },
  hellfire: {
    id: 'hellfire',
    name: '地狱火',
    description: '火球进化形态，留下燃烧地面',
    type: 'aoe',
    baseDamage: 100,
    baseCooldown: 1.0,
    baseRange: 500,
    projectileSpeed: 300,
    projectileCount: 3,
    color: '#ff4500',
    maxLevel: 1,
    levelStats: []
  },
  blade_storm: {
    id: 'blade_storm',
    name: '刃风暴',
    description: '回旋刃进化形态，更多刀刃更快旋转',
    type: 'orbital',
    baseDamage: 25,
    baseCooldown: 0.2,
    baseRange: 120,
    projectileCount: 8,
    color: '#00bfff',
    maxLevel: 1,
    levelStats: []
  }
};

export const getAllWeapons = (): WeaponConfig[] => {
  return Object.values(WEAPONS);
};

export const getWeaponConfig = (id: string): WeaponConfig | undefined => {
  return WEAPONS[id] || EVOLVED_WEAPONS[id];
};
