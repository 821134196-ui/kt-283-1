import { SpatialGrid } from '../core/SpatialGrid';
import { ObjectPool } from '../core/ObjectPool';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Projectile } from '../entities/Projectile';
import { Pickup } from '../entities/Pickup';
import { circleCollision, distance, normalize } from '../utils/math';
import { DOTEffect, PickupType } from '../types';

export interface CollisionSystemCallbacks {
  onPlayerEnemyCollision?: (player: Player, enemy: Enemy) => void;
  onProjectileEnemyHit?: (projectile: Projectile, enemy: Enemy) => void;
  onProjectileEnemyKilled?: (projectile: Projectile, enemy: Enemy) => void;
  onPickupCollected?: (pickup: Pickup, type: PickupType, value: number) => void;
  onEnemyDeath?: (enemy: Enemy) => void;
  onExplosion?: (x: number, y: number, radius: number, damage: number) => void;
}

export class CollisionSystem {
  private spatialGrid: SpatialGrid;
  private player: Player;
  private enemyPool: ObjectPool<Enemy>;
  private projectilePool: ObjectPool<Projectile>;
  private pickupPool: ObjectPool<Pickup>;
  private callbacks: CollisionSystemCallbacks;
  private playerDamageCooldown: number = 0;
  private playerDamageCooldownMax: number = 0.5;
  private gridCellSize: number = 100;

  constructor(
    player: Player,
    enemyPool: ObjectPool<Enemy>,
    projectilePool: ObjectPool<Projectile>,
    pickupPool: ObjectPool<Pickup>,
    callbacks: CollisionSystemCallbacks = {},
    gridCellSize: number = 100
  ) {
    this.player = player;
    this.enemyPool = enemyPool;
    this.projectilePool = projectilePool;
    this.pickupPool = pickupPool;
    this.callbacks = callbacks;
    this.gridCellSize = gridCellSize;
    this.spatialGrid = new SpatialGrid(gridCellSize);
  }

  update(dt: number): void {
    if (this.playerDamageCooldown > 0) {
      this.playerDamageCooldown -= dt;
    }

    this.rebuildSpatialGrid();
    this.checkProjectileEnemyCollisions();
    this.checkPlayerEnemyCollisions();
    this.checkPlayerPickupCollisions();
  }

  private rebuildSpatialGrid(): void {
    this.spatialGrid.clear();

    this.enemyPool.forEachActive(enemy => {
      this.spatialGrid.insert(enemy);
    });

    this.pickupPool.forEachActive(pickup => {
      this.spatialGrid.insert(pickup);
    });
  }

  private checkProjectileEnemyCollisions(): void {
    const projectiles = this.projectilePool.getActive();

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const projectile = projectiles[i];

      if (!projectile.active) continue;
      if (projectile.owner !== 'player') continue;

      const queryRadius = Math.max(projectile.radius * 2, this.gridCellSize);
      const nearbyEntities = this.spatialGrid.query(
        projectile.x,
        projectile.y,
        queryRadius
      );

      for (const entity of nearbyEntities) {
        if (!(entity instanceof Enemy)) continue;

        const enemy = entity as Enemy;
        if (!enemy.active) continue;
        if (projectile.hasHit(enemy.id)) continue;

        if (circleCollision(
          projectile.x, projectile.y, projectile.radius,
          enemy.x, enemy.y, enemy.radius
        )) {
          this.handleProjectileEnemyHit(projectile, enemy);

          if (!projectile.active) break;
        }
      }
    }
  }

  private handleProjectileEnemyHit(projectile: Projectile, enemy: Enemy): void {
    const knockbackForce = projectile.knockback;
    let knockbackX = 0;
    let knockbackY = 0;

    if (knockbackForce > 0) {
      const dir = normalize(
        enemy.x - projectile.x,
        enemy.y - projectile.y
      );
      knockbackX = dir.x * knockbackForce;
      knockbackY = dir.y * knockbackForce;
    }

    const killed = enemy.takeDamage(projectile.damage, knockbackX, knockbackY);

    if (projectile.dotType && projectile.dotDamage > 0) {
      const dotEffect: DOTEffect = {
        type: projectile.dotType,
        damage: projectile.dotDamage,
        duration: projectile.dotDuration,
        tickRate: 0.5,
        remainingTime: projectile.dotDuration,
        lastTick: 0
      };
      enemy.addDOTEffect(dotEffect);
    }

    if (projectile.isAoe && projectile.aoeRadius > 0) {
      this.handleAoeDamage(projectile, enemy);
    }

    if (this.callbacks.onProjectileEnemyHit) {
      this.callbacks.onProjectileEnemyHit(projectile, enemy);
    }

    if (killed) {
      if (this.callbacks.onProjectileEnemyKilled) {
        this.callbacks.onProjectileEnemyKilled(projectile, enemy);
      }
      if (this.callbacks.onEnemyDeath) {
        this.callbacks.onEnemyDeath(enemy);
      }
    }

    projectile.registerHit(enemy.id);
  }

  private handleAoeDamage(projectile: Projectile, hitEnemy: Enemy): void {
    const enemies = this.enemyPool.getActive();

    for (const enemy of enemies) {
      if (!enemy.active || enemy.id === hitEnemy.id) continue;

      const dist = distance(
        projectile.x, projectile.y,
        enemy.x, enemy.y
      );

      if (dist <= projectile.aoeRadius) {
        const damageMultiplier = 1 - (dist / projectile.aoeRadius) * 0.5;
        const aoeDamage = Math.floor(projectile.damage * damageMultiplier);

        const dir = normalize(
          enemy.x - projectile.x,
          enemy.y - projectile.y
        );
        const knockbackForce = projectile.knockback * 0.5;

        enemy.takeDamage(
          aoeDamage,
          dir.x * knockbackForce,
          dir.y * knockbackForce
        );

        if (enemy.isDead && this.callbacks.onEnemyDeath) {
          this.callbacks.onEnemyDeath(enemy);
        }
      }
    }

    if (this.callbacks.onExplosion) {
      this.callbacks.onExplosion(
        projectile.x,
        projectile.y,
        projectile.aoeRadius,
        projectile.damage
      );
    }
  }

  private checkPlayerEnemyCollisions(): void {
    if (this.playerDamageCooldown > 0) return;
    if (!this.player.active) return;
    if (this.player.invincible) return;

    const queryRadius = this.player.radius + 50;
    const nearbyEntities = this.spatialGrid.query(
      this.player.x,
      this.player.y,
      queryRadius
    );

    for (const entity of nearbyEntities) {
      if (!(entity instanceof Enemy)) continue;

      const enemy = entity as Enemy;
      if (!enemy.active) continue;

      if (circleCollision(
        this.player.x, this.player.y, this.player.radius,
        enemy.x, enemy.y, enemy.radius
      )) {
        this.handlePlayerEnemyCollision(enemy);
        break;
      }
    }
  }

  private handlePlayerEnemyCollision(enemy: Enemy): void {
    if (this.player.invincible || this.player.isDashing) return;

    const damage = enemy.damage;
    const playerKnockbackForce = 200;
    const dir = normalize(
      this.player.x - enemy.x,
      this.player.y - enemy.y
    );

    this.player.takeDamage(
      damage,
      dir.x * playerKnockbackForce,
      dir.y * playerKnockbackForce
    );

    this.playerDamageCooldown = this.playerDamageCooldownMax;

    if (this.callbacks.onPlayerEnemyCollision) {
      this.callbacks.onPlayerEnemyCollision(this.player, enemy);
    }
  }

  private checkPlayerPickupCollisions(): void {
    if (!this.player.active) return;

    const pickupRange = this.player.currentStats.pickupRange || 50;
    const queryRadius = this.player.radius + pickupRange + 20;
    const nearbyEntities = this.spatialGrid.query(
      this.player.x,
      this.player.y,
      queryRadius
    );

    for (const entity of nearbyEntities) {
      if (!(entity instanceof Pickup)) continue;

      const pickup = entity as Pickup;
      if (!pickup.active) continue;

      const dist = distance(
        this.player.x, this.player.y,
        pickup.x, pickup.y
      );

      if (dist < this.player.radius + pickup.radius) {
        this.handlePickupCollection(pickup);
      }
    }
  }

  private handlePickupCollection(pickup: Pickup): void {
    const value = pickup.collect();

    switch (pickup.type) {
      case 'exp':
        this.player.addExp(value);
        break;
      case 'gold':
        this.player.addGold(value);
        break;
      case 'health':
        this.player.heal(value);
        break;
      case 'chest':
        break;
    }

    if (this.callbacks.onPickupCollected) {
      this.callbacks.onPickupCollected(pickup, pickup.type, value);
    }
  }

  getSpatialGrid(): SpatialGrid {
    return this.spatialGrid;
  }

  setPlayerDamageCooldown(cooldown: number): void {
    this.playerDamageCooldownMax = cooldown;
  }

  getPlayerDamageCooldown(): number {
    return this.playerDamageCooldownMax;
  }

  checkLineOfSight(
    x1: number, y1: number,
    x2: number, y2: number,
    ignoreIds?: Set<number>
  ): boolean {
    const enemies = this.enemyPool.getActive();
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.sqrt(dx * dx + dy * dy);

    if (length === 0) return true;

    const dirX = dx / length;
    const dirY = dy / length;

    for (const enemy of enemies) {
      if (!enemy.active) continue;
      if (ignoreIds && ignoreIds.has(enemy.id)) continue;

      const t = ((enemy.x - x1) * dirX + (enemy.y - y1) * dirY);
      if (t < 0 || t > length) continue;

      const closestX = x1 + dirX * t;
      const closestY = y1 + dirY * t;
      const dist = distance(closestX, closestY, enemy.x, enemy.y);

      if (dist < enemy.radius) {
        return false;
      }
    }

    return true;
  }

  getEnemiesInRadius(x: number, y: number, radius: number): Enemy[] {
    const result: Enemy[] = [];
    const nearby = this.spatialGrid.query(x, y, radius);

    for (const entity of nearby) {
      if (entity instanceof Enemy && entity.active) {
        const dist = distance(x, y, entity.x, entity.y);
        if (dist <= radius) {
          result.push(entity as Enemy);
        }
      }
    }

    return result;
  }

  getPickupsInRadius(x: number, y: number, radius: number): Pickup[] {
    const result: Pickup[] = [];
    const nearby = this.spatialGrid.query(x, y, radius);

    for (const entity of nearby) {
      if (entity instanceof Pickup && entity.active) {
        const dist = distance(x, y, entity.x, entity.y);
        if (dist <= radius) {
          result.push(entity as Pickup);
        }
      }
    }

    return result;
  }

  clear(): void {
    this.spatialGrid.clear();
    this.playerDamageCooldown = 0;
  }
}
