import { IPoolable, Vector2 } from '../types';
import { ObjectPool } from '../core/ObjectPool';
import { randomRange } from '../utils/math';

export type ParticleType = 'explosion' | 'hit' | 'death' | 'deathEffect' | 'trail' | 'pickup';

export interface ParticleConfig {
  type: ParticleType;
  x: number;
  y: number;
  color: string;
  count: number;
  speed: number;
  size: number;
  lifetime: number;
  gravity?: number;
  spread?: number;
}

export class Particle implements IPoolable {
  active: boolean = false;
  x: number = 0;
  y: number = 0;
  vx: number = 0;
  vy: number = 0;
  color: string = '#ffffff';
  size: number = 3;
  startSize: number = 3;
  lifetime: number = 1;
  maxLifetime: number = 1;
  gravity: number = 0;
  type: ParticleType = 'explosion';
  alpha: number = 1;
  rotation: number = 0;
  rotationSpeed: number = 0;

  reset(): void {
    this.active = false;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.color = '#ffffff';
    this.size = 3;
    this.startSize = 3;
    this.lifetime = 1;
    this.maxLifetime = 1;
    this.gravity = 0;
    this.type = 'explosion';
    this.alpha = 1;
    this.rotation = 0;
    this.rotationSpeed = 0;
  }

  init(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: string,
    size: number,
    lifetime: number,
    type: ParticleType,
    gravity: number = 0
  ): void {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.startSize = size;
    this.lifetime = lifetime;
    this.maxLifetime = lifetime;
    this.type = type;
    this.gravity = gravity;
    this.active = true;
    this.alpha = 1;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = randomRange(-5, 5);
  }

  update(dt: number): void {
    if (!this.active) return;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += this.gravity * dt;
    this.rotation += this.rotationSpeed * dt;

    this.lifetime -= dt;
    const lifePercent = this.lifetime / this.maxLifetime;

    this.alpha = lifePercent;

    switch (this.type) {
      case 'explosion':
        this.size = this.startSize * (0.5 + lifePercent * 0.5);
        break;
      case 'hit':
        this.size = this.startSize * lifePercent;
        break;
      case 'death':
        this.size = this.startSize * (1 + (1 - lifePercent) * 0.5);
        this.alpha = lifePercent * 0.8;
        break;
      case 'deathEffect':
        this.size = this.startSize * lifePercent;
        this.alpha = lifePercent;
        break;
      case 'trail':
        this.size = this.startSize * lifePercent * 0.5;
        this.alpha = lifePercent * 0.6;
        break;
      case 'pickup':
        this.size = this.startSize * (0.8 + Math.sin(lifePercent * Math.PI) * 0.4);
        break;
    }

    if (this.lifetime <= 0) {
      this.active = false;
    }
  }
}

export class ParticleSystem {
  private pool: ObjectPool<Particle>;
  private particles: Particle[] = [];

  constructor(initialPoolSize: number = 200, maxPoolSize: number = 2000) {
    this.pool = new ObjectPool<Particle>(
      () => new Particle(),
      initialPoolSize,
      maxPoolSize
    );
  }

  spawn(config: ParticleConfig): void {
    const { type, x, y, color, count, speed, size, lifetime, gravity = 0, spread = Math.PI * 2 } = config;

    for (let i = 0; i < count; i++) {
      const particle = this.pool.acquire();
      const angle = Math.random() * spread - spread / 2;
      const particleSpeed = speed * (0.5 + Math.random() * 0.5);
      const vx = Math.cos(angle) * particleSpeed;
      const vy = Math.sin(angle) * particleSpeed;
      const particleSize = size * (0.6 + Math.random() * 0.8);
      const particleLifetime = lifetime * (0.7 + Math.random() * 0.6);

      particle.init(
        x,
        y,
        vx,
        vy,
        color,
        particleSize,
        particleLifetime,
        type,
        gravity
      );

      this.particles.push(particle);
    }
  }

  spawnExplosion(x: number, y: number, radius: number, color: string): void {
    const size = radius;
    this.spawn({
      type: 'explosion',
      x,
      y,
      color,
      count: Math.floor(size / 2),
      speed: size * 3,
      size: size / 5,
      lifetime: 0.5,
      spread: Math.PI * 2
    });
  }

  spawnHit(x: number, y: number, color: string, count: number = 8): void {
    this.spawn({
      type: 'hit',
      x,
      y,
      color,
      count,
      speed: 150,
      size: 4,
      lifetime: 0.3,
      spread: Math.PI * 2
    });
  }

  spawnDeath(x: number, y: number, color: string, size: number = 20): void {
    this.spawn({
      type: 'death',
      x,
      y,
      color,
      count: Math.floor(size),
      speed: size * 2,
      size: size / 4,
      lifetime: 0.8,
      gravity: 200,
      spread: Math.PI * 2
    });
  }

  spawnDeathEffect(x: number, y: number, color: string): void {
    this.spawn({
      type: 'deathEffect',
      x,
      y,
      color,
      count: 30,
      speed: 80,
      size: 6,
      lifetime: 1.0,
      spread: Math.PI * 2
    });

    this.spawn({
      type: 'deathEffect',
      x,
      y,
      color: '#ffffff',
      count: 10,
      speed: 120,
      size: 8,
      lifetime: 0.6,
      spread: Math.PI * 2
    });
  }

  spawnTrail(x: number, y: number, color: string, size: number = 3): void {
    this.spawn({
      type: 'trail',
      x,
      y,
      color,
      count: 2,
      speed: 20,
      size,
      lifetime: 0.3,
      spread: Math.PI * 2
    });
  }

  spawnPickupEffect(x: number, y: number, color: string): void {
    this.spawn({
      type: 'pickup',
      x,
      y,
      color,
      count: 12,
      speed: 100,
      size: 5,
      lifetime: 0.5,
      spread: Math.PI * 2
    });
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      if (!particle.active) {
        this.particles.splice(i, 1);
        continue;
      }

      particle.update(dt);

      if (!particle.active) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D, camera: { x: number; y: number; width: number; height: number; zoom: number }): void {
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      if (!particle.active) continue;

      const screenX = (particle.x - camera.x) * camera.zoom + camera.width / 2;
      const screenY = (particle.y - camera.y) * camera.zoom + camera.height / 2;
      const screenSize = particle.size * camera.zoom;

      if (
        screenX + screenSize < 0 ||
        screenX - screenSize > camera.width ||
        screenY + screenSize < 0 ||
        screenY - screenSize > camera.height
      ) {
        continue;
      }

      ctx.globalAlpha = particle.alpha;
      ctx.fillStyle = particle.color;

      switch (particle.type) {
        case 'explosion':
        case 'hit':
        case 'pickup':
          const gradient = ctx.createRadialGradient(
            screenX, screenY, 0,
            screenX, screenY, screenSize
          );
          gradient.addColorStop(0, '#ffffff');
          gradient.addColorStop(0.3, particle.color);
          gradient.addColorStop(1, particle.color + '00');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(screenX, screenY, screenSize, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'death':
        case 'deathEffect':
          ctx.beginPath();
          ctx.arc(screenX, screenY, screenSize, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'trail':
          ctx.beginPath();
          ctx.arc(screenX, screenY, screenSize, 0, Math.PI * 2);
          ctx.fill();
          break;

        default:
          ctx.beginPath();
          ctx.arc(screenX, screenY, screenSize, 0, Math.PI * 2);
          ctx.fill();
          break;
      }
    }

    ctx.globalAlpha = 1;
  }

  getActiveCount(): number {
    return this.particles.filter(p => p.active).length;
  }

  getParticles(): Particle[] {
    return this.particles.filter(p => p.active);
  }

  clear(): void {
    this.pool.clear();
    this.particles = [];
  }
}
