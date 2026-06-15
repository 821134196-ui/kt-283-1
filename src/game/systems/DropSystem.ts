import { ObjectPool } from '../core/ObjectPool';
import { Pickup } from '../entities/Pickup';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { PickupType } from '../types';
import { distance } from '../utils/math';

interface DropConfig {
  type: PickupType;
  value: number;
  color: string;
  chance: number;
}

export class DropSystem {
  private pickupPool: ObjectPool<Pickup>;
  private pickups: Pickup[] = [];
  private magnetRangeMultiplier: number = 1;

  constructor(initialPoolSize: number = 50, maxPoolSize: number = 500) {
    this.pickupPool = new ObjectPool<Pickup>(
      () => new Pickup(),
      initialPoolSize,
      maxPoolSize
    );
  }

  spawnDrop(
    x: number,
    y: number,
    type: PickupType,
    value: number,
    color: string
  ): void {
    const pickup = this.pickupPool.acquire();
    pickup.init(x, y, type, value, color);
    this.pickups.push(pickup);
  }

  spawnExp(x: number, y: number, amount: number): void {
    const gemValue = 1;
    const gemCount = Math.max(1, Math.floor(amount / gemValue));
    const spread = 20;

    for (let i = 0; i < gemCount; i++) {
      const offsetX = (Math.random() - 0.5) * spread;
      const offsetY = (Math.random() - 0.5) * spread;
      this.spawnDrop(x + offsetX, y + offsetY, 'exp', gemValue, '#00ff88');
    }
  }

  spawnGold(x: number, y: number, amount: number): void {
    const coinValue = amount > 10 ? 5 : 1;
    const coinCount = Math.max(1, Math.floor(amount / coinValue));
    const spread = 25;

    for (let i = 0; i < coinCount; i++) {
      const offsetX = (Math.random() - 0.5) * spread;
      const offsetY = (Math.random() - 0.5) * spread;
      this.spawnDrop(x + offsetX, y + offsetY, 'gold', coinValue, '#ffd700');
    }
  }

  spawnChest(x: number, y: number): void {
    this.spawnDrop(x, y, 'chest', 1, '#8b4513');
  }

  spawnHealth(x: number, y: number, amount: number): void {
    this.spawnDrop(x, y, 'health', amount, '#ff4444');
  }

  handleEnemyDeath(enemy: Enemy): void {
    if (enemy.expDrop > 0) {
      this.spawnExp(enemy.x, enemy.y, enemy.expDrop);
    }

    if (enemy.goldDrop > 0) {
      const goldChance = enemy.isBoss ? 1 : enemy.isElite ? 0.8 : 0.5;
      if (Math.random() < goldChance) {
        this.spawnGold(enemy.x, enemy.y, enemy.goldDrop);
      }
    }

    if (enemy.isBoss) {
      this.spawnChest(enemy.x, enemy.y);
    } else if (enemy.isElite && Math.random() < 0.3) {
      this.spawnChest(enemy.x, enemy.y);
    }

    if (Math.random() < 0.05) {
      const healAmount = Math.floor(enemy.maxHp * 0.1);
      this.spawnHealth(enemy.x, enemy.y, Math.max(5, healAmount));
    }
  }

  update(dt: number, player: Player): {
    expCollected: number;
    goldCollected: number;
    chestsOpened: number;
    healthCollected: number;
  } {
    let expCollected = 0;
    let goldCollected = 0;
    let chestsOpened = 0;
    let healthCollected = 0;

    const pickupRange = player.currentStats.pickupRange * this.magnetRangeMultiplier;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pickup = this.pickups[i];

      if (!pickup.active) {
        this.pickups.splice(i, 1);
        continue;
      }

      pickup.update(dt, player.x, player.y, pickupRange);

      const dist = distance(pickup.x, pickup.y, player.x, player.y);
      const collectRadius = player.radius + pickup.radius;

      if (dist < collectRadius) {
        const value = pickup.collect();

        switch (pickup.type) {
          case 'exp':
            expCollected += value;
            break;
          case 'gold':
            goldCollected += value;
            break;
          case 'chest':
            chestsOpened += 1;
            break;
          case 'health':
            healthCollected += value;
            break;
        }

        this.pickups.splice(i, 1);
      }
    }

    return { expCollected, goldCollected, chestsOpened, healthCollected };
  }

  magnetAll(playerX: number, playerY: number): void {
    for (let i = 0; i < this.pickups.length; i++) {
      const pickup = this.pickups[i];
      if (pickup.active) {
        pickup.isMagnetizing = true;
      }
    }
  }

  getPickups(): Pickup[] {
    return this.pickups.filter(p => p.active);
  }

  getActiveCount(): number {
    return this.pickups.filter(p => p.active).length;
  }

  setMagnetRangeMultiplier(multiplier: number): void {
    this.magnetRangeMultiplier = multiplier;
  }

  clear(): void {
    this.pickupPool.clear();
    this.pickups = [];
  }
}
