import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Projectile } from '../entities/Projectile';
import { Pickup } from '../entities/Pickup';
import { Vector2 } from '../types';
import { clamp } from '../utils/math';

export interface Camera {
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
}

export interface MapConfig {
  width: number;
  height: number;
  tileSize: number;
  backgroundColor: string;
  gridColor: string;
  borderColor: string;
}

export class Renderer {
  private canvas: HTMLCanvasElement | null;
  private ctx: CanvasRenderingContext2D;
  private camera: Camera;
  private mapConfig: MapConfig;
  private smoothFollow: boolean = true;
  private followSpeed: number = 5;
  private width: number = 800;
  private height: number = 600;

  constructor(
    canvasOrCtx: HTMLCanvasElement | CanvasRenderingContext2D,
    mapConfig: Partial<MapConfig> = {}
  ) {
    if ('getContext' in canvasOrCtx) {
      this.canvas = canvasOrCtx;
      const ctx = canvasOrCtx.getContext('2d');
      if (!ctx) throw new Error('Failed to get 2D context');
      this.ctx = ctx;
      this.width = canvasOrCtx.width;
      this.height = canvasOrCtx.height;
    } else {
      this.canvas = null;
      this.ctx = canvasOrCtx;
      this.width = 800;
      this.height = 600;
    }

    this.camera = {
      x: 0,
      y: 0,
      width: this.width,
      height: this.height,
      zoom: 1
    };

    this.mapConfig = {
      width: 4000,
      height: 4000,
      tileSize: 100,
      backgroundColor: '#1a1a2e',
      gridColor: '#16213e',
      borderColor: '#0f3460',
      ...mapConfig
    };
  }

  setSize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    if (this.canvas) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.camera.width = width;
    this.camera.height = height;
  }

  setCanvasSize(width: number, height: number): void {
    this.setSize(width, height);
  }

  setZoom(zoom: number): void {
    this.camera.zoom = clamp(zoom, 0.5, 2);
  }

  setCameraPosition(x: number, y: number): void {
    this.camera.x = x;
    this.camera.y = y;
    
    const halfViewW = this.camera.width / (2 * this.camera.zoom);
    const halfViewH = this.camera.height / (2 * this.camera.zoom);
    
    this.camera.x = clamp(
      this.camera.x,
      halfViewW,
      this.mapConfig.width - halfViewW
    );
    this.camera.y = clamp(
      this.camera.y,
      halfViewH,
      this.mapConfig.height - halfViewH
    );
  }

  getCamera(): Camera {
    return { ...this.camera };
  }

  getMapConfig(): MapConfig {
    return { ...this.mapConfig };
  }

  updateCamera(dt: number, targetX: number, targetY: number): void {
    const targetCamX = targetX;
    const targetCamY = targetY;

    if (this.smoothFollow) {
      const lerpFactor = 1 - Math.exp(-this.followSpeed * dt);
      this.camera.x += (targetCamX - this.camera.x) * lerpFactor;
      this.camera.y += (targetCamY - this.camera.y) * lerpFactor;
    } else {
      this.camera.x = targetCamX;
      this.camera.y = targetCamY;
    }

    const halfViewW = this.camera.width / (2 * this.camera.zoom);
    const halfViewH = this.camera.height / (2 * this.camera.zoom);

    this.camera.x = clamp(
      this.camera.x,
      halfViewW,
      this.mapConfig.width - halfViewW
    );
    this.camera.y = clamp(
      this.camera.y,
      halfViewH,
      this.mapConfig.height - halfViewH
    );
  }

  worldToScreen(worldX: number, worldY: number): Vector2 {
    const screenX = (worldX - this.camera.x) * this.camera.zoom + this.camera.width / 2;
    const screenY = (worldY - this.camera.y) * this.camera.zoom + this.camera.height / 2;
    return { x: screenX, y: screenY };
  }

  screenToWorld(screenX: number, screenY: number): Vector2 {
    const worldX = (screenX - this.camera.width / 2) / this.camera.zoom + this.camera.x;
    const worldY = (screenY - this.camera.height / 2) / this.camera.zoom + this.camera.y;
    return { x: worldX, y: worldY };
  }

  isInView(worldX: number, worldY: number, radius: number): boolean {
    const halfViewW = this.camera.width / (2 * this.camera.zoom) + radius;
    const halfViewH = this.camera.height / (2 * this.camera.zoom) + radius;
    return (
      worldX >= this.camera.x - halfViewW &&
      worldX <= this.camera.x + halfViewW &&
      worldY >= this.camera.y - halfViewH &&
      worldY <= this.camera.y + halfViewH
    );
  }

  clear(): void {
    this.ctx.fillStyle = this.mapConfig.backgroundColor;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  renderMap(): void {
    const { tileSize, width, height, gridColor, borderColor } = this.mapConfig;
    const { zoom } = this.camera;

    const halfViewW = this.camera.width / (2 * zoom);
    const halfViewH = this.camera.height / (2 * zoom);
    const viewLeft = this.camera.x - halfViewW;
    const viewRight = this.camera.x + halfViewW;
    const viewTop = this.camera.y - halfViewH;
    const viewBottom = this.camera.y + halfViewH;

    const startTileX = Math.max(0, Math.floor(viewLeft / tileSize));
    const endTileX = Math.min(Math.ceil(width / tileSize), Math.ceil(viewRight / tileSize));
    const startTileY = Math.max(0, Math.floor(viewTop / tileSize));
    const endTileY = Math.min(Math.ceil(height / tileSize), Math.ceil(viewBottom / tileSize));

    this.ctx.strokeStyle = gridColor;
    this.ctx.lineWidth = 1 / zoom;

    this.ctx.beginPath();
    for (let tx = startTileX; tx <= endTileX; tx++) {
      const x = tx * tileSize;
      const screenPos = this.worldToScreen(x, 0);
      this.ctx.moveTo(screenPos.x, 0);
      this.ctx.lineTo(screenPos.x, this.height);
    }
    for (let ty = startTileY; ty <= endTileY; ty++) {
      const y = ty * tileSize;
      const screenPos = this.worldToScreen(0, y);
      this.ctx.moveTo(0, screenPos.y);
      this.ctx.lineTo(this.width, screenPos.y);
    }
    this.ctx.stroke();

    const borderWidth = 4 / zoom;
    this.ctx.strokeStyle = borderColor;
    this.ctx.lineWidth = borderWidth;
    const topLeft = this.worldToScreen(0, 0);
    const bottomRight = this.worldToScreen(width, height);
    this.ctx.strokeRect(
      topLeft.x - borderWidth / 2,
      topLeft.y - borderWidth / 2,
      bottomRight.x - topLeft.x + borderWidth,
      bottomRight.y - topLeft.y + borderWidth
    );
  }

  renderPlayer(player: Player): void {
    if (!player.active) return;
    if (!this.isInView(player.x, player.y, player.radius * 2)) return;

    const screenPos = this.worldToScreen(player.x, player.y);
    const radius = player.radius * this.camera.zoom;

    if (player.isDashing) {
      this.ctx.globalAlpha = 0.5;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(screenPos.x, screenPos.y, radius * 1.2, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.globalAlpha = 1;
    }

    if (player.invincible && !player.isDashing) {
      const flash = Math.sin(Date.now() * 0.02) > 0 ? 1 : 0.5;
      this.ctx.globalAlpha = flash;
    }

    const gradient = this.ctx.createRadialGradient(
      screenPos.x, screenPos.y, 0,
      screenPos.x, screenPos.y, radius
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.3, '#87ceeb');
    gradient.addColorStop(1, '#4169e1');

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(screenPos.x, screenPos.y, radius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#1e3a5f';
    this.ctx.lineWidth = 2 * this.camera.zoom;
    this.ctx.stroke();

    const facingLength = radius * 0.8;
    const facingEndX = screenPos.x + player.facing.x * facingLength;
    const facingEndY = screenPos.y + player.facing.y * facingLength;
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 3 * this.camera.zoom;
    this.ctx.lineCap = 'round';
    this.ctx.beginPath();
    this.ctx.moveTo(screenPos.x, screenPos.y);
    this.ctx.lineTo(facingEndX, facingEndY);
    this.ctx.stroke();

    this.ctx.globalAlpha = 1;

    if (player.maxHp > 0) {
      const hpBarWidth = radius * 2;
      const hpBarHeight = 4 * this.camera.zoom;
      const hpBarY = screenPos.y - radius - 10 * this.camera.zoom;

      this.ctx.fillStyle = '#333';
      this.ctx.fillRect(screenPos.x - hpBarWidth / 2, hpBarY, hpBarWidth, hpBarHeight);

      const hpPercent = player.hp / player.maxHp;
      const hpColor = hpPercent > 0.5 ? '#2ecc71' : hpPercent > 0.25 ? '#f1c40f' : '#e74c3c';
      this.ctx.fillStyle = hpColor;
      this.ctx.fillRect(screenPos.x - hpBarWidth / 2, hpBarY, hpBarWidth * hpPercent, hpBarHeight);
    }
  }

  renderEnemies(enemies: Enemy[]): void {
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (!enemy.active) continue;
      if (!this.isInView(enemy.x, enemy.y, enemy.radius * 2)) continue;

      const screenPos = this.worldToScreen(enemy.x, enemy.y);
      const radius = enemy.radius * this.camera.zoom;

      if (enemy.lastHitTime > 0) {
        this.ctx.globalAlpha = 0.7 + Math.sin(Date.now() * 0.05) * 0.3;
      }

      if (enemy.isBoss) {
        const gradient = this.ctx.createRadialGradient(
          screenPos.x, screenPos.y, 0,
          screenPos.x, screenPos.y, radius * 1.5
        );
        gradient.addColorStop(0, enemy.color);
        gradient.addColorStop(0.7, enemy.color);
        gradient.addColorStop(1, 'transparent');
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(screenPos.x, screenPos.y, radius * 1.5, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.fillStyle = enemy.color;
      this.ctx.beginPath();
      this.ctx.arc(screenPos.x, screenPos.y, radius, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.strokeStyle = '#000';
      this.ctx.lineWidth = 2 * this.camera.zoom;
      this.ctx.stroke();

      if (enemy.isElite) {
        this.ctx.strokeStyle = '#ffd700';
        this.ctx.lineWidth = 3 * this.camera.zoom;
        this.ctx.beginPath();
        this.ctx.arc(screenPos.x, screenPos.y, radius + 4 * this.camera.zoom, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      if (enemy.isBoss) {
        this.ctx.strokeStyle = '#ff0000';
        this.ctx.lineWidth = 4 * this.camera.zoom;
        this.ctx.beginPath();
        this.ctx.arc(screenPos.x, screenPos.y, radius + 6 * this.camera.zoom, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      this.ctx.globalAlpha = 1;

      if (enemy.maxHp > 0 && (enemy.hp < enemy.maxHp || enemy.isBoss || enemy.isElite)) {
        const hpBarWidth = radius * 2;
        const hpBarHeight = (enemy.isBoss ? 8 : 4) * this.camera.zoom;
        const hpBarY = screenPos.y - radius - 8 * this.camera.zoom;

        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(screenPos.x - hpBarWidth / 2, hpBarY, hpBarWidth, hpBarHeight);

        const hpPercent = enemy.hp / enemy.maxHp;
        const hpColor = enemy.isBoss ? '#e74c3c' : hpPercent > 0.5 ? '#2ecc71' : hpPercent > 0.25 ? '#f1c40f' : '#e74c3c';
        this.ctx.fillStyle = hpColor;
        this.ctx.fillRect(screenPos.x - hpBarWidth / 2, hpBarY, hpBarWidth * hpPercent, hpBarHeight);
      }

      if (enemy.dotEffects.length > 0) {
        for (let j = 0; j < enemy.dotEffects.length; j++) {
          const dot = enemy.dotEffects[j];
          let dotColor = '#ff6600';
          if (dot.type === 'poison') dotColor = '#00ff00';
          if (dot.type === 'freeze') dotColor = '#00ffff';

          const angle = (j / enemy.dotEffects.length) * Math.PI * 2 + Date.now() * 0.003;
          const dotRadius = radius + 6 * this.camera.zoom;
          const dotX = screenPos.x + Math.cos(angle) * dotRadius;
          const dotY = screenPos.y + Math.sin(angle) * dotRadius;

          this.ctx.fillStyle = dotColor;
          this.ctx.beginPath();
          this.ctx.arc(dotX, dotY, 3 * this.camera.zoom, 0, Math.PI * 2);
          this.ctx.fill();
        }
      }
    }
  }

  renderProjectiles(projectiles: Projectile[]): void {
    for (let i = 0; i < projectiles.length; i++) {
      const proj = projectiles[i];
      if (!proj.active) continue;
      if (!this.isInView(proj.x, proj.y, proj.radius * 2)) continue;

      const screenPos = this.worldToScreen(proj.x, proj.y);
      const radius = proj.radius * this.camera.zoom;

      const trailLength = radius * 3;
      const angle = Math.atan2(proj.vy, proj.vx);
      const trailX = screenPos.x - Math.cos(angle) * trailLength;
      const trailY = screenPos.y - Math.sin(angle) * trailLength;

      const gradient = this.ctx.createLinearGradient(trailX, trailY, screenPos.x, screenPos.y);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(1, proj.color);

      this.ctx.strokeStyle = gradient;
      this.ctx.lineWidth = radius * 1.5;
      this.ctx.lineCap = 'round';
      this.ctx.beginPath();
      this.ctx.moveTo(trailX, trailY);
      this.ctx.lineTo(screenPos.x, screenPos.y);
      this.ctx.stroke();

      this.ctx.fillStyle = proj.color;
      this.ctx.beginPath();
      this.ctx.arc(screenPos.x, screenPos.y, radius, 0, Math.PI * 2);
      this.ctx.fill();

      if (proj.isCrit) {
        this.ctx.strokeStyle = '#ffff00';
        this.ctx.lineWidth = 2 * this.camera.zoom;
        this.ctx.beginPath();
        this.ctx.arc(screenPos.x, screenPos.y, radius * 1.5, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      if (proj.isAoe && proj.aoeRadius > 0) {
        const aoeScreenRadius = proj.aoeRadius * this.camera.zoom;
        this.ctx.strokeStyle = proj.color;
        this.ctx.globalAlpha = 0.3;
        this.ctx.lineWidth = 2 * this.camera.zoom;
        this.ctx.beginPath();
        this.ctx.arc(screenPos.x, screenPos.y, aoeScreenRadius, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.globalAlpha = 1;
      }
    }
  }

  renderPickups(pickups: Pickup[]): void {
    for (let i = 0; i < pickups.length; i++) {
      const pickup = pickups[i];
      if (!pickup.active) continue;
      if (!this.isInView(pickup.x, pickup.y, pickup.radius * 2)) continue;

      const bobY = pickup.getBobY();
      const screenPos = this.worldToScreen(pickup.x, bobY);
      const radius = pickup.radius * this.camera.zoom;

      const glowGradient = this.ctx.createRadialGradient(
        screenPos.x, screenPos.y, 0,
        screenPos.x, screenPos.y, radius * 2
      );
      glowGradient.addColorStop(0, pickup.color);
      glowGradient.addColorStop(0.5, pickup.color + '80');
      glowGradient.addColorStop(1, 'transparent');

      this.ctx.fillStyle = glowGradient;
      this.ctx.beginPath();
      this.ctx.arc(screenPos.x, screenPos.y, radius * 2, 0, Math.PI * 2);
      this.ctx.fill();

      switch (pickup.type) {
        case 'exp':
          this.renderExpGem(screenPos.x, screenPos.y, radius, pickup.color);
          break;
        case 'gold':
          this.renderGoldCoin(screenPos.x, screenPos.y, radius, pickup.color);
          break;
        case 'chest':
          this.renderChest(screenPos.x, screenPos.y, radius, pickup.color);
          break;
        case 'health':
          this.renderHealthPotion(screenPos.x, screenPos.y, radius, pickup.color);
          break;
      }
    }
  }

  private renderExpGem(x: number, y: number, radius: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y - radius);
    this.ctx.lineTo(x + radius * 0.7, y);
    this.ctx.lineTo(x, y + radius);
    this.ctx.lineTo(x - radius * 0.7, y);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.fillStyle = '#ffffff';
    this.ctx.globalAlpha = 0.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y - radius * 0.8);
    this.ctx.lineTo(x + radius * 0.3, y - radius * 0.2);
    this.ctx.lineTo(x, y);
    this.ctx.lineTo(x - radius * 0.3, y - radius * 0.2);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }

  private renderGoldCoin(x: number, y: number, radius: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#b8860b';
    this.ctx.lineWidth = 2 * this.camera.zoom;
    this.ctx.stroke();

    this.ctx.fillStyle = '#b8860b';
    this.ctx.font = `bold ${radius}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('$', x, y);
  }

  private renderChest(x: number, y: number, radius: number, color: string): void {
    const w = radius * 2;
    const h = radius * 1.5;

    this.ctx.fillStyle = color;
    this.ctx.fillRect(x - w / 2, y - h / 2, w, h);

    this.ctx.fillStyle = '#daa520';
    this.ctx.fillRect(x - w / 2, y - h / 2, w, h * 0.4);

    this.ctx.fillStyle = '#ffd700';
    this.ctx.fillRect(x - radius * 0.15, y - radius * 0.1, radius * 0.3, radius * 0.3);

    this.ctx.strokeStyle = '#5c3317';
    this.ctx.lineWidth = 2 * this.camera.zoom;
    this.ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  }

  private renderHealthPotion(x: number, y: number, radius: number, color: string): void {
    const bottleW = radius * 1.2;
    const bottleH = radius * 1.8;

    this.ctx.fillStyle = '#ddd';
    this.ctx.fillRect(x - bottleW * 0.3, y - bottleH / 2 - radius * 0.4, bottleW * 0.6, radius * 0.4);

    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.roundRect(x - bottleW / 2, y - bottleH / 2, bottleW, bottleH, radius * 0.3);
    this.ctx.fill();

    this.ctx.fillStyle = '#ffffff';
    this.ctx.globalAlpha = 0.4;
    this.ctx.fillRect(x - bottleW * 0.3, y - bottleH * 0.3, bottleW * 0.25, bottleH * 0.4);
    this.ctx.globalAlpha = 1;

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = `bold ${radius * 0.8}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('+', x, y);
  }

  renderPickupRange(player: Player): void {
    if (!player.active) return;

    const screenPos = this.worldToScreen(player.x, player.y);
    const rangeRadius = player.currentStats.pickupRange * this.camera.zoom;

    this.ctx.strokeStyle = '#00ff88';
    this.ctx.globalAlpha = 0.2;
    this.ctx.lineWidth = 2 * this.camera.zoom;
    this.ctx.setLineDash([10 * this.camera.zoom, 10 * this.camera.zoom]);
    this.ctx.beginPath();
    this.ctx.arc(screenPos.x, screenPos.y, rangeRadius, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    this.ctx.globalAlpha = 1;
  }

  begin(): void {
    this.clear();
  }

  end(): void {
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  render(
    player: Player,
    enemies: Enemy[],
    projectiles: Projectile[],
    pickups: Pickup[],
    weapons: any[],
    particles: any[],
    gameTime: number,
    gameStats: any
  ): void {
    this.updateCamera(0.016, player.x, player.y);
    
    this.clear();
    this.renderMap();
    this.renderPickups(pickups);
    this.renderEnemies(enemies);
    this.renderProjectiles(projectiles);
    this.renderPlayer(player);
    this.renderParticles(particles);
  }

  private renderParticles(particles: any[]): void {
    for (const particle of particles) {
      if (!particle.active) continue;
      if (!this.isInView(particle.x, particle.y, particle.size * 2)) continue;

      const screenPos = this.worldToScreen(particle.x, particle.y);
      const size = particle.size * this.camera.zoom;

      this.ctx.globalAlpha = particle.alpha;
      this.ctx.fillStyle = particle.color;
      this.ctx.beginPath();
      this.ctx.arc(screenPos.x, screenPos.y, size, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }
}
