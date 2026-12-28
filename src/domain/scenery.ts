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
