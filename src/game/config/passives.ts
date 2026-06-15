import { PassiveConfig } from '../types';

export const PASSIVES: Record<string, PassiveConfig> = {
  spinach: {
    id: 'spinach',
    name: '菠菜',
    description: '增加攻击力',
    icon: '🥬',
    maxLevel: 5,
    modifiers: [
      { stat: 'damage', value: 10, type: 'percent' }
    ]
  },
  armor: {
    id: 'armor',
    name: '护甲',
    description: '增加护甲值',
    icon: '🛡️',
    maxLevel: 5,
    modifiers: [
      { stat: 'armor', value: 3, type: 'flat' }
    ]
  },
  hollow_heart: {
    id: 'hollow_heart',
    name: '空心之心',
    description: '增加最大生命值',
    icon: '❤️',
    maxLevel: 4,
    modifiers: [
      { stat: 'maxHp', value: 20, type: 'percent' }
    ]
  },
  wings: {
    id: 'wings',
    name: '翅膀',
    description: '增加移动速度',
    icon: '🪽',
    maxLevel: 3,
    modifiers: [
      { stat: 'moveSpeed', value: 10, type: 'percent' }
    ]
  },
  duplicator: {
    id: 'duplicator',
    name: '复制器',
    description: '增加投射物数量',
    icon: '✨',
    maxLevel: 2,
    modifiers: [
      { stat: 'projectileCount', value: 1, type: 'flat' }
    ]
  },
  cooldown_book: {
    id: 'cooldown_book',
    name: '冷却之书',
    description: '减少技能冷却',
    icon: '📖',
    maxLevel: 3,
    modifiers: [
      { stat: 'cooldownReduction', value: 8, type: 'percent' }
    ]
  },
  attractor: {
    id: 'attractor',
    name: '吸引石',
    description: '增加拾取范围',
    icon: '🧲',
    maxLevel: 3,
    modifiers: [
      { stat: 'pickupRange', value: 30, type: 'flat' }
    ]
  },
  crit_scroll: {
    id: 'crit_scroll',
    name: '暴击卷轴',
    description: '增加暴击率',
    icon: '🎯',
    maxLevel: 5,
    modifiers: [
      { stat: 'critRate', value: 5, type: 'percent' }
    ]
  },
  crit_damage: {
    id: 'crit_damage',
    name: '致命一击',
    description: '增加暴击伤害',
    icon: '💥',
    maxLevel: 5,
    modifiers: [
      { stat: 'critDamage', value: 15, type: 'percent' }
    ]
  },
  knockback_gauntlet: {
    id: 'knockback_gauntlet',
    name: '击退护手',
    description: '增加击退效果',
    icon: '👊',
    maxLevel: 3,
    modifiers: [
      { stat: 'knockback', value: 20, type: 'percent' }
    ]
  },
  bracelet: {
    id: 'bracelet',
    name: '手镯',
    description: '飞刀进化材料',
    icon: '📿',
    maxLevel: 1,
    modifiers: []
  },
  spellbook: {
    id: 'spellbook',
    name: '法术书',
    description: '魔杖进化材料',
    icon: '📕',
    maxLevel: 1,
    modifiers: []
  },
  vest: {
    id: 'vest',
    name: '皮甲',
    description: '鞭子进化材料',
    icon: '🦺',
    maxLevel: 1,
    modifiers: []
  },
  ring: {
    id: 'ring',
    name: '雷电戒指',
    description: '雷电进化材料',
    icon: '💍',
    maxLevel: 1,
    modifiers: []
  },
  heart: {
    id: 'heart',
    name: '燃烧之心',
    description: '火球进化材料',
    icon: '🔥',
    maxLevel: 1,
    modifiers: []
  },
  gloves: {
    id: 'gloves',
    name: '迅捷手套',
    description: '回旋刃进化材料',
    icon: '🧤',
    maxLevel: 1,
    modifiers: []
  }
};

export const getAllPassives = (): PassiveConfig[] => {
  return Object.values(PASSIVES);
};

export const getPassiveConfig = (id: string): PassiveConfig | undefined => {
  return PASSIVES[id];
};

export const getEvolutionPassives = (): PassiveConfig[] => {
  return Object.values(PASSIVES).filter(p => p.modifiers.length === 0 && p.maxLevel === 1);
};

export const getStatPassives = (): PassiveConfig[] => {
  return Object.values(PASSIVES).filter(p => p.modifiers.length > 0);
};
