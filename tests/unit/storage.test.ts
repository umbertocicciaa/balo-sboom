import { describe, expect, it } from 'vitest';
import { LocalSaveStorage } from '../../src/infrastructure/storage/local-storage';

function memory(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return () => ({ getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, v: string) => void values.set(key, v) });
}
const save = { muted: true, selections: { 'survival.character': 'naso' }, records: { survival: 5 } };

describe('LocalSaveStorage', () => {
  it('rilegge ciò che ha salvato', () => {
    const storage = new LocalSaveStorage(memory());
    expect(storage.load().records?.survival).toBeUndefined();
    storage.save(save);
    expect(storage.load()).toEqual(save);
  });
  it('conserva record e scelte di chi giocava prima delle modalità', () => {
    const old = { 'balo-sboom/save/v1': '{"bestScore":900,"muted":true,"characterId":"naso","mapId":"capri"}' };
    const storage = new LocalSaveStorage(memory(old));
    expect(storage.load()).toEqual({ muted: true, selections: { 'survival.character': 'naso', 'survival.map': 'capri' }, records: { survival: 900 } });
    storage.save(save);
    expect(storage.load()).toEqual(save);
  });
  it.each(['{rotto', 'null', '42', '[]', '{"muted":1,"selections":3,"records":null}'])('ignora dati corrotti: %s', (raw) => {
    const { muted, selections = {}, records = {} } = new LocalSaveStorage(memory({ 'balo-sboom/save/v2': raw })).load();
    expect([muted, ...Object.keys(selections), ...Object.keys(records)]).toEqual([undefined]);
  });
  it('scarta le singole voci non valide', () => {
    const raw = '{"selections":{"a":"ok","b":2},"records":{"a":"tanti","b":3}}';
    expect(new LocalSaveStorage(memory({ 'balo-sboom/save/v2': raw })).load()).toEqual({ selections: { a: 'ok' }, records: { b: 3 } });
  });
  it('sopravvive a un browser che blocca il salvataggio', () => {
    const storage = new LocalSaveStorage(() => {
      throw new Error('bloccato');
    });
    expect(() => storage.load()).not.toThrow();
    expect(() => storage.save(save)).not.toThrow();
  });
});
