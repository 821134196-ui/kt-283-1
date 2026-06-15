import { EnemySystem } from './EnemySystem';
import { Player } from '../entities/Player';
import { WaveConfig, WaveEvent, EnemyType } from '../types';
import { WAVE_CONFIG, getDifficultyMultiplier, getSpawnInterval, getCurrentTier, getEventsForTime } from '../config/waves';
import { getEnemyTypesByTier, getEliteTypes, getBossTypes } from '../config/enemies';
import { random } from '../utils/random';

export interface WaveSystemCallbacks {
  onEvent?: (event: WaveEvent) => void;
  onBossSpawn?: (bossType: string) => void;
  onEliteWaveStart?: (duration: number) => void;
  onEliteWaveEnd?: () => void;
  onDifficultyChange?: (difficulty: number) => void;
}

export class WaveSystem {
  private enemySystem: EnemySystem;
  private player: Player;
  private config: WaveConfig;
  private callbacks: WaveSystemCallbacks;
  private gameTime: number = 0;
  private lastEventTime: number = -1;
  private spawnTimer: number = 0;
  private currentDifficulty: number = 1;
  private currentTier: number = 1;
  private isEliteWaveActive: boolean = false;
  private eliteWaveTimer: number = 0;
  private eliteWaveDuration: number = 0;
  private eliteSpawnTimer: number = 0;
  private isPaused: boolean = false;
  private spawnDistanceMin: number = 400;
  private spawnDistanceMax: number = 600;
  private triggeredEvents: Set<number> = new Set();

  constructor(
    enemySystem: EnemySystem,
    player: Player,
    config: WaveConfig = WAVE_CONFIG,
    callbacks: WaveSystemCallbacks = {}
  ) {
    this.enemySystem = enemySystem;
    this.player = player;
    this.config = config;
    this.callbacks = callbacks;
  }

  reset(): void {
    this.gameTime = 0;
    this.lastEventTime = -1;
    this.spawnTimer = 0;
    this.currentDifficulty = 1;
    this.currentTier = 1;
    this.isEliteWaveActive = false;
    this.eliteWaveTimer = 0;
    this.eliteWaveDuration = 0;
    this.eliteSpawnTimer = 0;
    this.isPaused = false;
    this.triggeredEvents.clear();
  }

  update(dt: number): void {
    if (this.isPaused) return;

    this.gameTime += dt;

    const newDifficulty = getDifficultyMultiplier(this.gameTime);
    if (Math.abs(newDifficulty - this.currentDifficulty) > 0.01) {
      this.currentDifficulty = newDifficulty;
      if (this.callbacks.onDifficultyChange) {
        this.callbacks.onDifficultyChange(this.currentDifficulty);
      }
    }

    const newTier = getCurrentTier(this.gameTime);
    if (newTier !== this.currentTier) {
      this.currentTier = newTier;
    }

    this.processTimelineEvents();

    if (this.isEliteWaveActive) {
      this.updateEliteWave(dt);
    } else {
      this.updateRegularSpawning(dt);
    }
  }

  private processTimelineEvents(): void {
    const events = getEventsForTime(
      this.config.events,
      this.gameTime,
      this.lastEventTime
    );

    for (const event of events) {
      this.handleEvent(event);
    }

    this.lastEventTime = this.gameTime;
  }

  private handleEvent(event: WaveEvent): void {
    const eventIndex = this.config.events.indexOf(event);
    if (this.triggeredEvents.has(eventIndex)) return;
    this.triggeredEvents.add(eventIndex);

    if (this.callbacks.onEvent) {
      this.callbacks.onEvent(event);
    }

    switch (event.type) {
      case 'spawn':
        this.handleSpawnEvent(event);
        break;
      case 'boss':
        this.handleBossEvent(event);
        break;
      case 'elite_wave':
        this.handleEliteWaveEvent(event);
        break;
      case 'chest':
        this.handleChestEvent(event);
        break;
      case 'announcement':
        break;
    }
  }

  private handleSpawnEvent(event: WaveEvent): void {
    if (!event.enemyType || !event.count) return;

    const playerX = this.player.x;
    const playerY = this.player.y;

    for (let i = 0; i < event.count; i++) {
      const delay = i * 0.1;
      setTimeout(() => {
        if (!this.isPaused) {
          this.enemySystem.spawnEnemyAroundPlayer(
            event.enemyType!,
            playerX,
            playerY,
            this.spawnDistanceMin,
            this.spawnDistanceMax,
            this.currentDifficulty
          );
        }
      }, delay * 1000);
    }
  }

  private handleBossEvent(event: WaveEvent): void {
    if (!event.enemyType) return;

    const boss = this.enemySystem.spawnBoss(
      event.enemyType,
      this.player.x,
      this.player.y,
      this.spawnDistanceMax,
      this.currentDifficulty
    );

    if (boss && this.callbacks.onBossSpawn) {
      this.callbacks.onBossSpawn(event.enemyType);
    }
  }

  private handleEliteWaveEvent(event: WaveEvent): void {
    this.isEliteWaveActive = true;
    this.eliteWaveDuration = event.duration || 30;
    this.eliteWaveTimer = this.eliteWaveDuration;
    this.eliteSpawnTimer = 0;

    if (this.callbacks.onEliteWaveStart) {
      this.callbacks.onEliteWaveStart(this.eliteWaveDuration);
    }
  }

  private handleChestEvent(event: WaveEvent): void {
  }

  private updateRegularSpawning(dt: number): void {
    const spawnInterval = getSpawnInterval(
      this.gameTime,
      this.config.baseSpawnRate,
      this.config.spawnRateIncrease
    );

    this.spawnTimer += dt;
    if (this.spawnTimer >= spawnInterval) {
      this.spawnTimer = 0;
      this.spawnRandomEnemy();
    }
  }

  private updateEliteWave(dt: number): void {
    this.eliteWaveTimer -= dt;

    if (this.eliteWaveTimer <= 0) {
      this.endEliteWave();
      return;
    }

    this.eliteSpawnTimer += dt;
    const eliteSpawnInterval = 3;

    if (this.eliteSpawnTimer >= eliteSpawnInterval) {
      this.eliteSpawnTimer = 0;
      this.spawnEliteEnemy();
    }

    const regularSpawnInterval = 0.5;
    this.spawnTimer += dt;
    if (this.spawnTimer >= regularSpawnInterval) {
      this.spawnTimer = 0;
      this.spawnRandomEnemy();
    }
  }

  private spawnRandomEnemy(): void {
    const enemyTypes = getEnemyTypesByTier(this.currentTier);
    if (enemyTypes.length === 0) return;

    const type = random.pick(enemyTypes);
    this.enemySystem.spawnEnemyAroundPlayer(
      type,
      this.player.x,
      this.player.y,
      this.spawnDistanceMin,
      this.spawnDistanceMax,
      this.currentDifficulty
    );
  }

  private spawnEliteEnemy(): void {
    const eliteTypes = getEliteTypes();
    if (eliteTypes.length === 0) return;

    const type = random.pick(eliteTypes);
    this.enemySystem.spawnEnemyAroundPlayer(
      type,
      this.player.x,
      this.player.y,
      this.spawnDistanceMin + 100,
      this.spawnDistanceMax + 100,
      this.currentDifficulty
    );
  }

  private endEliteWave(): void {
    this.isEliteWaveActive = false;
    this.eliteWaveTimer = 0;
    this.eliteWaveDuration = 0;

    if (this.callbacks.onEliteWaveEnd) {
      this.callbacks.onEliteWaveEnd();
    }
  }

  startEliteWave(duration: number = 30): void {
    this.isEliteWaveActive = true;
    this.eliteWaveDuration = duration;
    this.eliteWaveTimer = duration;
    this.eliteSpawnTimer = 0;

    if (this.callbacks.onEliteWaveStart) {
      this.callbacks.onEliteWaveStart(duration);
    }
  }

  spawnBossWave(bossType?: string): void {
    const bossTypes = getBossTypes();
    const type = bossType || random.pick(bossTypes);

    this.enemySystem.spawnBoss(
      type,
      this.player.x,
      this.player.y,
      this.spawnDistanceMax,
      this.currentDifficulty
    );

    if (this.callbacks.onBossSpawn) {
      this.callbacks.onBossSpawn(type);
    }
  }

  getGameTime(): number {
    return this.gameTime;
  }

  getDifficulty(): number {
    return this.currentDifficulty;
  }

  getCurrentTier(): number {
    return this.currentTier;
  }

  getIsEliteWaveActive(): boolean {
    return this.isEliteWaveActive;
  }

  getEliteWaveRemainingTime(): number {
    return Math.max(0, this.eliteWaveTimer);
  }

  getEliteWaveDuration(): number {
    return this.eliteWaveDuration;
  }

  setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  getIsPaused(): boolean {
    return this.isPaused;
  }

  setSpawnDistance(min: number, max: number): void {
    this.spawnDistanceMin = min;
    this.spawnDistanceMax = max;
  }

  getConfig(): WaveConfig {
    return this.config;
  }

  getUpcomingEvents(lookAhead: number = 30): WaveEvent[] {
    return this.config.events.filter(
      e => e.time > this.gameTime && e.time <= this.gameTime + lookAhead
    );
  }

  getNextBossEvent(): WaveEvent | null {
    for (const event of this.config.events) {
      if (event.type === 'boss' && event.time > this.gameTime) {
        return event;
      }
    }
    return null;
  }
}
