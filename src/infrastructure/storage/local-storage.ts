import type { SaveData, StoragePort } from '../../application/ports';

const KEY = 'balo-sboom/save/v1';

/** Un salvataggio assente, corrotto o bloccato dal browser non deve mai impedire di giocare. */
export class LocalSaveStorage implements StoragePort {
  constructor(private readonly backend: () => Pick<Storage, 'getItem' | 'setItem'>) {}

  load(): Partial<SaveData> {
    try {
      const raw: unknown = JSON.parse(this.backend().getItem(KEY) ?? '{}');
      if (typeof raw !== 'object' || raw === null) return {};
      const { bestScore, muted, characterId, mapId } = raw as Record<string, unknown>;
      return {
        ...(typeof bestScore === 'number' && Number.isFinite(bestScore) && { bestScore }),
        ...(typeof muted === 'boolean' && { muted }),
        ...(typeof characterId === 'string' && { characterId }),
        ...(typeof mapId === 'string' && { mapId }),
      };
    } catch {
      return {};
    }
  }

  save(data: SaveData): void {
    try {
      this.backend().setItem(KEY, JSON.stringify(data));
    } catch {
      // Navigazione privata o spazio esaurito: si gioca senza salvare.
    }
  }
}
