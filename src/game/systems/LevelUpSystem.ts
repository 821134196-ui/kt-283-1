import { WeaponSystem } from './WeaponSystem';
import { Player } from '../entities/Player';
import { UpgradeOption, PassiveInstance, WeaponLevelStat } from '../types';
import { getAllWeapons, getWeaponConfig, WEAPONS } from '../config/weapons';
import { getAllPassives, getPassiveConfig, PASSIVES, getStatPassives, getEvolutionPassives } from '../config/passives';
import { random } from '../utils/random';
import { StatsCalculator } from '../core/Stats';

export interface LevelUpSystemOptions {
  optionsCount?: number;
}

export class LevelUpSystem {
  private weaponSystem: WeaponSystem;
  private player: Player;
  private passives: PassiveInstance[] = [];
  private optionsCount: number = 3;
  private pendingLevelUps: number = 0;

  constructor(
    weaponSystem: WeaponSystem,
    player: Player,
    options: LevelUpSystemOptions = {}
  ) {
    this.weaponSystem = weaponSystem;
    this.player = player;
    this.optionsCount = options.optionsCount || 3;
  }

  addLevelUp(): void {
    this.pendingLevelUps++;
  }

  getPendingLevelUps(): number {
    return this.pendingLevelUps;
  }

  hasPendingLevelUps(): boolean {
    return this.pendingLevelUps > 0;
  }

  generateUpgradeOptions(): UpgradeOption[] {
    const options: UpgradeOption[] = [];
    const availableWeapons = this.getAvailableWeaponUpgrades();
    const availablePassives = this.getAvailablePassiveUpgrades();
    const evolutionOptions = this.getEvolutionOptions();

    const allOptions = [...evolutionOptions, ...availableWeapons, ...availablePassives];
    const shuffled = random.shuffle(allOptions);

    for (let i = 0; i < Math.min(this.optionsCount, shuffled.length); i++) {
      options.push(shuffled[i]);
    }

    if (options.length < this.optionsCount) {
      const remaining = this.optionsCount - options.length;
      const fillerOptions = this.getFillerOptions(remaining, options);
      options.push(...fillerOptions);
    }

    return options;
  }

  private getAvailableWeaponUpgrades(): UpgradeOption[] {
    const options: UpgradeOption[] = [];
    const weapons = this.weaponSystem.getWeapons();

    for (const weapon of weapons) {
      if (weapon.canUpgrade()) {
        const config = getWeaponConfig(weapon.configId);
        if (!config) continue;

        const nextStats = weapon.getNextLevelStats();
        const description = this.buildWeaponUpgradeDescription(config, weapon.level, nextStats);

        options.push({
          type: 'weapon',
          configId: weapon.configId,
          name: config.name,
          description: description,
          level: weapon.level,
          isNew: false
        });
      }
    }

    if (this.weaponSystem.canAddWeapon()) {
      const allWeapons = getAllWeapons();
      const ownedWeaponIds = new Set(weapons.map(w => w.configId));
      const evolvedWeaponIds = new Set(Object.keys(WEAPONS).map(k => WEAPONS[k].evolution?.evolvedWeaponId).filter(Boolean));

      for (const weapon of allWeapons) {
        if (!ownedWeaponIds.has(weapon.id) && !evolvedWeaponIds.has(weapon.id)) {
          options.push({
            type: 'weapon',
            configId: weapon.id,
            name: weapon.name,
            description: weapon.description,
            level: 0,
            isNew: true
          });
        }
      }
    }

    return options;
  }

  private getAvailablePassiveUpgrades(): UpgradeOption[] {
    const options: UpgradeOption[] = [];
    const statPassives = getStatPassives();

    for (const passive of statPassives) {
      const instance = this.passives.find(p => p.configId === passive.id);
      
      if (!instance) {
        options.push({
          type: 'passive',
          configId: passive.id,
          name: passive.name,
          description: this.buildPassiveDescription(passive, 1),
          level: 0,
          isNew: true
        });
      } else if (instance.level < passive.maxLevel) {
        options.push({
          type: 'passive',
          configId: passive.id,
          name: passive.name,
          description: this.buildPassiveDescription(passive, instance.level + 1),
          level: instance.level,
          isNew: false
        });
      }
    }

    const evolutionPassives = getEvolutionPassives();
    const weapons = this.weaponSystem.getWeapons();
    
    for (const passive of evolutionPassives) {
      const instance = this.passives.find(p => p.configId === passive.id);
      if (instance) continue;

      const canUseForEvolution = weapons.some(w => {
        const config = getWeaponConfig(w.configId);
        return config?.evolution?.requiredPassive === passive.id && !w.isEvolved;
      });

      if (canUseForEvolution) {
        options.push({
          type: 'passive',
          configId: passive.id,
          name: passive.name,
          description: passive.description,
          level: 0,
          isNew: true
        });
      }
    }

    return options;
  }

  private getEvolutionOptions(): UpgradeOption[] {
    const options: UpgradeOption[] = [];
    const weapons = this.weaponSystem.getWeapons();

    for (const weapon of weapons) {
      if (weapon.isEvolved) continue;
      
      const config = getWeaponConfig(weapon.configId);
      if (!config?.evolution) continue;

      const requiredPassive = config.evolution.requiredPassive;
      const hasPassive = this.passives.some(p => p.configId === requiredPassive);
      
      if (!weapon.canUpgrade() && hasPassive) {
        const evolvedConfig = getWeaponConfig(config.evolution.evolvedWeaponId);
        if (!evolvedConfig) continue;

        options.push({
          type: 'weapon',
          configId: weapon.configId,
          name: `进化: ${config.evolution.name}`,
          description: config.evolution.description,
          level: weapon.level,
          isNew: false,
          isEvolution: true
        });
      }
    }

    return options;
  }

  private getFillerOptions(count: number, existingOptions: UpgradeOption[]): UpgradeOption[] {
    const fillers: UpgradeOption[] = [];
    const existingIds = new Set(existingOptions.map(o => o.configId));

    const allWeapons = getAllWeapons().filter(w => !existingIds.has(w.id));
    const statPassives = getStatPassives().filter(p => !existingIds.has(p.id));

    const allFillers: UpgradeOption[] = [];

    for (const weapon of allWeapons) {
      allFillers.push({
        type: 'weapon',
        configId: weapon.id,
        name: weapon.name,
        description: weapon.description,
        level: 0,
        isNew: true
      });
    }

    for (const passive of statPassives) {
      allFillers.push({
        type: 'passive',
        configId: passive.id,
        name: passive.name,
        description: this.buildPassiveDescription(passive, 1),
        level: 0,
        isNew: true
      });
    }

    const shuffled = random.shuffle(allFillers);
    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
      fillers.push(shuffled[i]);
    }

    return fillers;
  }

  private buildWeaponUpgradeDescription(
    config: { name: string; type: string },
    currentLevel: number,
    nextStats?: WeaponLevelStat
  ): string {
    if (!nextStats) return '已达最高等级';

    const parts: string[] = [];
    
    if (nextStats.damage) {
      parts.push(`伤害 +${nextStats.damage}`);
    }
    if (nextStats.cooldown) {
      const sign = nextStats.cooldown < 0 ? '' : '+';
      parts.push(`冷却 ${sign}${nextStats.cooldown.toFixed(1)}s`);
    }
    if (nextStats.range) {
      parts.push(`范围 +${nextStats.range}`);
    }
    if (nextStats.projectileCount) {
      parts.push(`数量 +${nextStats.projectileCount}`);
    }
    if (nextStats.special) {
      parts.push(nextStats.special);
    }

    if (parts.length === 0) {
      return `等级 ${currentLevel + 1}`;
    }

    return parts.join(', ');
  }

  private buildPassiveDescription(passive: { modifiers: { stat: string; value: number; type: string }[] }, level: number): string {
    if (passive.modifiers.length === 0) {
      return '进化材料';
    }

    const parts: string[] = [];
    for (const mod of passive.modifiers) {
      const totalValue = mod.value * level;
      const sign = totalValue >= 0 ? '+' : '';
      const unit = mod.type === 'percent' ? '%' : '';
      parts.push(`${this.getStatName(mod.stat)} ${sign}${totalValue}${unit}`);
    }

    return parts.join(', ');
  }

  private getStatName(stat: string): string {
    const statNames: Record<string, string> = {
      maxHp: '最大生命',
      moveSpeed: '移动速度',
      damage: '攻击力',
      attackSpeed: '攻击速度',
      critRate: '暴击率',
      critDamage: '暴击伤害',
      knockback: '击退',
      range: '攻击范围',
      projectileCount: '投射物数量',
      pickupRange: '拾取范围',
      armor: '护甲',
      dotDamage: '持续伤害',
      aoeRadius: '范围半径',
      cooldownReduction: '冷却缩减'
    };
    return statNames[stat] || stat;
  }

  selectUpgrade(option: UpgradeOption): boolean {
    if (this.pendingLevelUps <= 0) return false;

    let success = false;

    if (option.type === 'weapon') {
      if (option.isEvolution) {
        success = this.evolveWeapon(option.configId);
      } else if (option.isNew) {
        success = this.addNewWeapon(option.configId);
      } else {
        success = this.upgradeWeapon(option.configId);
      }
    } else if (option.type === 'passive') {
      if (option.isNew) {
        success = this.addNewPassive(option.configId);
      } else {
        success = this.upgradePassive(option.configId);
      }
    }

    if (success) {
      this.pendingLevelUps--;
      this.player.recalculateStats();
    }

    return success;
  }

  private addNewWeapon(configId: string): boolean {
    const weapon = this.weaponSystem.addWeapon(configId);
    return weapon !== null;
  }

  private upgradeWeapon(configId: string): boolean {
    return this.weaponSystem.upgradeWeapon(configId);
  }

  private evolveWeapon(configId: string): boolean {
    const config = getWeaponConfig(configId);
    if (!config?.evolution) return false;
    
    return this.weaponSystem.evolveWeapon(configId, config.evolution.evolvedWeaponId);
  }

  private addNewPassive(configId: string): boolean {
    const config = getPassiveConfig(configId);
    if (!config) return false;

    const existing = this.passives.find(p => p.configId === configId);
    if (existing) return false;

    const instance: PassiveInstance = {
      id: `${configId}_${Date.now()}`,
      configId: configId,
      level: 1
    };

    this.passives.push(instance);
    this.applyPassiveModifiers(instance);

    return true;
  }

  private upgradePassive(configId: string): boolean {
    const instance = this.passives.find(p => p.configId === configId);
    if (!instance) return false;

    const config = getPassiveConfig(configId);
    if (!config || instance.level >= config.maxLevel) return false;

    this.removePassiveModifiers(instance);
    instance.level++;
    this.applyPassiveModifiers(instance);

    return true;
  }

  private applyPassiveModifiers(passive: PassiveInstance): void {
    const config = getPassiveConfig(passive.configId);
    if (!config) return;

    const calculator = this.player.getStatsCalculator();

    for (const mod of config.modifiers) {
      calculator.addModifier({
        stat: mod.stat,
        value: mod.value * passive.level,
        type: mod.type,
        source: `passive_${passive.configId}`
      });
    }
  }

  private removePassiveModifiers(passive: PassiveInstance): void {
    const calculator = this.player.getStatsCalculator();
    calculator.removeModifiersBySource(`passive_${passive.configId}`);
  }

  getPassives(): PassiveInstance[] {
    return [...this.passives];
  }

  getPassiveByConfigId(configId: string): PassiveInstance | undefined {
    return this.passives.find(p => p.configId === configId);
  }

  hasPassive(configId: string): boolean {
    return this.passives.some(p => p.configId === configId);
  }

  checkEvolutions(): UpgradeOption[] {
    return this.getEvolutionOptions();
  }

  canEvolveWeapon(weaponConfigId: string): boolean {
    const weapon = this.weaponSystem.getWeaponByConfigId(weaponConfigId);
    if (!weapon || weapon.isEvolved) return false;

    const config = getWeaponConfig(weaponConfigId);
    if (!config?.evolution) return false;

    const hasPassive = this.hasPassive(config.evolution.requiredPassive);
    return !weapon.canUpgrade() && hasPassive;
  }

  reset(): void {
    this.passives = [];
    this.pendingLevelUps = 0;
  }
}
