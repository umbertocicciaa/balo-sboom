import type { MapDefinition } from '../model/definitions';
import { hasClearPath, isFree } from './collision';
import type { Vec2 } from '../../math/vec2';
import { clamp, normalize } from '../../math/vec2';

const UNREACHED = 0x7fff;
/** Distanza delle celle da cui il bersaglio si raggiunge in linea retta. */
const IN_SIGHT = 1;
const SIGHT_CELLS = 3;
/** Quanto dev'essere libera la linea verso il bersaglio: da vicino basta poco, poi si scivola sull'ostacolo. */
export const SIGHT_CLEARANCE = 10;
/** Entro questa distanza chi ha la linea libera può andare dritto. */
export const SIGHT_RANGE = 200;

/**
 * Un'unica ricerca dal giocatore serve a tutti gli zombie: ognuno segue la cella vicina
 * con distanza minore. Si ricalcola solo quando il giocatore cambia cella.
 */
export class FlowField {
  private readonly cols: number;
  private readonly rows: number;
  private readonly distance: Int16Array;
  private readonly queue: Int32Array;
  /** 1 = troppo vicina a un ostacolo o al bordo: uno zombie grosso non ne raggiungerebbe il centro. */
  private readonly blocked: Uint8Array;
  private targetCell = -1;

  constructor(
    private readonly map: MapDefinition,
    private readonly cellSize = 40,
    clearance = 28,
  ) {
    this.cols = Math.ceil(map.width / cellSize);
    this.rows = Math.ceil(map.height / cellSize);
    const n = this.cols * this.rows;
    this.distance = new Int16Array(n).fill(UNREACHED);
    this.queue = new Int32Array(n);
    this.blocked = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const x = this.centerX(i % this.cols);
      const y = this.centerY(Math.floor(i / this.cols));
      this.blocked[i] = isFree(map, x, y, clearance) ? 0 : 1;
    }
  }

  setTarget(x: number, y: number): void {
    const start = this.cellAt(x, y);
    if (start === this.targetCell) return;
    this.targetCell = start;
    this.distance.fill(UNREACHED);
    let tail = this.seed(start, x, y);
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

  /** Scrive in `out` la direzione unitaria verso una cella che vede il bersaglio; false se non c'è una strada. */
  direction(x: number, y: number, out: Vec2): boolean {
    const cell = this.cellAt(x, y);
    const c = cell % this.cols;
    const r = (cell - c) / this.cols;
    let best = this.distance[cell]!;
    // Arrivati in una cella che vede il bersaglio basta portarsi al suo centro.
    let bc = best === IN_SIGHT ? c : -1;
    let br = r;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= this.cols || nr >= this.rows) continue;
        // Niente scorciatoie in diagonale attraverso gli spigoli.
        if (dc !== 0 && dr !== 0 && (this.blocked[r * this.cols + nc] || this.blocked[nr * this.cols + c])) continue;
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

  /**
   * La ricerca parte dalle celle libere che "vedono" il bersaglio, non dalla sua: se è appoggiato
   * a un ostacolo, la sua cella può affacciarsi anche sul lato sbagliato.
   */
  private seed(start: number, x: number, y: number): number {
    const c = start % this.cols;
    const r = (start - c) / this.cols;
    const target = { x, y };
    let tail = 0;
    for (let nr = Math.max(0, r - SIGHT_CELLS); nr <= Math.min(this.rows - 1, r + SIGHT_CELLS); nr++) {
      for (let nc = Math.max(0, c - SIGHT_CELLS); nc <= Math.min(this.cols - 1, c + SIGHT_CELLS); nc++) {
        const cell = nr * this.cols + nc;
        const center = { x: this.centerX(nc), y: this.centerY(nr) };
        if (this.blocked[cell] || !hasClearPath(this.map, center, target, SIGHT_CLEARANCE)) continue;
        this.distance[cell] = IN_SIGHT;
        this.queue[tail++] = cell;
      }
    }
    return tail;
  }

  private visit(from: number, to: number, tail: number): number {
    if (this.distance[to] !== UNREACHED || this.blocked[to]) return tail;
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
