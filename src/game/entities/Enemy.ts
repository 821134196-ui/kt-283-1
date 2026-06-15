import { DamageableEntity } from '../core/Entity';
import { EnemyConfig, EnemyType, Vector2 } from '../types';
import { normalize, distance } from '../utils/math';

export class Enemy extends DamageableEntity {
  type: EnemyType = 'chaser';
  name: string = '';
  config: EnemyConfig | null = null;
  speed: number = 60;
  damage: number = 5;
  expDrop: number = 1;
  goldDrop: number = 1;
  attackCooldown: number = 0;
  attackCooldownMax: number = 2;
  attackRange: number = 200;
  explosionRadius: number = 0;
  summonInterval: number = 5;
  summonTimer: number = 0;
  summonType: EnemyType = 'chaser';
  isElite: boolean = false;
  isBoss: boolean = false;
  color: string = '#ff0000';
  targetX: number = 0;
  targetY: number = 0;
  wanderAngle: number = 0;
  wanderTimer: number = 0;
  aiState: 'chase' | 'flee' | 'wander' | 'attack' = 'chase';
  knockbackResistance: number = 0;
  lastHitTime: number = 0;

  reset(): void {
    super.reset();
    this.type = 'chaser';
    this.name = '';
    this.config = null;
    this.speed = 60;
    this.damage = 5;
    this.expDrop = 1;
    this.goldDrop = 1;
    this.attackCooldown = 0;
    this.attackCooldownMax = 2;
    this.attackRange = 200;
    this.explosionRadius = 0;
    this.summonInterval = 5;
    this.summonTimer = 0;
    this.summonType = 'chaser';
    this.isElite = false;
    this.isBoss = false;
    this.color = '#ff0000';
    this.targetX = 0;
    this.targetY = 0;
    this.wanderAngle = 0;
    this.wanderTimer = 0;
    this.aiState = 'chase';
    this.knockbackResistance = 0;
    this.lastHitTime = 0;
  }

  init(config: EnemyConfig, x: number, y: number, difficulty: number = 1): void {
    this.config = config;
    this.type = config.type;
    this.name = config.name;
    this.maxHp = Math.floor(config.hp * difficulty);
    this.hp = this.maxHp;
    this.speed = config.speed * Math.min(1 + (difficulty - 1) * 0.15, 1.8);
    this.damage = Math.floor(config.damage * difficulty);
    this.radius = config.radius;
    this.color = config.color;
    this.expDrop = Math.floor(config.expDrop * difficulty);
    this.goldDrop = Math.floor(config.goldDrop * difficulty);
    this.attackRange = config.attackRange || 200;
    this.attackCooldownMax = config.attackCooldown || 2;
    this.explosionRadius = config.explosionRadius || 0;
    this.summonInterval = config.summonInterval || 5;
    this.summonType = config.summonType || 'chaser';
    this.isElite = config.isElite || false;
    this.isBoss = config.isBoss || false;
    this.x = x;
    this.y = y;
    this.active = true;
    this.attackCooldown = Math.random() * this.attackCooldownMax;
    this.summonTimer = Math.random() * this.summonInterval;
    
    if (this.isElite) {
      this.knockbackResistance = 0.5;
    } else if (this.isBoss) {
      this.knockbackResistance = 0.9;
    }
  }

  update(dt: number, playerX: number, playerY: number): { shouldSummon: boolean; shouldAttack: boolean } {
    const distToPlayer = distance(this.x, this.y, playerX, playerY);
    this.targetX = playerX;
    this.targetY = playerY;

    let result = { shouldSummon: false, shouldAttack: false };

    if (this.attackCooldown > 0) {
      this.attackCooldown -= dt;
    }

    switch (this.type) {
      case 'chaser':
      case 'elite':
      case 'boss':
        this.updateChase(dt, distToPlayer);
        break;
      case 'ranged':
        result.shouldAttack = this.updateRanged(dt, distToPlayer);
        break;
      case 'bomber':
        this.updateBomber(dt, distToPlayer);
        break;
      case 'summoner':
        result.shouldSummon = this.updateSummoner(dt, distToPlayer);
        break;
    }

    this.updateKnockback(dt);
    this.updateInvincibility(dt);
    this.updateDOT(dt);

    if (this.lastHitTime > 0) {
      this.lastHitTime -= dt;
    }

    return result;
  }

  private updateChase(dt: number, distToPlayer: number): void {
    if (distToPlayer > 1) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      this.vx = (dx / len) * this.speed;
      this.vy = (dy / len) * this.speed;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  private updateRanged(dt: number, distToPlayer: number): boolean {
    let shouldAttack = false;
    const idealRange = this.attackRange * 0.7;
    
    if (distToPlayer < idealRange - 30) {
      const dx = this.x - this.targetX;
      const dy = this.y - this.targetY;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        this.vx = (dx / len) * this.speed * 0.8;
        this.vy = (dy / len) * this.speed * 0.8;
      }
    } else if (distToPlayer > idealRange + 30) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        this.vx = (dx / len) * this.speed * 0.6;
        this.vy = (dy / len) * this.speed * 0.6;
      }
    } else {
      this.vx *= 0.9;
      this.vy *= 0.9;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (distToPlayer <= this.attackRange && this.attackCooldown <= 0) {
      shouldAttack = true;
      this.attackCooldown = this.attackCooldownMax;
    }

    return shouldAttack;
  }

  private updateBomber(dt: number, distToPlayer: number): void {
    if (distToPlayer > 1) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      this.vx = (dx / len) * this.speed;
      this.vy = (dy / len) * this.speed;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  private updateSummoner(dt: number, distToPlayer: number): boolean {
    let shouldSummon = false;

    const preferredDist = 200;
    if (distToPlayer < preferredDist - 50) {
      const dx = this.x - this.targetX;
      const dy = this.y - this.targetY;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        this.vx = (dx / len) * this.speed;
        this.vy = (dy / len) * this.speed;
      }
    } else if (distToPlayer > preferredDist + 50) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        this.vx = (dx / len) * this.speed * 0.5;
        this.vy = (dy / len) * this.speed * 0.5;
      }
    } else {
      this.vx *= 0.95;
      this.vy *= 0.95;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.summonTimer -= dt;
    if (this.summonTimer <= 0) {
      shouldSummon = true;
      this.summonTimer = this.summonInterval;
    }

    return shouldSummon;
  }

  takeDamage(damage: number, knockbackX: number = 0, knockbackY: number = 0): boolean {
    const actualKnockbackX = knockbackX * (1 - this.knockbackResistance);
    const actualKnockbackY = knockbackY * (1 - this.knockbackResistance);
    this.lastHitTime = 0.1;
    return super.takeDamage(damage, actualKnockbackX, actualKnockbackY);
  }

  shouldExplode(playerDist: number): boolean {
    return this.type === 'bomber' && playerDist < this.radius + 20;
  }

  getDirectionToTarget(): Vector2 {
    return normalize(this.targetX - this.x, this.targetY - this.y);
  }
}
