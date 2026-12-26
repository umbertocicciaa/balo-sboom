import { describe, expect, it } from 'vitest';
import { LocalSaveStorage } from '../../src/infrastructure/storage/local-storage';

function memory(initial: string | null = null) {
  let value = initial;
  return () => ({ getItem: () => value, setItem: (_: string, v: string) => void (value = v) });
}
const save = { bestScore: 5, muted: true, characterId: 'naso', mapId: 'parco' };

describe('LocalSaveStorage', () => {
  it('rilegge ciò che ha salvato', () => {
    const storage = new LocalSaveStorage(memory());
    expect(storage.load()).toEqual({});
    storage.save(save);
    expect(storage.load()).toEqual(save);
  });
  it.each(['{rotto', 'null', '42', '{"bestScore":"tanti","muted":1}'])('ignora dati corrotti: %s', (raw) => {
    expect(new LocalSaveStorage(memory(raw)).load()).toEqual({});
  });
  it('sopravvive a un browser che blocca il salvataggio', () => {
    const storage = new LocalSaveStorage(() => {
      throw new Error('bloccato');
    });
    expect(storage.load()).toEqual({});
    expect(() => storage.save(save)).not.toThrow();
  });
});
