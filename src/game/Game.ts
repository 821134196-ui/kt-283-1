import { Player } from './entities/Player';
import { Enemy } from './entities/Enemy';
import { Projectile } from './entities/Projectile';
import { Pickup } from './entities/Pickup';
import { WeaponInstance } from './entities/WeaponInstance';
import { PassiveInstance } from './types';
import { ObjectPool } from './core/ObjectPool';
import { SpatialGrid } from './core/SpatialGrid';
import { WeaponSystem } from './systems/WeaponSystem';
import { EnemySystem } from './systems/EnemySystem';
import { WaveSystem } from './systems/WaveSystem';
import { LevelUpSystem } from './systems/LevelUpSystem';
import { Renderer } from './render/Renderer';
import { ParticleSystem } from './render/ParticleSystem';
import { CharacterConfig, GameStats, UpgradeOption, WaveEvent } from './types';
import { getCharacterConfig } from './config/characters';
import { WAVE_CONFIG } from './config/waves';

export interface GameCallbacks {
  onGameOver?: (stats: GameStats, time: number, level: number, gold: number) => void;
  onLevelUp?: () => void;
  onEvent?: (event: WaveEvent) => void;
  onStatsUpdate?: (stats: GameStats) => void;
}

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = 800;
  private height: number = 600;

  private player: Player;
  private weaponSystem: WeaponSystem;
  private enemySystem: EnemySystem;
  private waveSystem: WaveSystem;
  private levelUpSystem: LevelUpSystem;
  private renderer: Renderer;
  private particleSystem: ParticleSystem;

  private projectilePool: ObjectPool<Projectile>;
  private pickupPool: ObjectPool<Pickup>;
  private spatialGrid: SpatialGrid;

  private gameTime: number = 0;
  private isPaused: boolean = false;
  private isGameOver: boolean = false;
  private isRunning: boolean = false;
  private lastTime: number = 0;
  private animationFrameId: number = 0;

  private gameStats: GameStats = {
    kills: 0,
    damageDealt: 0,
    damageTaken: 0,
    goldCollected: 0,
    expCollected: 0,
    chestsOpened: 0
  };

  private callbacks: GameCallbacks;
  private pendingLevelUps: number = 0;

  private keys: Set<string> = new Set();
  private characterId: string = 'survivor';

  constructor(canvas: HTMLCanvasElement, callbacks: GameCallbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.callbacks = callbacks;

    this.player = new Player();
    this.projectilePool = new ObjectPool<Projectile>(() => new Projectile(), 50, 500);
    this.pickupPool = new ObjectPool<Pickup>(() => new Pickup(), 50, 300);
    this.spatialGrid = new SpatialGrid(100);

    this.weaponSystem = new WeaponSystem(this.player, { maxProjectiles: 500 });
    this.enemySystem = new EnemySystem(
      this.player,
      this.projectilePool,
      this.pickupPool,
      {
        onEnemyDeath: (enemy) => this.handleEnemyDeath(enemy),
        onExplosion: (x, y, radius, damage) => this.handleExplosion(x, y, radius, damage)
      },
      WAVE_CONFIG.maxEnemies
    );
    this.waveSystem = new WaveSystem(this.enemySystem, this.player, WAVE_CONFIG, {
      onEvent: (event) => this.handleWaveEvent(event),
      onBossSpawn: (bossType) => console.log('Boss spawned:', bossType),
      onEliteWaveStart: (duration) => console.log('Elite wave start:', duration)
    });
    this.levelUpSystem = new LevelUpSystem(this.weaponSystem, this.player);
    this.particleSystem = new ParticleSystem();
    this.renderer = new Renderer(this.ctx);

    this.setupInput();
    this.resize();
  }

  private setupInput(): void {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'Shift') {
        e.preventDefault();
        this.player.dash();
      }
      if (e.key === 'Escape') {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    window.addEventListener('resize', () => this.resize());
  }

  resize(): void {
    const parent = this.canvas.parentElement;
    if (parent) {
      this.width = parent.clientWidth;
      this.height = parent.clientHeight;
    } else {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
    }
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.renderer.setSize(this.width, this.height);
  }

  start(characterId: string = 'survivor'): void {
    this.characterId = characterId;
    const character = getCharacterConfig(characterId);
    if (!character) return;

    this.reset();
    const mapCenter = 2000;
    this.player.init(character, mapCenter, mapCenter);
    this.weaponSystem.addWeapon(character.startWeapon);
    this.renderer.setCameraPosition(mapCenter, mapCenter);
    this.isRunning = true;
    this.lastTime = performance.now();
    this.gameLoop();
  }

  reset(): void {
    this.gameTime = 0;
    this.isPaused = false;
    this.isGameOver = false;
    this.pendingLevelUps = 0;
    this.gameStats = {
      kills: 0,
      damageDealt: 0,
      damageTaken: 0,
      goldCollected: 0,
      expCollected: 0,
      chestsOpened: 0
    };
    this.projectilePool.clear();
    this.pickupPool.clear();
    this.spatialGrid.clear();
    this.waveSystem.reset();
    this.weaponSystem = new WeaponSystem(this.player, { maxProjectiles: 500 });
    this.levelUpSystem = new LevelUpSystem(this.weaponSystem, this.player);
    this.particleSystem.clear();
  }

  private gameLoop = (): void => {
    if (!this.isRunning) return;

    const now = performance.now();
    let dt = (now - this.lastTime) / 1000;
    this.lastTime = now;

    if (dt > 0.1) dt = 0.1;

    if (!this.isPaused && !this.isGameOver) {
      this.update(dt);
    }

    this.render();
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  private update(dt: number): void {
    this.gameTime += dt;

    this.handleInput();
    this.player.update(dt);

    this.waveSystem.update(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.weaponSystem.update(dt);
    this.updatePickups(dt);
    this.updateCollisions();
    this.particleSystem.update(dt);

    if (this.player.hp <= 0 && !this.isGameOver) {
      this.gameOver();
    }
  }

  private handleInput(): void {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    this.player.inputX = dx;
    this.player.inputY = dy;
  }

  private updateEnemies(dt: number): void {
    const activeEnemies = this.enemySystem.getActiveEnemies();
    
    for (const enemy of activeEnemies) {
      const result = enemy.update(dt, this.player.x, this.player.y);
      
      if (result.shouldAttack && enemy.type === 'ranged') {
        const dir = enemy.getDirectionToTarget();
        const proj = this.projectilePool.acquire();
        if (proj) {
          proj.init(
            enemy.x, enemy.y,
            dir,
            enemy.damage,
            200,
            'enemy',
            enemy.color,
            { lifetime: 3, radius: 5 }
          );
        }
      }

      if (result.shouldSummon && enemy.type === 'summoner') {
        for (let i = 0; i < 2; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 50 + Math.random() * 30;
          this.enemySystem.spawnEnemy(
            'chaser_basic',
            enemy.x + Math.cos(angle) * dist,
            enemy.y + Math.sin(angle) * dist,
            this.waveSystem.getDifficulty()
          );
        }
      }

      if (enemy.shouldExplode(enemy.distanceTo(this.player))) {
        this.handleExplosion(enemy.x, enemy.y, enemy.explosionRadius, enemy.damage);
        enemy.hp = 0;
      }
    }

    this.enemySystem.updateFlocking();
  }

  private updateProjectiles(dt: number): void {
    const projectiles = this.projectilePool.getActive();
    for (const proj of projectiles) {
      proj.update(dt);
    }
  }

  private updatePickups(dt: number): void {
    const stats = this.player.getStats();
    const pickups = this.pickupPool.getActive();
    
    for (const pickup of pickups) {
      pickup.update(dt, this.player.x, this.player.y, stats.pickupRange);
    }
  }

  private updateCollisions(): void {
    this.spatialGrid.clear();
    
    const enemies = this.enemySystem.getActiveEnemies();
    for (const enemy of enemies) {
      this.spatialGrid.insert(enemy);
    }

    const playerStats = this.player.getStats();

    const playerEnemies = this.spatialGrid.query(
      this.player.x, this.player.y,
      this.player.radius + 50
    );
    
    for (const entity of playerEnemies) {
      const enemy = entity as Enemy;
      if (!enemy.active) continue;
      
      const dx = this.player.x - enemy.x;
      const dy = this.player.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = this.player.radius + enemy.radius;

      if (dist < minDist) {
        if (!this.player.invincible) {
          const damage = Math.max(1, enemy.damage - playerStats.armor);
          this.player.takeDamage(damage);
          this.gameStats.damageTaken += damage;
          this.player.invincible = true;
          this.player.invincibleTimer = 0.5;

          const pushDist = minDist - dist;
          const pushX = (dx / dist) * pushDist * 0.5;
          const pushY = (dy / dist) * pushDist * 0.5;
          this.player.x += pushX;
          this.player.y += pushY;
        }
      }
    }

    const projectiles = this.projectilePool.getActive();
    for (const proj of projectiles) {
      if (!proj.active || proj.owner !== 'player') continue;

      const nearby = this.spatialGrid.query(proj.x, proj.y, proj.radius + 30);
      for (const entity of nearby) {
        const enemy = entity as Enemy;
        if (!enemy.active) continue;
        if (proj.hasHit(enemy.id)) continue;

        const dx = proj.x - enemy.x;
        const dy = proj.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = proj.radius + enemy.radius;

        if (dist < minDist) {
          const knockbackX = (dx / dist) * proj.knockback;
          const knockbackY = (dy / dist) * proj.knockback;
          const died = enemy.takeDamage(proj.damage, knockbackX, knockbackY);
          
          this.gameStats.damageDealt += proj.damage;

          if (proj.isAoe && proj.aoeRadius > 0) {
            this.particleSystem.spawnExplosion(proj.x, proj.y, proj.aoeRadius, proj.color);
            const aoeEnemies = this.spatialGrid.query(proj.x, proj.y, proj.aoeRadius);
            for (const aoeEntity of aoeEnemies) {
              const aoeEnemy = aoeEntity as Enemy;
              if (aoeEnemy.id !== enemy.id && aoeEnemy.active) {
                const aoeDmg = proj.damage * 0.5;
                aoeEnemy.takeDamage(aoeDmg);
                this.gameStats.damageDealt += aoeDmg;
              }
            }
          } else {
            this.particleSystem.spawnHit(proj.x, proj.y, proj.color);
          }

          if (died) {
            this.handleEnemyDeath(enemy);
          }

          proj.registerHit(enemy.id);
          if (!proj.active) break;
        }
      }
    }

    for (const proj of projectiles) {
      if (!proj.active || proj.owner !== 'enemy') continue;
      
      const dx = proj.x - this.player.x;
      const dy = proj.y - this.player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = proj.radius + this.player.radius;

      if (dist < minDist && !this.player.invincible) {
        const damage = Math.max(1, proj.damage - playerStats.armor);
        this.player.takeDamage(damage);
        this.gameStats.damageTaken += damage;
        this.player.invincible = true;
        this.player.invincibleTimer = 0.3;
        this.particleSystem.spawnHit(proj.x, proj.y, '#ff0000');
        proj.active = false;
      }
    }

    const pickups = this.pickupPool.getActive();
    for (const pickup of pickups) {
      if (!pickup.active) continue;

      const dx = pickup.x - this.player.x;
      const dy = pickup.y - this.player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = pickup.radius + this.player.radius;

      if (dist < minDist) {
        this.handlePickup(pickup);
      }
    }
  }

  private handleEnemyDeath(enemy: Enemy): void {
    this.gameStats.kills++;
    
    if (enemy.isBoss) {
      this.particleSystem.spawnDeathEffect(enemy.x, enemy.y, enemy.color);
    } else {
      this.particleSystem.spawnDeath(enemy.x, enemy.y, enemy.color);
    }

    const expCount = enemy.isBoss ? 10 : (enemy.isElite ? 5 : 1);
    for (let i = 0; i < expCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 30;
      const pickup = this.pickupPool.acquire();
      if (pickup) {
        pickup.init(
          enemy.x + Math.cos(angle) * dist,
          enemy.y + Math.sin(angle) * dist,
          'exp',
          Math.ceil(enemy.expDrop / expCount),
          '#00ff88'
        );
      }
    }

    if (Math.random() < 0.3 || enemy.isElite || enemy.isBoss) {
      const goldCount = enemy.isBoss ? 10 : (enemy.isElite ? 3 : 1);
      for (let i = 0; i < goldCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 25;
        const pickup = this.pickupPool.acquire();
        if (pickup) {
          pickup.init(
            enemy.x + Math.cos(angle) * dist,
            enemy.y + Math.sin(angle) * dist,
            'gold',
            Math.ceil(enemy.goldDrop / goldCount),
            '#ffd700'
          );
        }
      }
    }

    if ((enemy.isElite && Math.random() < 0.5) || (enemy.isBoss && Math.random() < 1)) {
      const pickup = this.pickupPool.acquire();
      if (pickup) {
        pickup.init(enemy.x, enemy.y, 'health', 20, '#ff4444');
      }
    }

    enemy.active = false;
  }

  private handlePickup(pickup: Pickup): void {
    const value = pickup.collect();

    switch (pickup.type) {
      case 'exp':
        this.gameStats.expCollected += value;
        const leveled = this.player.addExp(value);
        if (leveled) {
          this.pendingLevelUps++;
          if (this.callbacks.onLevelUp) {
            this.callbacks.onLevelUp();
          }
        }
        this.particleSystem.spawnPickupEffect(pickup.x, pickup.y, '#00ff88');
        break;
      case 'gold':
        this.player.addGold(value);
        this.gameStats.goldCollected += value;
        this.particleSystem.spawnPickupEffect(pickup.x, pickup.y, '#ffd700');
        break;
      case 'health':
        this.player.heal(value);
        this.particleSystem.spawnPickupEffect(pickup.x, pickup.y, '#ff4444');
        break;
      case 'chest':
        this.gameStats.chestsOpened++;
        this.particleSystem.spawnPickupEffect(pickup.x, pickup.y, '#ff8800');
        break;
    }
  }

  private handleExplosion(x: number, y: number, radius: number, damage: number): void {
    this.particleSystem.spawnExplosion(x, y, radius, '#ff6600');
    
    const dx = this.player.x - x;
    const dy = this.player.y - y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist < radius && !this.player.invincible) {
      const dmgMult = 1 - dist / radius;
      const actualDamage = Math.max(1, damage * dmgMult - this.player.getStats().armor);
      this.player.takeDamage(actualDamage);
      this.gameStats.damageTaken += actualDamage;
      this.player.invincible = true;
      this.player.invincibleTimer = 0.5;
    }
  }

  private handleWaveEvent(event: WaveEvent): void {
    if (this.callbacks.onEvent) {
      this.callbacks.onEvent(event);
    }
  }

  private render(): void {
    const enemies = this.enemySystem.getActiveEnemies();
    const projectiles = this.projectilePool.getActive();
    const pickups = this.pickupPool.getActive();
    const weapons = this.weaponSystem.getWeapons();

    this.renderer.render(
      this.player,
      enemies,
      projectiles,
      pickups,
      weapons,
      this.particleSystem.getParticles(),
      this.gameTime,
      this.gameStats
    );
  }

  togglePause(): void {
    if (this.isGameOver) return;
    this.isPaused = !this.isPaused;
  }

  pause(): void {
    this.isPaused = true;
  }

  resume(): void {
    if (!this.isGameOver) {
      this.isPaused = false;
    }
  }

  private gameOver(): void {
    this.isGameOver = true;
    if (this.callbacks.onGameOver) {
      this.callbacks.onGameOver(
        { ...this.gameStats },
        this.gameTime,
        this.player.level,
        this.player.gold
      );
    }
  }

  stop(): void {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  generateUpgradeOptions(): UpgradeOption[] {
    return this.levelUpSystem.generateUpgradeOptions();
  }

  selectUpgrade(option: UpgradeOption): void {
    this.levelUpSystem.selectUpgrade(option);
    this.player.recalculateStats();
    this.pendingLevelUps--;
  }

  getPendingLevelUps(): number {
    return this.pendingLevelUps;
  }

  getGameTime(): number {
    return this.gameTime;
  }

  getPlayer(): Player {
    return this.player;
  }

  getGameStats(): GameStats {
    return { ...this.gameStats };
  }

  getIsPaused(): boolean {
    return this.isPaused;
  }

  getIsGameOver(): boolean {
    return this.isGameOver;
  }

  getPassives(): PassiveInstance[] {
    return this.levelUpSystem.getPassives();
  }

  getWeapons(): WeaponInstance[] {
    return this.weaponSystem.getWeapons();
  }
}
