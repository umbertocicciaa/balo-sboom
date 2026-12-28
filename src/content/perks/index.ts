import type { PerkDefinition } from '../../domain/survival/model/definitions';

/**
 * Potenziamenti in vendita: restano fino a fine partita. `costs` ha un prezzo per livello.
 * L'ordine corrisponde ai `perkSpots` delle mappe: il primo è vicino alla partenza.
 */
export const perks: readonly PerkDefinition[] = [
  { id: 'bergamotto', name: 'Spremuta di bergamotto', effect: '+25% vita', icon: '🍋', sprite: 'machine-bergamotto', costs: [400, 900, 1900], modifiers: { maxHp: 1.25 } },
  { id: 'gassosa', name: 'Gassosa turbo', effect: '+20% fuoco rapido', icon: '🥤', sprite: 'machine-gassosa', costs: [600, 1300, 2600], modifiers: { fireRate: 1.2 } },
  { id: 'nduja', name: '’Nduja esplosiva', effect: '+25% danni', icon: '🔥', sprite: 'machine-nduja', costs: [600, 1300, 2600, 5000], modifiers: { damage: 1.25 } },
  { id: 'liquirizia', name: 'Liquirizia sprint', effect: '+10% velocità', icon: '⚡', sprite: 'machine-liquirizia', costs: [450, 1000, 2000], modifiers: { speed: 1.1 } },
  { id: 'camomilla', name: 'Camomilla concentrata', effect: 'abilità +25% più pronta', icon: '🍵', sprite: 'machine-camomilla', costs: [450, 1000, 2000], modifiers: { abilityRate: 1.25 } },
  { id: 'fotocopia', name: 'Fotocopiatrice', effect: 'colpi doppi per sempre', icon: '📠', sprite: 'machine-fotocopia', costs: [4000], modifiers: { projectileCount: 2 } },
];
