import { DamageableEntity } from '../core/Entity';
import { StatsCalculator, createBaseStats } from '../core/Stats';
import { Stats, Vector2, CharacterConfig } from '../types';
import { normalize } from '../utils/math';

export class Player extends DamageableEntity {
  level: number = 1;
  exp: number = 0;
  expToNext: number = 5;
  gold: number = 0;
  dashCooldown: number = 0;
  dashCooldownMax: number = 3.0;
  isDashing: boolean = false;
  dashTimer: number = 0;
  dashDuration: number = 0.2;
  dashSpeedMultiplier: number = 3.5;
  facing: Vector2 = { x: 1, y: 0 };
  statsCalculator: StatsCalculator;
  currentStats: Stats;
  characterId: string = 'survivor';
  inputX: number = 0;
  inputY: number = 0;

  constructor() {
    super();
    this.radius = 15;
    this.statsCalculator = new StatsCalculator(createBaseStats());
    this.currentStats = this.statsCalculator.calculate();
  }

  reset(): void {
    super.reset();
    this.level = 1;
    this.exp = 0;
    this.expToNext = 5;
    this.gold = 0;
    this.dashCooldown = 0;
    this.isDashing = false;
    this.dashTimer = 0;
    this.facing = { x: 1, y: 0 };
    this.characterId = 'survivor';
    this.inputX = 0;
    this.inputY = 0;
    this.statsCalculator = new StatsCalculator(createBaseStats());
    this.currentStats = this.statsCalculator.calculate();
  }

  init(character: CharacterConfig, startX: number, startY: number): void {
    this.active = true;
    this.x = startX;
    this.y = startY;
    this.characterId = character.id;
    const baseStats = createBaseStats();
    baseStats.maxHp = character.maxHp;
    baseStats.moveSpeed = character.moveSpeed;
    baseStats.damage = character.damage;
    baseStats.attackSpeed = character.attackSpeed;
    this.statsCalculator = new StatsCalculator(baseStats);
    this.currentStats = this.statsCalculator.calculate();
    this.maxHp = this.currentStats.maxHp;
    this.hp = this.maxHp;
    this.radius = 15;
  }

  update(dt: number): void {
    let speed = this.currentStats.moveSpeed;
    
    if (this.isDashing) {
      speed *= this.dashSpeedMultiplier;
      this.dashTimer -= dt;
      if (this.dashTimer <= 0) {
        this.isDashing = false;
        this.invincible = false;
      }
    }

    if (this.dashCooldown > 0) {
      this.dashCooldown -= dt;
    }

    const moveDir = normalize(this.inputX, this.inputY);
    if (moveDir.x !== 0 || moveDir.y !== 0) {
      this.facing = { ...moveDir };
    }

    this.vx = moveDir.x * speed;
    this.vy = moveDir.y * speed;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.updateKnockback(dt);
    this.updateInvincibility(dt);
    this.updateDOT(dt);
  }

  dash(): void {
    if (this.dashCooldown > 0 || this.isDashing) return;
    this.isDashing = true;
    this.dashTimer = this.dashDuration;
    this.dashCooldown = this.dashCooldownMax;
    this.invincible = true;
    this.invincibleTimer = this.dashDuration;
  }

  addExp(amount: number): boolean {
    this.exp += amount;
    let leveledUp = false;
    while (this.exp >= this.expToNext) {
      this.exp -= this.expToNext;
      this.level++;
      this.expToNext = Math.floor(this.expToNext * 1.2 + 2);
      leveledUp = true;
    }
    return leveledUp;
  }

  addGold(amount: number): void {
    this.gold += amount;
  }

  recalculateStats(): void {
    this.currentStats = this.statsCalculator.calculate();
    this.maxHp = this.currentStats.maxHp;
    if (this.hp > this.maxHp) {
      this.hp = this.maxHp;
    }
  }

  getStats(): Stats {
    return this.currentStats;
  }

  getStatsCalculator(): StatsCalculator {
    return this.statsCalculator;
  }
}
