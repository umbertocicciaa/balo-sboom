export interface Poolable {
  alive: boolean;
}

/**
 * Riusa gli oggetti invece di crearne di nuovi: niente pause del garbage collector durante il gioco.
 * Le entità morte restano in `active` fino a `sweep()`, quindi si può iterare in sicurezza.
 */
export class EntityPool<T extends Poolable> {
  readonly active: T[] = [];
  private readonly free: T[] = [];

  constructor(
    private readonly create: () => T,
    readonly capacity: number,
  ) {}

  /** Restituisce `undefined` quando la capacità è esaurita. */
  spawn(): T | undefined {
    if (this.active.length >= this.capacity) return undefined;
    const entity = this.free.pop() ?? this.create();
    entity.alive = true;
    this.active.push(entity);
    return entity;
  }

  sweep(): void {
    let kept = 0;
    for (const entity of this.active) {
      if (entity.alive) this.active[kept++] = entity;
      else this.free.push(entity);
    }
    this.active.length = kept;
  }
}
