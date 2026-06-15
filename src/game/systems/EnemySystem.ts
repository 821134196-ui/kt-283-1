import { ObjectPool } from '../core/ObjectPool';
import { Enemy } from '../entities/Enemy';
import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { Pickup } from '../entities/Pickup';
import { EnemyType, PickupType } from '../types';
import { getEnemyConfig, getEnemyTypesByTier, getEliteTypes, getBossTypes } from '../config/enemies';
import { random } from '../utils/random';
import { distance, normalize, angle } from '../utils/math';

export interface EnemySystemCallbacks {
  onEnemyDeath?: (enemy: Enemy) => void;
  onSpawnProjectile?: (
    x: number, y: number,
    angle: number,
    damage: number,
    speed: number,
    owner: 'player' | 'enemy',
    color: string
  ) => void;
  onSpawnPickup?: (
    x: number, y: number,
    type: PickupType,
    value: number,
    color: string
  ) => void;
  onExplosion?: (x: number, y: number, radius: number, damage: number) => void;
}

export class EnemySystem {
  private pool: ObjectPool<Enemy>;
  private callbacks: EnemySystemCallbacks;
  private player: Player;
  private projectilePool: ObjectPool<Projectile>;
  private pickupPool: ObjectPool<Pickup>;
  private maxEnemies: number;
  private flockingEnabled: boolean = true;
  private separationDistance: number = 40;
  private separationWeight: number = 0.3;

  constructor(
    player: Player,
    projectilePool: ObjectPool<Projectile>,
    pickupPool: ObjectPool<Pickup>,
    callbacks: EnemySystemCallbacks = {},
    maxEnemies: number = 200,
    initialPoolSize: number = 50
  ) {
    this.player = player;
    this.projectilePool = projectilePool;
    this.pickupPool = pickupPool;
    this.callbacks = callbacks;
    this.maxEnemies = maxEnemies;
    this.pool = new ObjectPool<Enemy>(
      () => new Enemy(),
      initialPoolSize,
      maxEnemies
    );
  }

  spawnEnemy(
    type: string,
    x: number,
    y: number,
    difficulty: number = 1
  ): Enemy | null {
    if (this.pool.getActiveCount() >= this.maxEnemies) {
      return null;
    }
    const enemy = this.pool.acquire();
    const config = getEnemyConfig(type, difficulty);
    enemy.init(config, x, y, difficulty);
    return enemy;
  }

  spawnEnemyAroundPlayer(
    type: string,
    playerX: number,
    playerY: number,
    minDistance: number,
    maxDistance: number,
    difficulty: number = 1
  ): Enemy | null {
    const angle = random.range(0, Math.PI * 2);
    const dist = random.range(minDistance, maxDistance);
    const x = playerX + Math.cos(angle) * dist;
    const y = playerY + Math.sin(angle) * dist;
    return this.spawnEnemy(type, x, y, difficulty);
  }

  spawnWave(
    types: string[],
    count: number,
    playerX: number,
    playerY: number,
    minDistance: number,
    maxDistance: number,
    difficulty: number = 1
  ): Enemy[] {
    const spawned: Enemy[] = [];
    for (let i = 0; i < count; i++) {
      const type = random.pick(types);
      const enemy = this.spawnEnemyAroundPlayer(
        type, playerX, playerY, minDistance, maxDistance, difficulty
      );
      if (enemy) {
        spawned.push(enemy);
      }
    }
    return spawned;
  }

  spawnEliteWave(
    count: number,
    playerX: number,
    playerY: number,
    minDistance: number,
    maxDistance: number,
    difficulty: number = 1
  ): Enemy[] {
    const eliteTypes = getEliteTypes();
    return this.spawnWave(
      eliteTypes, count, playerX, playerY, minDistance, maxDistance, difficulty
    );
  }

  spawnBoss(
    bossType: string,
    playerX: number,
    playerY: number,
    spawnDistance: number,
    difficulty: number = 1
  ): Enemy | null {
    const angle = random.range(0, Math.PI * 2);
    const x = playerX + Math.cos(angle) * spawnDistance;
    const y = playerY + Math.sin(angle) * spawnDistance;
    return this.spawnEnemy(bossType, x, y, difficulty);
  }

  update(dt: number): void {
    const activeEnemies = this.pool.getActive();
    const playerX = this.player.x;
    const playerY = this.player.y;

    if (this.flockingEnabled && activeEnemies.length > 1) {
      this.applyFlocking(activeEnemies, playerX, playerY);
    }

    for (let i = activeEnemies.length - 1; i >= 0; i--) {
      const enemy = activeEnemies[i];
      const result = enemy.update(dt, playerX, playerY);

      if (result.shouldAttack && enemy.type === 'ranged') {
        this.handleRangedAttack(enemy);
      }

      if (result.shouldSummon && enemy.type === 'summoner') {
        this.handleSummon(enemy);
      }

      if (enemy.type === 'bomber') {
        const playerDist = distance(enemy.x, enemy.y, playerX, playerY);
        if (enemy.shouldExplode(playerDist)) {
          this.handleExplosion(enemy);
          this.killEnemy(enemy);
          continue;
        }
      }

      if (enemy.isDead) {
        this.killEnemy(enemy);
      }
    }
  }

  private applyFlocking(enemies: Enemy[], playerX: number, playerY: number): void {
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (enemy.isBoss) continue;

      let separationX = 0;
      let separationY = 0;
      let separationCount = 0;

      for (let j = 0; j < enemies.length; j++) {
        if (i === j) continue;
        const other = enemies[j];
        const dist = distance(enemy.x, enemy.y, other.x, other.y);

        if (dist < this.separationDistance && dist > 0) {
          const dx = enemy.x - other.x;
          const dy = enemy.y - other.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          separationX += (dx / len) / dist;
          separationY += (dy / len) / dist;
          separationCount++;
        }
      }

      if (separationCount > 0) {
        const avgSepX = separationX / separationCount;
        const avgSepY = separationY / separationCount;
        const sepLen = Math.sqrt(avgSepX * avgSepX + avgSepY * avgSepY);

        if (sepLen > 0) {
          const separationSpeed = enemy.speed * this.separationWeight;
          enemy.vx += (avgSepX / sepLen) * separationSpeed;
          enemy.vy += (avgSepY / sepLen) * separationSpeed;

          const currentSpeed = Math.sqrt(enemy.vx * enemy.vx + enemy.vy * enemy.vy);
          const maxSpeed = enemy.speed * (1 + this.separationWeight);
          if (currentSpeed > maxSpeed) {
            enemy.vx = (enemy.vx / currentSpeed) * maxSpeed;
            enemy.vy = (enemy.vy / currentSpeed) * maxSpeed;
          }
        }
      }
    }
  }

  private handleRangedAttack(enemy: Enemy): void {
    if (!this.callbacks.onSpawnProjectile) return;

    const dir = normalize(
      this.player.x - enemy.x,
      this.player.y - enemy.y
    );
    const attackAngle = Math.atan2(dir.y, dir.x);

    this.callbacks.onSpawnProjectile(
      enemy.x,
      enemy.y,
      attackAngle,
      enemy.damage,
      200,
      'enemy',
      enemy.color
    );
  }

  private handleSummon(enemy: Enemy): void {
    const summonCount = enemy.isBoss ? 3 : 1;
    const summonType = enemy.summonType;

    for (let i = 0; i < summonCount; i++) {
      const angle = random.range(0, Math.PI * 2);
      const dist = random.range(50, 100);
      const x = enemy.x + Math.cos(angle) * dist;
      const y = enemy.y + Math.sin(angle) * dist;

      this.spawnEnemy(summonType, x, y, 1);
    }
  }

  private handleExplosion(enemy: Enemy): void {
    if (this.callbacks.onExplosion) {
      this.callbacks.onExplosion(
        enemy.x,
        enemy.y,
        enemy.explosionRadius,
        enemy.damage
      );
    }
  }

  killEnemy(enemy: Enemy): void {
    if (!enemy.active) return;

    if (this.callbacks.onEnemyDeath) {
      this.callbacks.onEnemyDeath(enemy);
    }

    if (this.callbacks.onSpawnPickup) {
      this.spawnDeathPickups(enemy);
    }

    this.pool.release(enemy);
  }

  private spawnDeathPickups(enemy: Enemy): void {
    if (!this.callbacks.onSpawnPickup) return;

    if (enemy.expDrop > 0) {
      const expCount = Math.min(Math.ceil(enemy.expDrop / 2), 10);
      const expPerPickup = Math.ceil(enemy.expDrop / expCount);
      for (let i = 0; i < expCount; i++) {
        const offsetX = random.range(-20, 20);
        const offsetY = random.range(-20, 20);
        this.callbacks.onSpawnPickup(
          enemy.x + offsetX,
          enemy.y + offsetY,
          'exp',
          expPerPickup,
          '#00ff88'
        );
      }
    }

    if (enemy.goldDrop > 0) {
      const goldCount = Math.min(Math.ceil(enemy.goldDrop / 5), 5);
      const goldPerPickup = Math.ceil(enemy.goldDrop / goldCount);
      for (let i = 0; i < goldCount; i++) {
        const offsetX = random.range(-15, 15);
        const offsetY = random.range(-15, 15);
        this.callbacks.onSpawnPickup(
          enemy.x + offsetX,
          enemy.y + offsetY,
          'gold',
          goldPerPickup,
          '#ffd700'
        );
      }
    }

    if (enemy.isElite || enemy.isBoss) {
      if (random.chance(enemy.isBoss ? 1 : 0.3)) {
        this.callbacks.onSpawnPickup(
          enemy.x,
          enemy.y,
          'health',
          enemy.isBoss ? 50 : 20,
          '#ff4444'
        );
      }
    }
  }

  getActiveEnemies(): Enemy[] {
    return this.pool.getActive();
  }

  getActiveCount(): number {
    return this.pool.getActiveCount();
  }

  getPool(): ObjectPool<Enemy> {
    return this.pool;
  }

  clear(): void {
    this.pool.clear();
  }

  setFlockingEnabled(enabled: boolean): void {
    this.flockingEnabled = enabled;
  }

  setSeparationDistance(distance: number): void {
    this.separationDistance = distance;
  }

  setSeparationWeight(weight: number): void {
    this.separationWeight = weight;
  }

  forEachActive(callback: (enemy: Enemy) => void): void {
    this.pool.forEachActive(callback);
  }

  getEnemiesInRadius(x: number, y: number, radius: number): Enemy[] {
    const result: Enemy[] = [];
    this.pool.forEachActive(enemy => {
      const dist = distance(enemy.x, enemy.y, x, y);
      if (dist <= radius) {
        result.push(enemy);
      }
    });
    return result;
  }

  getClosestEnemy(x: number, y: number, maxRange?: number): Enemy | null {
    let closest: Enemy | null = null;
    let closestDist = maxRange || Infinity;

    this.pool.forEachActive(enemy => {
      const dist = distance(enemy.x, enemy.y, x, y);
      if (dist < closestDist) {
        closestDist = dist;
        closest = enemy;
      }
    });

    return closest;
  }

  updateFlocking(): void {
    if (!this.flockingEnabled) return;
    const activeEnemies = this.pool.getActive();
    if (activeEnemies.length > 1) {
      this.applyFlocking(activeEnemies, this.player.x, this.player.y);
    }
  }
}
