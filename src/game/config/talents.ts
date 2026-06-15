import { TalentNodeConfig } from '../types';

export const TALENT_TREE: TalentNodeConfig[] = [
  {
    id: 'health_1',
    name: '强健体魄 I',
    description: '增加最大生命值',
    maxLevel: 5,
    costPerLevel: 50,
    stat: 'maxHp',
    valuePerLevel: 5,
    valueType: 'percent',
    position: { x: 0, y: 0 }
  },
  {
    id: 'health_2',
    name: '强健体魄 II',
    description: '大幅增加最大生命值',
    maxLevel: 3,
    costPerLevel: 100,
    stat: 'maxHp',
    valuePerLevel: 10,
    valueType: 'percent',
    requires: ['health_1'],
    position: { x: 0, y: 1 }
  },
  {
    id: 'damage_1',
    name: '力量训练 I',
    description: '增加伤害',
    maxLevel: 5,
    costPerLevel: 50,
    stat: 'damage',
    valuePerLevel: 5,
    valueType: 'percent',
    position: { x: 1, y: 0 }
  },
  {
    id: 'damage_2',
    name: '力量训练 II',
    description: '大幅增加伤害',
    maxLevel: 3,
    costPerLevel: 100,
    stat: 'damage',
    valuePerLevel: 10,
    valueType: 'percent',
    requires: ['damage_1'],
    position: { x: 1, y: 1 }
  },
  {
    id: 'speed_1',
    name: '敏捷步伐 I',
    description: '增加移动速度',
    maxLevel: 5,
    costPerLevel: 50,
    stat: 'moveSpeed',
    valuePerLevel: 5,
    valueType: 'percent',
    position: { x: 2, y: 0 }
  },
  {
    id: 'speed_2',
    name: '敏捷步伐 II',
    description: '大幅增加移动速度',
    maxLevel: 3,
    costPerLevel: 100,
    stat: 'moveSpeed',
    valuePerLevel: 10,
    valueType: 'percent',
    requires: ['speed_1'],
    position: { x: 2, y: 1 }
  },
  {
    id: 'crit_1',
    name: '致命打击 I',
    description: '增加暴击率',
    maxLevel: 5,
    costPerLevel: 80,
    stat: 'critRate',
    valuePerLevel: 2,
    valueType: 'percent',
    position: { x: 3, y: 0 }
  },
  {
    id: 'crit_2',
    name: '致命打击 II',
    description: '大幅增加暴击率',
    maxLevel: 3,
    costPerLevel: 150,
    stat: 'critRate',
    valuePerLevel: 3,
    valueType: 'percent',
    requires: ['crit_1'],
    position: { x: 3, y: 1 }
  },
  {
    id: 'cooldown_1',
    name: '熟练掌握 I',
    description: '减少冷却时间',
    maxLevel: 5,
    costPerLevel: 60,
    stat: 'cooldownReduction',
    valuePerLevel: 3,
    valueType: 'percent',
    position: { x: 0, y: 2 }
  },
  {
    id: 'pickup_1',
    name: '磁力吸引 I',
    description: '增加拾取范围',
    maxLevel: 5,
    costPerLevel: 40,
    stat: 'pickupRange',
    valuePerLevel: 15,
    valueType: 'flat',
    position: { x: 1, y: 2 }
  },
  {
    id: 'armor_1',
    name: '坚韧护甲 I',
    description: '增加护甲值',
    maxLevel: 5,
    costPerLevel: 60,
    stat: 'armor',
    valuePerLevel: 2,
    valueType: 'flat',
    position: { x: 2, y: 2 }
  },
  {
    id: 'crit_damage_1',
    name: '暴击增幅 I',
    description: '增加暴击伤害',
    maxLevel: 5,
    costPerLevel: 70,
    stat: 'critDamage',
    valuePerLevel: 10,
    valueType: 'percent',
    position: { x: 3, y: 2 }
  }
];

export const getTalentNode = (id: string): TalentNodeConfig | undefined => {
  return TALENT_TREE.find(t => t.id === id);
};

export const getTalentCost = (node: TalentNodeConfig, currentLevel: number): number => {
  return node.costPerLevel * (currentLevel + 1);
};

export const canUnlockTalent = (
  node: TalentNodeConfig,
  unlockedLevels: Record<string, number>,
  gold: number
): boolean => {
  const currentLevel = unlockedLevels[node.id] || 0;
  if (currentLevel >= node.maxLevel) return false;
  if (gold < getTalentCost(node, currentLevel)) return false;
  if (node.requires) {
    for (const reqId of node.requires) {
      if ((unlockedLevels[reqId] || 0) === 0) return false;
    }
  }
  return true;
};

export const calculateTalentStats = (unlockedLevels: Record<string, number>): Record<string, number> => {
  const stats: Record<string, number> = {};
  for (const node of TALENT_TREE) {
    const level = unlockedLevels[node.id] || 0;
    if (level > 0 && node.stat && node.valuePerLevel) {
      if (!stats[node.stat]) stats[node.stat] = 0;
      stats[node.stat] += node.valuePerLevel * level;
    }
  }
  return stats;
};
