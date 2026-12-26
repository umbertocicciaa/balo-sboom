import type { MapDefinition } from '../model/definitions';
import { touchesObstacle } from './collision';
import type { Vec2 } from './vec2';
import { clamp, normalize } from './vec2';

const UNREACHED = 0x7fff;

/**
 * Un'unica ricerca dal giocatore serve a tutti gli zombie: ognuno segue la cella vicina
 * con distanza minore. Si ricalcola solo quando il giocatore cambia cella.
 */
export class FlowField {
  private readonly cols: number;
  private readonly rows: number;
  private readonly distance: Int16Array;
  private readonly queue: Int32Array;
  /** 0 = libera, 1 = stretta (vicina a un ostacolo), 2 = piena */
  private readonly terrain: Uint8Array;
  private targetCell = -1;

  constructor(
    map: MapDefinition,
    private readonly cellSize = 40,
    clearance = 28,
  ) {
    this.cols = Math.ceil(map.width / cellSize);
    this.rows = Math.ceil(map.height / cellSize);
    const n = this.cols * this.rows;
    this.distance = new Int16Array(n).fill(UNREACHED);
    this.queue = new Int32Array(n);
    this.terrain = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const x = this.centerX(i % this.cols);
      const y = this.centerY(Math.floor(i / this.cols));
      this.terrain[i] = !touchesObstacle(map, x, y, clearance) ? 0 : !touchesObstacle(map, x, y, 1) ? 1 : 2;
    }
  }

  setTarget(x: number, y: number): void {
    const start = this.cellAt(x, y);
    if (start === this.targetCell) return;
    this.targetCell = start;
    this.distance.fill(UNREACHED);
    this.distance[start] = 0;
    this.queue[0] = start;
    let tail = 1;
    for (let head = 0; head < tail; head++) {
      const cell = this.queue[head]!;
      const c = cell % this.cols;
      const r = (cell - c) / this.cols;
      if (c > 0) tail = this.visit(cell, cell - 1, tail);
      if (c < this.cols - 1) tail = this.visit(cell, cell + 1, tail);
      if (r > 0) tail = this.visit(cell, cell - this.cols, tail);
      if (r < this.rows - 1) tail = this.visit(cell, cell + this.cols, tail);
    }
  }

  /** Scrive in `out` la direzione unitaria verso il bersaglio; false se non c'è una strada. */
  direction(x: number, y: number, out: Vec2): boolean {
    const cell = this.cellAt(x, y);
    const c = cell % this.cols;
    const r = (cell - c) / this.cols;
    let best = this.distance[cell]!;
    let bc = -1;
    let br = -1;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= this.cols || nr >= this.rows) continue;
        // Niente scorciatoie in diagonale attraverso gli spigoli.
        if (dc !== 0 && dr !== 0 && (this.terrain[r * this.cols + nc] !== 0 || this.terrain[nr * this.cols + c] !== 0)) continue;
        const d = this.distance[nr * this.cols + nc]!;
        if (d < best) {
          best = d;
          bc = nc;
          br = nr;
        }
      }
    }
    if (bc < 0) return false;
    out.x = this.centerX(bc) - x;
    out.y = this.centerY(br) - y;
    normalize(out);
    return true;
  }

  private visit(from: number, to: number, tail: number): number {
    if (this.distance[to] !== UNREACHED) return tail;
    // Le celle strette valgono solo per raggiungere un giocatore appoggiato a un ostacolo.
    if (this.terrain[to] === 2 || (this.terrain[to] === 1 && this.terrain[from] === 0)) return tail;
    this.distance[to] = this.distance[from]! + 1;
    this.queue[tail] = to;
    return tail + 1;
  }

  private cellAt(x: number, y: number): number {
    const c = clamp(Math.floor(x / this.cellSize), 0, this.cols - 1);
    const r = clamp(Math.floor(y / this.cellSize), 0, this.rows - 1);
    return r * this.cols + c;
  }

  private centerX(c: number): number {
    return (c + 0.5) * this.cellSize;
  }

  private centerY(r: number): number {
    return (r + 0.5) * this.cellSize;
  }
}
