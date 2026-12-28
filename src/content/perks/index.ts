import type { PerkDefinition } from '../../domain/model/definitions';

/**
 * Potenziamenti in vendita: restano fino a fine partita. `costs` ha un prezzo per livello.
 * L'ordine corrisponde ai `perkSpots` delle mappe: il primo è vicino alla partenza.
 */
export const perks: readonly PerkDefinition[] = [
  { id: 'bergamotto', name: 'Spremuta di bergamotto', effect: '+25% vita', icon: '🍋', sprite: 'machine-bergamotto', costs: [120, 300, 650], modifiers: { maxHp: 1.25 } },
  { id: 'gassosa', name: 'Gassosa turbo', effect: '+20% fuoco rapido', icon: '🥤', sprite: 'machine-gassosa', costs: [200, 450, 900], modifiers: { fireRate: 1.2 } },
  { id: 'nduja', name: '’Nduja esplosiva', effect: '+25% danni', icon: '🔥', sprite: 'machine-nduja', costs: [200, 450, 900, 1800], modifiers: { damage: 1.25 } },
  { id: 'liquirizia', name: 'Liquirizia sprint', effect: '+10% velocità', icon: '⚡', sprite: 'machine-liquirizia', costs: [150, 350, 700], modifiers: { speed: 1.1 } },
  { id: 'camomilla', name: 'Camomilla concentrata', effect: 'abilità +25% più pronta', icon: '🍵', sprite: 'machine-camomilla', costs: [150, 350, 700], modifiers: { abilityRate: 1.25 } },
  { id: 'fotocopia', name: 'Fotocopiatrice', effect: 'colpi doppi per sempre', icon: '📠', sprite: 'machine-fotocopia', costs: [1200], modifiers: { projectileCount: 2 } },
];
