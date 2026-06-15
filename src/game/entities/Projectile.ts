import { Entity } from '../core/Entity';
import { Vector2 } from '../types';

export type ProjectileOwner = 'player' | 'enemy';

export class Projectile extends Entity {
  vx: number = 0;
  vy: number = 0;
  speed: number = 300;
  damage: number = 10;
  owner: ProjectileOwner = 'player';
  color: string = '#ffffff';
  lifetime: number = 3;
  maxLifetime: number = 3;
  piercing: number = 0;
  hitTargets: Set<number> = new Set();
  isAoe: boolean = false;
  aoeRadius: number = 0;
  knockback: number = 0;
  isCrit: boolean = false;
  dotType?: 'burn' | 'poison';
  dotDamage: number = 0;
  dotDuration: number = 0;

  reset(): void {
    super.reset();
    this.vx = 0;
    this.vy = 0;
    this.speed = 300;
    this.damage = 10;
    this.owner = 'player';
    this.color = '#ffffff';
    this.lifetime = 3;
    this.maxLifetime = 3;
    this.piercing = 0;
    this.hitTargets.clear();
    this.isAoe = false;
    this.aoeRadius = 0;
    this.knockback = 0;
    this.isCrit = false;
    this.dotType = undefined;
    this.dotDamage = 0;
    this.dotDuration = 0;
  }

  init(
    x: number, y: number,
    direction: Vector2,
    damage: number,
    speed: number,
    owner: ProjectileOwner,
    color: string,
    options: {
      lifetime?: number;
      piercing?: number;
      isAoe?: boolean;
      aoeRadius?: number;
      knockback?: number;
      isCrit?: boolean;
      radius?: number;
      dotType?: 'burn' | 'poison';
      dotDamage?: number;
      dotDuration?: number;
    } = {}
  ): void {
    this.x = x;
    this.y = y;
    this.damage = damage;
    this.speed = speed;
    this.owner = owner;
    this.color = color;
    this.vx = direction.x * speed;
    this.vy = direction.y * speed;
    this.maxLifetime = options.lifetime || 3;
    this.lifetime = this.maxLifetime;
    this.piercing = options.piercing || 0;
    this.isAoe = options.isAoe || false;
    this.aoeRadius = options.aoeRadius || 0;
    this.knockback = options.knockback || 0;
    this.isCrit = options.isCrit || false;
    this.radius = options.radius || 6;
    this.dotType = options.dotType;
    this.dotDamage = options.dotDamage || 0;
    this.dotDuration = options.dotDuration || 0;
    this.active = true;
    this.hitTargets.clear();
  }

  update(dt: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.active = false;
    }
  }

  hasHit(targetId: number): boolean {
    return this.hitTargets.has(targetId);
  }

  registerHit(targetId: number): boolean {
    if (this.piercing <= 0) {
      this.active = false;
      return true;
    }
    this.hitTargets.add(targetId);
    this.piercing--;
    return false;
  }
}
