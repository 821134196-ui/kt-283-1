import { Stats, StatKey, Modifier } from '../types';

export const createBaseStats = (): Stats => ({
  maxHp: 100,
  moveSpeed: 120,
  damage: 1,
  attackSpeed: 1,
  critRate: 0,
  critDamage: 50,
  knockback: 0,
  range: 300,
  projectileCount: 0,
  pickupRange: 50,
  armor: 0,
  dotDamage: 0,
  aoeRadius: 0,
  cooldownReduction: 0
});

export class StatsCalculator {
  private baseStats: Stats;
  private modifiers: Modifier[] = [];

  constructor(baseStats: Stats) {
    this.baseStats = { ...baseStats };
  }

  addModifier(modifier: Modifier): void {
    this.modifiers.push(modifier);
  }

  removeModifiersBySource(source: string): void {
    this.modifiers = this.modifiers.filter(m => m.source !== source);
  }

  clearModifiers(): void {
    this.modifiers = [];
  }

  calculate(): Stats {
    const result: Stats = { ...this.baseStats };
    const flatBonuses: Partial<Stats> = {};
    const percentBonuses: Partial<Stats> = {};
    const multipliers: Partial<Stats> = {};

    for (const mod of this.modifiers) {
      if (mod.type === 'flat') {
        flatBonuses[mod.stat] = (flatBonuses[mod.stat] || 0) + mod.value;
      } else if (mod.type === 'percent') {
        percentBonuses[mod.stat] = (percentBonuses[mod.stat] || 0) + mod.value;
      } else if (mod.type === 'multiplier') {
        multipliers[mod.stat] = (multipliers[mod.stat] || 1) * mod.value;
      }
    }

    const statKeys = Object.keys(result) as StatKey[];
    for (const key of statKeys) {
      if (flatBonuses[key] !== undefined) {
        result[key] += flatBonuses[key]!;
      }
      if (percentBonuses[key] !== undefined) {
        result[key] *= (1 + percentBonuses[key]! / 100);
      }
      if (multipliers[key] !== undefined) {
        result[key] *= multipliers[key]!;
      }
    }

    result.critRate = Math.min(result.critRate, 100);
    result.critDamage = Math.max(result.critDamage, 0);
    result.cooldownReduction = Math.min(result.cooldownReduction, 80);

    return result;
  }

  getBaseStats(): Stats {
    return { ...this.baseStats };
  }

  setBaseStats(stats: Stats): void {
    this.baseStats = { ...stats };
  }

  getModifiers(): Modifier[] {
    return [...this.modifiers];
  }
}

export const calculateCritDamage = (baseDamage: number, critRate: number, critDamage: number): { damage: number; isCrit: boolean } => {
  const isCrit = Math.random() * 100 < critRate;
  const damage = isCrit ? baseDamage * (1 + critDamage / 100) : baseDamage;
  return { damage, isCrit };
};

export const calculateDamageReduction = (damage: number, armor: number): number => {
  const reduction = armor / (armor + 50);
  return Math.max(1, damage * (1 - reduction));
};
