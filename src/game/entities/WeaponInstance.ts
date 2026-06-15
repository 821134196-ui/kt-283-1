import { WeaponConfig, WeaponLevelStat, Stats } from '../types';
import { getWeaponConfig } from '../config/weapons';
import { calculateCritDamage } from '../core/Stats';

export class WeaponInstance {
  id: string;
  configId: string;
  level: number;
  cooldown: number;
  isEvolved: boolean;
  config: WeaponConfig;
  orbitalAngle: number = 0;

  constructor(configId: string, instanceId?: string) {
    this.configId = configId;
    this.id = instanceId || `${configId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.level = 1;
    this.cooldown = 0;
    this.isEvolved = false;
    const config = getWeaponConfig(configId);
    if (!config) {
      throw new Error(`Weapon config not found: ${configId}`);
    }
    this.config = config;
  }

  getDamage(playerStats: Stats): number {
    let damage = this.config.baseDamage;
    
    for (let i = 0; i < this.level - 1; i++) {
      if (this.config.levelStats[i]?.damage) {
        damage += this.config.levelStats[i].damage!;
      }
    }
    
    damage *= playerStats.damage;
    
    return damage;
  }

  getCooldown(playerStats: Stats): number {
    let cooldown = this.config.baseCooldown;
    
    for (let i = 0; i < this.level - 1; i++) {
      if (this.config.levelStats[i]?.cooldown) {
        cooldown += this.config.levelStats[i].cooldown!;
      }
    }
    
    const cooldownReduction = playerStats.cooldownReduction / 100;
    cooldown *= (1 - cooldownReduction);
    
    cooldown /= playerStats.attackSpeed;
    
    return Math.max(0.1, cooldown);
  }

  getRange(playerStats: Stats): number {
    let range = this.config.baseRange;
    
    for (let i = 0; i < this.level - 1; i++) {
      if (this.config.levelStats[i]?.range) {
        range += this.config.levelStats[i].range!;
      }
    }
    
    range += playerStats.range - 300;
    
    return Math.max(50, range);
  }

  getProjectileCount(playerStats: Stats): number {
    let count = this.config.projectileCount || 1;
    
    for (let i = 0; i < this.level - 1; i++) {
      if (this.config.levelStats[i]?.projectileCount) {
        count += this.config.levelStats[i].projectileCount!;
      }
    }
    
    count += playerStats.projectileCount;
    
    return Math.max(1, count);
  }

  getProjectileSpeed(): number {
    return this.config.projectileSpeed || 300;
  }

  getColor(): string {
    return this.config.color;
  }

  getType(): string {
    return this.config.type;
  }

  calculateDamageWithCrit(baseDamage: number, playerStats: Stats): { damage: number; isCrit: boolean } {
    return calculateCritDamage(baseDamage, playerStats.critRate, playerStats.critDamage);
  }

  getKnockback(playerStats: Stats): number {
    return playerStats.knockback;
  }

  getAoeRadius(playerStats: Stats): number {
    let radius = 0;
    if (this.config.type === 'aoe') {
      radius = this.getRange(playerStats) * 0.3;
    }
    radius += playerStats.aoeRadius;
    return radius;
  }

  canUpgrade(): boolean {
    return this.level < this.config.maxLevel;
  }

  upgrade(): boolean {
    if (!this.canUpgrade()) return false;
    this.level++;
    return true;
  }

  evolve(evolvedWeaponId: string): boolean {
    if (this.isEvolved) return false;
    
    const evolvedConfig = getWeaponConfig(evolvedWeaponId);
    if (!evolvedConfig) return false;
    
    this.configId = evolvedWeaponId;
    this.config = evolvedConfig;
    this.isEvolved = true;
    this.level = 1;
    
    return true;
  }

  updateCooldown(dt: number, playerStats: Stats): boolean {
    if (this.cooldown > 0) {
      this.cooldown -= dt;
      return false;
    }
    return true;
  }

  resetCooldown(playerStats: Stats): void {
    this.cooldown = this.getCooldown(playerStats);
  }

  getLevelStats(): WeaponLevelStat | undefined {
    if (this.level <= 1) return undefined;
    return this.config.levelStats[this.level - 2];
  }

  getNextLevelStats(): WeaponLevelStat | undefined {
    if (!this.canUpgrade()) return undefined;
    return this.config.levelStats[this.level - 1];
  }

  getEvolutionRequiredPassive(): string | undefined {
    return this.config.evolution?.requiredPassive;
  }

  getEvolvedWeaponId(): string | undefined {
    return this.config.evolution?.evolvedWeaponId;
  }

  canEvolve(hasRequiredPassive: boolean): boolean {
    if (this.isEvolved) return false;
    if (!this.config.evolution) return false;
    if (!this.canUpgrade() && hasRequiredPassive) return true;
    return false;
  }
}
