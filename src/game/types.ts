export interface Vector2 {
  x: number;
  y: number;
}

export interface Stats {
  maxHp: number;
  moveSpeed: number;
  damage: number;
  attackSpeed: number;
  critRate: number;
  critDamage: number;
  knockback: number;
  range: number;
  projectileCount: number;
  pickupRange: number;
  armor: number;
  dotDamage: number;
  aoeRadius: number;
  cooldownReduction: number;
}

export type StatKey = keyof Stats;

export interface Modifier {
  stat: StatKey;
  value: number;
  type: 'flat' | 'percent' | 'multiplier';
  source: string;
}

export interface IPoolable {
  active: boolean;
  reset(): void;
}

export interface IEntity extends IPoolable {
  id: number;
  x: number;
  y: number;
  radius: number;
}

export type EnemyType = 'chaser' | 'ranged' | 'bomber' | 'summoner' | 'elite' | 'boss';

export interface EnemyConfig {
  type: EnemyType;
  name: string;
  hp: number;
  speed: number;
  damage: number;
  radius: number;
  color: string;
  expDrop: number;
  goldDrop: number;
  attackRange?: number;
  attackCooldown?: number;
  explosionRadius?: number;
  summonInterval?: number;
  summonType?: EnemyType;
  isElite?: boolean;
  isBoss?: boolean;
}

export type WeaponType = 'projectile' | 'melee' | 'aoe' | 'lightning' | 'orbital';

export interface WeaponConfig {
  id: string;
  name: string;
  description: string;
  type: WeaponType;
  baseDamage: number;
  baseCooldown: number;
  baseRange: number;
  projectileSpeed?: number;
  projectileCount?: number;
  color: string;
  maxLevel: number;
  evolution?: WeaponEvolutionConfig;
  levelStats: WeaponLevelStat[];
}

export interface WeaponLevelStat {
  damage?: number;
  cooldown?: number;
  range?: number;
  projectileCount?: number;
  special?: string;
}

export interface WeaponEvolutionConfig {
  requiredPassive: string;
  evolvedWeaponId: string;
  name: string;
  description: string;
}

export interface PassiveConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  maxLevel: number;
  modifiers: PassiveLevelModifier[];
}

export interface PassiveLevelModifier {
  stat: StatKey;
  value: number;
  type: 'flat' | 'percent';
}

export interface CharacterConfig {
  id: string;
  name: string;
  description: string;
  maxHp: number;
  moveSpeed: number;
  damage: number;
  attackSpeed: number;
  startWeapon: string;
  color: string;
  unlocked: boolean;
  unlockCondition?: string;
}

export interface WaveEvent {
  time: number;
  type: 'spawn' | 'boss' | 'elite_wave' | 'chest' | 'announcement';
  enemyType?: string;
  count?: number;
  message?: string;
  duration?: number;
}

export interface WaveConfig {
  baseSpawnRate: number;
  spawnRateIncrease: number;
  maxEnemies: number;
  events: WaveEvent[];
}

export type PickupType = 'exp' | 'gold' | 'chest' | 'health';

export interface PickupConfig {
  type: PickupType;
  value: number;
  radius: number;
  color: string;
  magnetSpeed: number;
}

export type DOTType = 'burn' | 'poison' | 'freeze';

export interface DOTEffect {
  type: DOTType;
  damage: number;
  duration: number;
  tickRate: number;
  remainingTime: number;
  lastTick: number;
}

export interface PlayerState {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  level: number;
  exp: number;
  expToNext: number;
  gold: number;
  invincible: boolean;
  invincibleTimer: number;
  dashCooldown: number;
  dashCooldownMax: number;
  isDashing: boolean;
  dashTimer: number;
  facing: Vector2;
}

export interface WeaponInstance {
  id: string;
  configId: string;
  level: number;
  cooldown: number;
  isEvolved: boolean;
}

export interface PassiveInstance {
  id: string;
  configId: string;
  level: number;
}

export interface GameStats {
  kills: number;
  damageDealt: number;
  damageTaken: number;
  goldCollected: number;
  expCollected: number;
  chestsOpened: number;
}

export interface UpgradeOption {
  type: 'weapon' | 'passive';
  configId: string;
  name: string;
  description: string;
  level: number;
  isNew: boolean;
  isEvolution?: boolean;
}

export interface TalentNodeConfig {
  id: string;
  name: string;
  description: string;
  maxLevel: number;
  costPerLevel: number;
  stat?: StatKey;
  valuePerLevel?: number;
  valueType?: 'flat' | 'percent';
  requires?: string[];
  position: { x: number; y: number };
}

export interface LeaderboardEntry {
  rank: number;
  score: number;
  time: number;
  kills: number;
  level: number;
  character: string;
  date: string;
}

export interface MetaSaveData {
  gold: number;
  unlockedCharacters: string[];
  unlockedWeapons: string[];
  talentNodes: Record<string, number>;
  leaderboard: LeaderboardEntry[];
  highScore: number;
  totalKills: number;
  totalPlayTime: number;
}

export type GameScreen = 'menu' | 'character_select' | 'game' | 'gameover' | 'talent' | 'leaderboard';
