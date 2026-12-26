import type { Vec2 } from './vec2';

/** Griglia per trovare i vicini senza confrontare tutti con tutti. Non alloca memoria dopo la creazione. */
export class SpatialGrid<T extends Vec2> {
  private readonly cols: number;
  private readonly rows: number;
  private readonly head: Int32Array;
  private readonly next: Int32Array;
  private items: readonly T[] = [];

  constructor(
    width: number,
    height: number,
    private readonly cellSize: number,
    capacity: number,
  ) {
    this.cols = Math.ceil(width / cellSize);
    this.rows = Math.ceil(height / cellSize);
    this.head = new Int32Array(this.cols * this.rows).fill(-1);
    this.next = new Int32Array(capacity);
  }

  rebuild(items: readonly T[]): void {
    this.items = items;
    this.head.fill(-1);
    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      const cell = this.row(item.y) * this.cols + this.col(item.x);
      this.next[i] = this.head[cell]!;
      this.head[cell] = i;
    }
  }

  /** Visita i candidati nelle celle toccate dal cerchio. `visit` può restituire `true` per fermarsi. */
  query(x: number, y: number, radius: number, visit: (item: T) => boolean | void): void {
    const maxCol = this.col(x + radius);
    const maxRow = this.row(y + radius);
    for (let r = this.row(y - radius); r <= maxRow; r++) {
      for (let c = this.col(x - radius); c <= maxCol; c++) {
        for (let i = this.head[r * this.cols + c]!; i !== -1; i = this.next[i]!) {
          if (visit(this.items[i]!) === true) return;
        }
      }
    }
  }

  private col(x: number): number {
    return Math.max(0, Math.min(this.cols - 1, Math.floor(x / this.cellSize)));
  }

  private row(y: number): number {
    return Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.cellSize)));
  }
}
