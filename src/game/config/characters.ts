import { CharacterConfig } from '../types';

export const CHARACTERS: Record<string, CharacterConfig> = {
  survivor: {
    id: 'survivor',
    name: '幸存者',
    description: '平衡型角色，各属性均衡',
    maxHp: 100,
    moveSpeed: 120,
    damage: 1,
    attackSpeed: 1,
    startWeapon: 'knife',
    color: '#3498db',
    unlocked: true
  },
  mage: {
    id: 'mage',
    name: '法师',
    description: '高伤害但血量较低',
    maxHp: 70,
    moveSpeed: 110,
    damage: 1.3,
    attackSpeed: 0.9,
    startWeapon: 'wand',
    color: '#9b59b6',
    unlocked: false,
    unlockCondition: '累计击杀500敌人'
  },
  warrior: {
    id: 'warrior',
    name: '战士',
    description: '高血量近战型',
    maxHp: 150,
    moveSpeed: 100,
    damage: 1.1,
    attackSpeed: 1,
    startWeapon: 'whip',
    color: '#e74c3c',
    unlocked: false,
    unlockCondition: '存活10分钟'
  },
  rogue: {
    id: 'rogue',
    name: '盗贼',
    description: '高移速高暴击',
    maxHp: 80,
    moveSpeed: 150,
    damage: 0.9,
    attackSpeed: 1.2,
    startWeapon: 'lightning',
    color: '#2ecc71',
    unlocked: false,
    unlockCondition: '达到30级'
  }
};

export const getAllCharacters = (): CharacterConfig[] => {
  return Object.values(CHARACTERS);
};

export const getCharacterConfig = (id: string): CharacterConfig | undefined => {
  return CHARACTERS[id];
};

export const getUnlockedCharacters = (unlockedIds: string[]): CharacterConfig[] => {
  return Object.values(CHARACTERS).filter(c => c.unlocked || unlockedIds.includes(c.id));
};
