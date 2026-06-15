import { WeaponInstance } from '../entities/WeaponInstance';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Projectile } from '../entities/Projectile';
import { ObjectPool } from '../core/ObjectPool';
import { Stats, Vector2, WeaponType } from '../types';
import { distance, normalize, angle } from '../utils/math';
import { random } from '../utils/random';
import { getWeaponConfig } from '../config/weapons';

export interface WeaponSystemOptions {
  maxProjectiles?: number;
  maxWeapons?: number;
}

export class WeaponSystem {
  private weapons: WeaponInstance[] = [];
  private projectilePool: ObjectPool<Projectile>;
  private player: Player;
  private enemies: Enemy[] = [];
  private maxWeapons: number = 6;
  private onDamageDealt?: (damage: number, isCrit: boolean) => void;

  constructor(player: Player, options: WeaponSystemOptions = {}) {
    this.player = player;
    this.maxWeapons = options.maxWeapons || 6;
    this.projectilePool = new ObjectPool<Projectile>(
      () => new Projectile(),
      50,
      options.maxProjectiles || 500
    );
  }

  addWeapon(configId: string): WeaponInstance | null {
    if (this.weapons.length >= this.maxWeapons) return null;
    
    const existing = this.weapons.find(w => w.configId === configId);
    if (existing) return null;
    
    const weapon = new WeaponInstance(configId);
    this.weapons.push(weapon);
    return weapon;
  }

  removeWeapon(weaponId: string): boolean {
    const index = this.weapons.findIndex(w => w.id === weaponId);
    if (index === -1) return false;
    this.weapons.splice(index, 1);
    return true;
  }

  getWeapons(): WeaponInstance[] {
    return [...this.weapons];
  }

  getWeaponByConfigId(configId: string): WeaponInstance | undefined {
    return this.weapons.find(w => w.configId === configId);
  }

  getWeaponCount(): number {
    return this.weapons.length;
  }

  canAddWeapon(): boolean {
    return this.weapons.length < this.maxWeapons;
  }

  upgradeWeapon(configId: string): boolean {
    const weapon = this.weapons.find(w => w.configId === configId);
    if (!weapon) return false;
    return weapon.upgrade();
  }

  evolveWeapon(configId: string, evolvedWeaponId: string): boolean {
    const weapon = this.weapons.find(w => w.configId === configId);
    if (!weapon) return false;
    return weapon.evolve(evolvedWeaponId);
  }

  setEnemies(enemies: Enemy[]): void {
    this.enemies = enemies;
  }

  setOnDamageDealt(callback: (damage: number, isCrit: boolean) => void): void {
    this.onDamageDealt = callback;
  }

  update(dt: number): void {
    const playerStats = this.player.getStats();
    
    for (const weapon of this.weapons) {
      if (weapon.updateCooldown(dt, playerStats)) {
        this.fireWeapon(weapon, playerStats);
        weapon.resetCooldown(playerStats);
      }
    }
    
    this.updateProjectiles(dt);
    this.updateOrbitalWeapons(dt);
  }

  private fireWeapon(weapon: WeaponInstance, playerStats: Stats): void {
    const weaponType = weapon.getType() as WeaponType;
    
    switch (weaponType) {
      case 'projectile':
        this.fireProjectileWeapon(weapon, playerStats);
        break;
      case 'melee':
        this.fireMeleeWeapon(weapon, playerStats);
        break;
      case 'aoe':
        this.fireAoeWeapon(weapon, playerStats);
        break;
      case 'lightning':
        this.fireLightningWeapon(weapon, playerStats);
        break;
      case 'orbital':
        break;
    }
  }

  private fireProjectileWeapon(weapon: WeaponInstance, playerStats: Stats): void {
    const target = this.findNearestEnemy(weapon.getRange(playerStats));
    if (!target) return;

    const projectileCount = weapon.getProjectileCount(playerStats);
    const baseDamage = weapon.getDamage(playerStats);
    const speed = weapon.getProjectileSpeed();
    const color = weapon.getColor();
    const knockback = weapon.getKnockback(playerStats);

    const angleToTarget = angle(this.player.x, this.player.y, target.x, target.y);
    const spreadAngle = projectileCount > 1 ? Math.PI / 12 : 0;
    const startAngle = angleToTarget - (spreadAngle * (projectileCount - 1)) / 2;

    for (let i = 0; i < projectileCount; i++) {
      const projectileAngle = startAngle + spreadAngle * i;
      const direction = {
        x: Math.cos(projectileAngle),
        y: Math.sin(projectileAngle)
      };

      const { damage, isCrit } = weapon.calculateDamageWithCrit(baseDamage, playerStats);

      const projectile = this.projectilePool.acquire();
      projectile.init(
        this.player.x,
        this.player.y,
        direction,
        damage,
        speed,
        'player',
        color,
        {
          lifetime: weapon.getRange(playerStats) / speed,
          piercing: weapon.isEvolved ? 3 : 0,
          knockback: knockback,
          isCrit: isCrit,
          radius: 6
        }
      );

      if (this.onDamageDealt && isCrit) {
        this.onDamageDealt(damage, true);
      }
    }
  }

  private fireMeleeWeapon(weapon: WeaponInstance, playerStats: Stats): void {
    const range = weapon.getRange(playerStats);
    const baseDamage = weapon.getDamage(playerStats);
    const knockback = weapon.getKnockback(playerStats);
    const facing = this.player.facing;

    const hitEnemies: Enemy[] = [];
    
    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
      
      const dist = distance(this.player.x, this.player.y, enemy.x, enemy.y);
      if (dist > range + enemy.radius) continue;

      const toEnemy = normalize(enemy.x - this.player.x, enemy.y - this.player.y);
      const dot = toEnemy.x * facing.x + toEnemy.y * facing.y;
      
      if (dot > 0.3) {
        hitEnemies.push(enemy);
      }
    }

    for (const enemy of hitEnemies) {
      const { damage, isCrit } = weapon.calculateDamageWithCrit(baseDamage, playerStats);
      
      const dirX = enemy.x - this.player.x;
      const dirY = enemy.y - this.player.y;
      const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
      
      enemy.takeDamage(
        damage,
        (dirX / len) * knockback,
        (dirY / len) * knockback
      );

      if (weapon.isEvolved && weapon.configId === 'bloody_whip') {
        this.player.heal(damage * 0.1);
      }

      if (this.onDamageDealt) {
        this.onDamageDealt(damage, isCrit);
      }
    }
  }

  private fireAoeWeapon(weapon: WeaponInstance, playerStats: Stats): void {
    const target = this.findNearestEnemy(weapon.getRange(playerStats));
    if (!target) return;

    const projectileCount = weapon.getProjectileCount(playerStats);
    const baseDamage = weapon.getDamage(playerStats);
    const speed = weapon.getProjectileSpeed();
    const color = weapon.getColor();
    const aoeRadius = weapon.getAoeRadius(playerStats);
    const knockback = weapon.getKnockback(playerStats);

    const targets = this.findNearestEnemies(weapon.getRange(playerStats), projectileCount);

    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      const direction = normalize(
        target.x - this.player.x,
        target.y - this.player.y
      );

      const { damage, isCrit } = weapon.calculateDamageWithCrit(baseDamage, playerStats);

      const projectile = this.projectilePool.acquire();
      projectile.init(
        this.player.x,
        this.player.y,
        direction,
        damage,
        speed,
        'player',
        color,
        {
          lifetime: weapon.getRange(playerStats) / speed,
          isAoe: true,
          aoeRadius: aoeRadius,
          knockback: knockback,
          isCrit: isCrit,
          radius: 10,
          dotType: weapon.isEvolved ? 'burn' : undefined,
          dotDamage: weapon.isEvolved ? baseDamage * 0.2 : 0,
          dotDuration: weapon.isEvolved ? 3 : 0
        }
      );

      if (this.onDamageDealt && isCrit) {
        this.onDamageDealt(damage, true);
      }
    }
  }

  private fireLightningWeapon(weapon: WeaponInstance, playerStats: Stats): void {
    const strikeCount = weapon.getProjectileCount(playerStats);
    const baseDamage = weapon.getDamage(playerStats);
    const range = weapon.getRange(playerStats);
    const knockback = weapon.getKnockback(playerStats);

    const targets = this.findNearestEnemies(range, strikeCount);
    const struckEnemies = new Set<number>();

    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      if (struckEnemies.has(target.id)) continue;

      const { damage, isCrit } = weapon.calculateDamageWithCrit(baseDamage, playerStats);
      
      target.takeDamage(damage, 0, 0);
      struckEnemies.add(target.id);

      if (weapon.isEvolved) {
        this.chainLightning(target, damage * 0.5, 3, struckEnemies, playerStats, knockback);
      }

      if (this.onDamageDealt) {
        this.onDamageDealt(damage, isCrit);
      }
    }
  }

  private chainLightning(
    source: Enemy,
    damage: number,
    chains: number,
    struckEnemies: Set<number>,
    playerStats: Stats,
    knockback: number
  ): void {
    if (chains <= 0) return;

    const chainRange = 150;
    let nearestEnemy: Enemy | null = null;
    let nearestDist = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.active || struckEnemies.has(enemy.id)) continue;
      const dist = distance(source.x, source.y, enemy.x, enemy.y);
      if (dist < chainRange && dist < nearestDist) {
        nearestDist = dist;
        nearestEnemy = enemy;
      }
    }

    if (nearestEnemy) {
      nearestEnemy.takeDamage(damage, 0, 0);
      struckEnemies.add(nearestEnemy.id);
      
      if (this.onDamageDealt) {
        this.onDamageDealt(damage, false);
      }
      
      this.chainLightning(nearestEnemy, damage * 0.7, chains - 1, struckEnemies, playerStats, knockback);
    }
  }

  private updateOrbitalWeapons(dt: number): void {
    const playerStats = this.player.getStats();

    for (const weapon of this.weapons) {
      if (weapon.getType() !== 'orbital') continue;

      const bladeCount = weapon.getProjectileCount(playerStats);
      const orbitRadius = weapon.getRange(playerStats);
      const baseDamage = weapon.getDamage(playerStats);
      const knockback = weapon.getKnockback(playerStats);
      const color = weapon.getColor();
      
      const rotationSpeed = weapon.isEvolved ? 6 : 3;
      weapon.orbitalAngle += rotationSpeed * dt;

      for (let i = 0; i < bladeCount; i++) {
        const bladeAngle = weapon.orbitalAngle + (Math.PI * 2 * i) / bladeCount;
        const bladeX = this.player.x + Math.cos(bladeAngle) * orbitRadius;
        const bladeY = this.player.y + Math.sin(bladeAngle) * orbitRadius;

        for (const enemy of this.enemies) {
          if (!enemy.active) continue;
          
          const dist = distance(bladeX, bladeY, enemy.x, enemy.y);
          if (dist < enemy.radius + 12) {
            const { damage, isCrit } = weapon.calculateDamageWithCrit(baseDamage * 0.3, playerStats);
            
            const dirX = enemy.x - bladeX;
            const dirY = enemy.y - bladeY;
            const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
            
            enemy.takeDamage(
              damage,
              (dirX / len) * knockback * 0.5,
              (dirY / len) * knockback * 0.5
            );

            if (this.onDamageDealt) {
              this.onDamageDealt(damage, isCrit);
            }
          }
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    const activeProjectiles = this.projectilePool.getActive();
    
    for (const projectile of activeProjectiles) {
      projectile.update(dt);
      
      if (!projectile.active) continue;

      for (const enemy of this.enemies) {
        if (!enemy.active) continue;
        if (projectile.hasHit(enemy.id)) continue;

        const dist = distance(projectile.x, projectile.y, enemy.x, enemy.y);
        if (dist < projectile.radius + enemy.radius) {
          if (projectile.isAoe) {
            this.applyAoeDamage(projectile, enemy);
          } else {
            this.applyDirectDamage(projectile, enemy);
          }
          
          projectile.registerHit(enemy.id);
          break;
        }
      }
    }
  }

  private applyDirectDamage(projectile: Projectile, enemy: Enemy): void {
    const dirX = projectile.vx;
    const dirY = projectile.vy;
    const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;

    enemy.takeDamage(
      projectile.damage,
      (dirX / len) * projectile.knockback,
      (dirY / len) * projectile.knockback
    );

    if (projectile.dotType) {
      enemy.addDOTEffect({
        type: projectile.dotType,
        damage: projectile.dotDamage,
        duration: projectile.dotDuration,
        tickRate: 0.5,
        remainingTime: projectile.dotDuration,
        lastTick: 0
      });
    }

    if (this.onDamageDealt) {
      this.onDamageDealt(projectile.damage, projectile.isCrit);
    }
  }

  private applyAoeDamage(projectile: Projectile, hitEnemy: Enemy): void {
    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
      
      const dist = distance(projectile.x, projectile.y, enemy.x, enemy.y);
      if (dist < projectile.aoeRadius + enemy.radius) {
        const dirX = enemy.x - projectile.x;
        const dirY = enemy.y - projectile.y;
        const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;

        const damageMultiplier = 1 - (dist / (projectile.aoeRadius + enemy.radius)) * 0.5;
        const damage = projectile.damage * damageMultiplier;

        enemy.takeDamage(
          damage,
          (dirX / len) * projectile.knockback,
          (dirY / len) * projectile.knockback
        );

        if (projectile.dotType) {
          enemy.addDOTEffect({
            type: projectile.dotType,
            damage: projectile.dotDamage * damageMultiplier,
            duration: projectile.dotDuration,
            tickRate: 0.5,
            remainingTime: projectile.dotDuration,
            lastTick: 0
          });
        }

        if (this.onDamageDealt) {
          this.onDamageDealt(damage, projectile.isCrit);
        }
      }
    }
  }

  private findNearestEnemy(maxRange: number): Enemy | null {
    let nearest: Enemy | null = null;
    let nearestDist = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
      
      const dist = distance(this.player.x, this.player.y, enemy.x, enemy.y);
      if (dist <= maxRange && dist < nearestDist) {
        nearestDist = dist;
        nearest = enemy;
      }
    }

    return nearest;
  }

  private findNearestEnemies(maxRange: number, count: number): Enemy[] {
    const inRange: { enemy: Enemy; dist: number }[] = [];

    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
      
      const dist = distance(this.player.x, this.player.y, enemy.x, enemy.y);
      if (dist <= maxRange) {
        inRange.push({ enemy, dist });
      }
    }

    inRange.sort((a, b) => a.dist - b.dist);
    return inRange.slice(0, count).map(item => item.enemy);
  }

  getProjectiles(): Projectile[] {
    return this.projectilePool.getActive();
  }

  getProjectilePool(): ObjectPool<Projectile> {
    return this.projectilePool;
  }

  clear(): void {
    this.weapons = [];
    this.projectilePool.clear();
  }

  getOrbitalWeaponData(): { weapon: WeaponInstance; blades: { x: number; y: number }[] }[] {
    const result: { weapon: WeaponInstance; blades: { x: number; y: number }[] }[] = [];
    const playerStats = this.player.getStats();

    for (const weapon of this.weapons) {
      if (weapon.getType() !== 'orbital') continue;

      const bladeCount = weapon.getProjectileCount(playerStats);
      const orbitRadius = weapon.getRange(playerStats);
      const blades: { x: number; y: number }[] = [];

      for (let i = 0; i < bladeCount; i++) {
        const bladeAngle = weapon.orbitalAngle + (Math.PI * 2 * i) / bladeCount;
        blades.push({
          x: this.player.x + Math.cos(bladeAngle) * orbitRadius,
          y: this.player.y + Math.sin(bladeAngle) * orbitRadius
        });
      }

      result.push({ weapon, blades });
    }

    return result;
  }
}
