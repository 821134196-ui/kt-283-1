import { IEntity, Vector2, DOTEffect } from '../types';
import { distance } from '../utils/math';

let entityIdCounter = 0;

export const generateEntityId = (): number => {
  return ++entityIdCounter;
};

export const resetEntityIdCounter = (): void => {
  entityIdCounter = 0;
};

export abstract class Entity implements IEntity {
  id: number;
  x: number = 0;
  y: number = 0;
  radius: number = 10;
  active: boolean = false;
  vx: number = 0;
  vy: number = 0;

  constructor() {
    this.id = generateEntityId();
  }

  reset(): void {
    this.x = 0;
    this.y = 0;
    this.radius = 10;
    this.active = false;
    this.vx = 0;
    this.vy = 0;
  }

  get position(): Vector2 {
    return { x: this.x, y: this.y };
  }

  distanceTo(other: Entity): number {
    return distance(this.x, this.y, other.x, other.y);
  }

  distanceToPoint(x: number, y: number): number {
    return distance(this.x, this.y, x, y);
  }

  intersects(other: Entity): boolean {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    const dist = dx * dx + dy * dy;
    const r = this.radius + other.radius;
    return dist <= r * r;
  }
}

export abstract class DamageableEntity extends Entity {
  hp: number = 100;
  maxHp: number = 100;
  invincible: boolean = false;
  invincibleTimer: number = 0;
  dotEffects: DOTEffect[] = [];
  knockbackX: number = 0;
  knockbackY: number = 0;
  knockbackDecay: number = 0.9;

  reset(): void {
    super.reset();
    this.hp = 100;
    this.maxHp = 100;
    this.invincible = false;
    this.invincibleTimer = 0;
    this.dotEffects = [];
    this.knockbackX = 0;
    this.knockbackY = 0;
  }

  takeDamage(damage: number, knockbackX: number = 0, knockbackY: number = 0): boolean {
    if (this.invincible || !this.active) return false;
    this.hp -= damage;
    this.knockbackX += knockbackX;
    this.knockbackY += knockbackY;
    return this.hp <= 0;
  }

  heal(amount: number): void {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  addDOTEffect(effect: DOTEffect): void {
    const existing = this.dotEffects.find(d => d.type === effect.type);
    if (existing) {
      existing.remainingTime = Math.max(existing.remainingTime, effect.duration);
      existing.damage = Math.max(existing.damage, effect.damage);
    } else {
      this.dotEffects.push({ ...effect, remainingTime: effect.duration, lastTick: 0 });
    }
  }

  updateDOT(dt: number): number {
    let totalDamage = 0;
    for (let i = this.dotEffects.length - 1; i >= 0; i--) {
      const dot = this.dotEffects[i];
      dot.remainingTime -= dt;
      dot.lastTick += dt;
      if (dot.lastTick >= dot.tickRate) {
        totalDamage += dot.damage;
        dot.lastTick = 0;
      }
      if (dot.remainingTime <= 0) {
        this.dotEffects.splice(i, 1);
      }
    }
    if (totalDamage > 0) {
      this.hp -= totalDamage;
    }
    return totalDamage;
  }

  updateKnockback(dt: number): void {
    this.x += this.knockbackX * dt;
    this.y += this.knockbackY * dt;
    this.knockbackX *= this.knockbackDecay;
    this.knockbackY *= this.knockbackDecay;
    if (Math.abs(this.knockbackX) < 1) this.knockbackX = 0;
    if (Math.abs(this.knockbackY) < 1) this.knockbackY = 0;
  }

  updateInvincibility(dt: number): void {
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
      if (this.invincibleTimer <= 0) {
        this.invincible = false;
      }
    }
  }

  get isDead(): boolean {
    return this.hp <= 0;
  }

  get hpPercent(): number {
    return this.maxHp > 0 ? this.hp / this.maxHp : 0;
  }
}
