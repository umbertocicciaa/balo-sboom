import { knockback } from '../../domain/survival/hit-effects/knockback';
import { slow } from '../../domain/survival/hit-effects/slow';
import { splash } from '../../domain/survival/hit-effects/splash';
import type { BoxWeaponDefinition } from '../../domain/survival/model/definitions';

/*
 * Le armi della cassa. I personaggi fanno circa 45 danni al secondo: le scarse stanno sotto,
 * le buone poco sopra, le forti cambiano la partita. `weight` è la probabilità relativa di uscire.
 */

const cerbottana: BoxWeaponDefinition = {
  id: 'cerbottana', name: 'Cerbottana', description: 'Un pisello alla volta. Coraggio.', icon: '🎋', tier: 'weak', weight: 28, ammoName: 'Piselli',
  weapon: {
    projectile: { sprite: 'pea', speed: 560, damage: 13, radius: 6, lifetime: 1, pierce: 0, bounces: 0, onHit: [] },
    fireInterval: 0.42, count: 1, spread: 0.2, range: 420,
  },
};

const spruzzino: BoxWeaponDefinition = {
  id: 'spruzzino', name: 'Spruzzino', description: 'Bagna e rallenta, ma fa il solletico.', icon: '💦', tier: 'weak', weight: 28, ammoName: 'Schizzi',
  weapon: {
    projectile: { sprite: 'water-drop', speed: 480, damage: 4.5, radius: 7, lifetime: 0.6, pierce: 0, bounces: 0, onHit: [slow(0.55, 0.8)] },
    fireInterval: 0.15, count: 1, spread: 0.2, range: 260,
  },
};

const coriandoli: BoxWeaponDefinition = {
  id: 'coriandoli', name: 'Sparacoriandoli', description: 'Sei colpi a ventaglio: micidiale da vicino.', icon: '🎉', tier: 'good', weight: 16, ammoName: 'Coriandoli',
  weapon: {
    projectile: { sprite: 'confetti', speed: 520, damage: 11, radius: 7, lifetime: 0.6, pierce: 0, bounces: 0, onHit: [knockback(110)] },
    fireInterval: 0.62, count: 6, spread: 0.12, range: 290,
  },
};

const arancini: BoxWeaponDefinition = {
  id: 'arancini', name: 'Lanciarancini', description: 'Bollenti: schizzano su chi sta intorno.', icon: '🍙', tier: 'good', weight: 16, ammoName: 'Arancini',
  weapon: {
    projectile: { sprite: 'arancino', speed: 440, damage: 42, radius: 12, lifetime: 1.1, pierce: 0, bounces: 0, onHit: [splash(80, 0.6), knockback(120)] },
    fireInterval: 0.65, count: 1, spread: 0.25, range: 400,
  },
};

const soppressata: BoxWeaponDefinition = {
  id: 'soppressata', name: 'Affettatrice', description: 'Fette di soppressata a raffica.', icon: '🥓', tier: 'strong', weight: 5, ammoName: 'Fette',
  weapon: {
    projectile: { sprite: 'salami', speed: 680, damage: 15, radius: 8, lifetime: 0.9, pierce: 1, bounces: 0, onHit: [knockback(30)] },
    fireInterval: 0.11, count: 1, spread: 0.12, range: 450,
  },
};

const bombarda: BoxWeaponDefinition = {
  id: 'bombarda', name: 'Bombarda alla ’nduja', description: 'Un’esplosione piccante che svuota la piazza.', icon: '🌶️', tier: 'strong', weight: 5, ammoName: 'Bombe',
  weapon: {
    projectile: { sprite: 'nduja-bomb', speed: 400, damage: 105, radius: 15, lifetime: 1.3, pierce: 0, bounces: 0, onHit: [splash(135, 0.75), knockback(260)] },
    fireInterval: 0.8, count: 1, spread: 0.3, range: 440,
  },
};

const raggio: BoxWeaponDefinition = {
  id: 'raggio', name: 'Raggio Sboom', description: 'Trapassa tutto ciò che incontra.', icon: '🌟', tier: 'legendary', weight: 2, ammoName: 'Raggi',
  weapon: {
    projectile: { sprite: 'sboom-ray', speed: 820, damage: 48, radius: 13, lifetime: 0.9, pierce: 12, bounces: 0, onHit: [splash(60, 0.4)] },
    fireInterval: 0.22, count: 1, spread: 0.12, range: 520,
  },
};

export const weapons: readonly BoxWeaponDefinition[] = [cerbottana, spruzzino, coriandoli, arancini, soppressata, bombarda, raggio];
