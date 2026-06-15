import { IPoolable } from '../types';

export class ObjectPool<T extends IPoolable> {
  private pool: T[] = [];
  private createFn: () => T;
  private maxSize: number;

  constructor(createFn: () => T, initialSize: number = 10, maxSize: number = 1000) {
    this.createFn = createFn;
    this.maxSize = maxSize;
    for (let i = 0; i < initialSize; i++) {
      const obj = createFn();
      obj.active = false;
      this.pool.push(obj);
    }
  }

  acquire(): T {
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].active) {
        this.pool[i].active = true;
        this.pool[i].reset();
        return this.pool[i];
      }
    }
    if (this.pool.length < this.maxSize) {
      const obj = this.createFn();
      obj.active = true;
      obj.reset();
      this.pool.push(obj);
      return obj;
    }
    const obj = this.pool[0];
    obj.active = true;
    obj.reset();
    return obj;
  }

  release(obj: T): void {
    obj.active = false;
  }

  getActive(): T[] {
    return this.pool.filter(obj => obj.active);
  }

  getActiveCount(): number {
    let count = 0;
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].active) count++;
    }
    return count;
  }

  forEachActive(callback: (obj: T) => void): void {
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].active) {
        callback(this.pool[i]);
      }
    }
  }

  clear(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].active = false;
    }
  }

  getPoolSize(): number {
    return this.pool.length;
  }
}
