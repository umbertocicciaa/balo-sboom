import type { Vec2 } from './math/vec2';

/* Come è fatto un luogo, senza sapere cosa ci si gioca: vale per tutte le modalità. */

interface ObstacleBase extends Vec2 {
  readonly sprite: string;
  /** Acqua e simili: ferma chi cammina, ma i proiettili ci passano sopra. */
  readonly low?: boolean;
}
export interface CircleObstacle extends ObstacleBase {
  readonly shape: 'circle';
  readonly radius: number;
}
export interface RectObstacle extends ObstacleBase {
  readonly shape: 'rect';
  readonly width: number;
  readonly height: number;
}
/** `x` e `y` sono sempre il centro. */
export type Obstacle = Readonly<CircleObstacle> | Readonly<RectObstacle>;

export interface Scenery {
  /** Aspetto del terreno. */
  readonly theme: string;
  readonly width: number;
  readonly height: number;
  readonly obstacles: readonly Obstacle[];
  /** Disegni a terra su cui si cammina liberamente. */
  readonly decorations?: readonly Readonly<RectObstacle>[];
}

/* Lo stesso luogo visto di fianco, per le modalità in cui ci si affronta. */

/** Un disegno di sfondo. `depth`: 1 = vicino alla linea di lotta, 0 = all'orizzonte. */
export interface ArenaProp {
  readonly depth: number;
  readonly obstacle: Obstacle;
}

export interface ArenaDefinition {
  readonly id: string;
  readonly theme: string;
  readonly width: number;
  /** Colori del cielo, dall'alto all'orizzonte. */
  readonly sky: readonly [string, string];
  /** Colore della striscia all'orizzonte: mare, colline... */
  readonly horizon: string;
  readonly props: readonly ArenaProp[];
}
