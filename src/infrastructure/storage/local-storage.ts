import type { SaveData, StoragePort } from '../../application/ports';

const KEY = 'balo-sboom/save/v2';
/** Il formato di quando esisteva solo la modalità survival. */
const OLD_KEY = 'balo-sboom/save/v1';

type Json = Record<string, unknown>;

/** Un salvataggio assente, corrotto o bloccato dal browser non deve mai impedire di giocare. */
export class LocalSaveStorage implements StoragePort {
  constructor(private readonly backend: () => Pick<Storage, 'getItem' | 'setItem'>) {}

  load(): Partial<SaveData> {
    const saved = this.read(KEY) ?? migrate(this.read(OLD_KEY) ?? {});
    return {
      ...(typeof saved.muted === 'boolean' && { muted: saved.muted }),
      ...(isObject(saved.selections) && { selections: only(saved.selections, (v): v is string => typeof v === 'string') }),
      ...(isObject(saved.records) && { records: only(saved.records, (v): v is number => Number.isFinite(v)) }),
    };
  }

  save(data: SaveData): void {
    try {
      this.backend().setItem(KEY, JSON.stringify(data));
    } catch {
      // Navigazione privata o spazio esaurito: si gioca senza salvare.
    }
  }

  private read(key: string): Json | undefined {
    try {
      const raw: unknown = JSON.parse(this.backend().getItem(key) ?? 'null');
      return isObject(raw) ? raw : undefined;
    } catch {
      return undefined;
    }
  }
}

const migrate = ({ muted, bestScore, characterId, mapId }: Json): Json => ({
  muted,
  selections: { 'survival.character': characterId, 'survival.map': mapId },
  records: { survival: bestScore },
});

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value);

const only = <T>(source: Json, accepts: (value: unknown) => value is T): Record<string, T> =>
  Object.fromEntries(Object.entries(source).filter((entry): entry is [string, T] => accepts(entry[1])));
