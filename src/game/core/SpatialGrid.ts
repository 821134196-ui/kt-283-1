import { IEntity } from '../types';

interface GridCell {
  entities: IEntity[];
}

export class SpatialGrid {
  private cellSize: number;
  private grid: Map<string, GridCell> = new Map();
  private entityToCell: Map<number, string> = new Map();

  constructor(cellSize: number = 100) {
    this.cellSize = cellSize;
  }

  private getCellKey(x: number, y: number): string {
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    return `${cellX},${cellY}`;
  }

  private getOrCreateCell(key: string): GridCell {
    let cell = this.grid.get(key);
    if (!cell) {
      cell = { entities: [] };
      this.grid.set(key, cell);
    }
    return cell;
  }

  insert(entity: IEntity): void {
    const key = this.getCellKey(entity.x, entity.y);
    const cell = this.getOrCreateCell(key);
    cell.entities.push(entity);
    this.entityToCell.set(entity.id, key);
  }

  remove(entity: IEntity): void {
    const key = this.entityToCell.get(entity.id);
    if (!key) return;
    const cell = this.grid.get(key);
    if (cell) {
      const index = cell.entities.indexOf(entity);
      if (index > -1) {
        cell.entities.splice(index, 1);
      }
    }
    this.entityToCell.delete(entity.id);
  }

  update(entity: IEntity): void {
    const oldKey = this.entityToCell.get(entity.id);
    const newKey = this.getCellKey(entity.x, entity.y);
    if (oldKey !== newKey) {
      this.remove(entity);
      this.insert(entity);
    }
  }

  query(x: number, y: number, radius: number): IEntity[] {
    const results: IEntity[] = [];
    const minCellX = Math.floor((x - radius) / this.cellSize);
    const maxCellX = Math.floor((x + radius) / this.cellSize);
    const minCellY = Math.floor((y - radius) / this.cellSize);
    const maxCellY = Math.floor((y + radius) / this.cellSize);

    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cy = minCellY; cy <= maxCellY; cy++) {
        const key = `${cx},${cy}`;
        const cell = this.grid.get(key);
        if (cell) {
          for (let i = 0; i < cell.entities.length; i++) {
            results.push(cell.entities[i]);
          }
        }
      }
    }
    return results;
  }

  queryAABB(
    minX: number, minY: number,
    maxX: number, maxY: number
  ): IEntity[] {
    const results: IEntity[] = [];
    const minCellX = Math.floor(minX / this.cellSize);
    const maxCellX = Math.floor(maxX / this.cellSize);
    const minCellY = Math.floor(minY / this.cellSize);
    const maxCellY = Math.floor(maxY / this.cellSize);

    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cy = minCellY; cy <= maxCellY; cy++) {
        const key = `${cx},${cy}`;
        const cell = this.grid.get(key);
        if (cell) {
          for (let i = 0; i < cell.entities.length; i++) {
            results.push(cell.entities[i]);
          }
        }
      }
    }
    return results;
  }

  clear(): void {
    this.grid.clear();
    this.entityToCell.clear();
  }

  getCellSize(): number {
    return this.cellSize;
  }
}
