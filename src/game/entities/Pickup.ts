import { Entity } from '../core/Entity';
import { PickupType } from '../types';

export class Pickup extends Entity {
  type: PickupType = 'exp';
  value: number = 1;
  color: string = '#00ff00';
  magnetSpeed: number = 300;
  isMagnetizing: boolean = false;
  targetX: number = 0;
  targetY: number = 0;
  bobOffset: number = 0;
  bobSpeed: number = 3;

  reset(): void {
    super.reset();
    this.type = 'exp';
    this.value = 1;
    this.color = '#00ff00';
    this.magnetSpeed = 300;
    this.isMagnetizing = false;
    this.targetX = 0;
    this.targetY = 0;
    this.bobOffset = 0;
    this.bobSpeed = 3;
  }

  init(
    x: number, y: number,
    type: PickupType,
    value: number,
    color: string
  ): void {
    this.x = x;
    this.y = y;
    this.type = type;
    this.value = value;
    this.color = color;
    this.active = true;
    this.isMagnetizing = false;
    this.bobOffset = Math.random() * Math.PI * 2;
    
    if (type === 'exp') {
      this.radius = 8;
      this.magnetSpeed = 400;
    } else if (type === 'gold') {
      this.radius = 10;
      this.magnetSpeed = 350;
    } else if (type === 'health') {
      this.radius = 12;
      this.magnetSpeed = 200;
    } else if (type === 'chest') {
      this.radius = 20;
      this.magnetSpeed = 100;
    }
  }

  update(dt: number, playerX: number, playerY: number, pickupRange: number): void {
    this.bobOffset += this.bobSpeed * dt;
    
    const dx = playerX - this.x;
    const dy = playerY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist < pickupRange || this.isMagnetizing) {
      this.isMagnetizing = true;
      if (dist > 1) {
        const speed = this.magnetSpeed * (1 + (pickupRange - dist) / pickupRange);
        this.vx = (dx / dist) * speed;
        this.vy = (dy / dist) * speed;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }
  }

  collect(): number {
    this.active = false;
    return this.value;
  }

  getBobY(): number {
    return this.y + Math.sin(this.bobOffset) * 3;
  }
}
