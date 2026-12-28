import type { CharacterDefinition } from '../../domain/survival/model/definitions';
import type { CreatureDefinition, TypeDefinition } from '../../domain/turns/model/definitions';
import { characters } from '../characters';
import type { Unarmed } from './moves';
import { finisher, heavy, quick, trick } from './moves';
import { cantiere, corsa, fascino, forza, ingegno, legge, mare, muco, soldi } from './types';

/** Ciò che non si può ricavare dal personaggio. */
interface Sheet {
  readonly types: readonly [TypeDefinition, TypeDefinition];
  readonly attack: number;
  readonly defense: number;
  readonly moves: readonly [Unarmed, Unarmed, Unarmed, Unarmed];
}

const sheets: Readonly<Record<string, Sheet>> = {
  architetto: {
    types: [ingegno, cantiere], attack: 99, defense: 108,
    moves: [
      quick('Matita appuntita', ingegno, 'Sempre temperata, non sbaglia mai.'),
      heavy('Colata di cemento', cantiere, 'Può impiastricciare.', { status: { id: 'sticky', chance: 0.3 } }),
      finisher('Compasso rotante', ingegno, 'Una raggiera di matite.'),
      trick('Casco giallo', cantiere, 'Alza molto la difesa.', { stages: { target: 'self', changes: { defense: 2 } } }),
    ],
  },
  naso: {
    types: [muco, mare], attack: 96, defense: 92,
    moves: [
      quick('Caccola appiccicosa', muco, 'Può impiastricciare.', { power: 44, status: { id: 'sticky', chance: 0.3 } }),
      heavy('Naso che cola', mare, 'Un’onda da raffreddore.'),
      finisher('Starnuto atomico', muco, 'Spazza via tutto.'),
      trick('Fazzoletto pulito', muco, 'Recupera metà della vita.', { heal: 0.5 }),
    ],
  },
  modella: {
    types: [legge, fascino], attack: 100, defense: 90,
    moves: [
      quick('Codice in testa', legge, 'Mille pagine di diritto privato.'),
      heavy('Passerella letale', fascino, 'Una falcata e sei steso.'),
      finisher('Obiezione!', legge, 'Accolta, con tutta la biblioteca.'),
      trick('Sguardo di ghiaccio', fascino, 'Può imbambolare.', { accuracy: 0.75, status: { id: 'dazed', chance: 1 } }),
    ],
  },
  ippopotamo: {
    types: [forza, mare], attack: 108, defense: 102,
    moves: [
      quick('Bilanciere volante', forza, 'Venti chili per lato.'),
      heavy('Panciata a bomba', mare, 'Svuota la piscina.'),
      finisher('Massimale', forza, 'Il peso della vita, addosso a te.'),
      trick('Frullato proteico', forza, 'Alza molto l’attacco.', { stages: { target: 'self', changes: { attack: 2 } } }),
    ],
  },
  topo: {
    types: [legge, corsa], attack: 98, defense: 88,
    moves: [
      quick('Raffica di kiwi', corsa, 'Colpisce sempre per prima.', { power: 42, priority: 1 }),
      heavy('Manette', legge, 'In nome della legge.'),
      finisher('Sirene spiegate', legge, 'Arriva tutta la volante.'),
      trick('Caffè e ciambella', corsa, 'Alza attacco e velocità.', { stages: { target: 'self', changes: { attack: 1, speed: 1 } } }),
    ],
  },
  pattinatrice: {
    types: [corsa, forza], attack: 91, defense: 84,
    moves: [
      quick('Culetto rimbalzante', corsa, 'Colpisce sempre per primo.', { power: 42, priority: 1 }),
      heavy('Sculettata', forza, 'Dritta sul muso.'),
      finisher('Piroetta', corsa, 'Culetti in ogni direzione.'),
      trick('Linguaccia', corsa, 'Abbassa attacco e difesa del rivale.', { stages: { target: 'foe', changes: { attack: -1, defense: -1 } } }),
    ],
  },
  snitch: {
    types: [soldi, ingegno], attack: 103, defense: 94,
    moves: [
      quick('Ventaglio di soldi', soldi, 'Banconote taglienti.'),
      heavy('Ricatto', ingegno, 'So cosa hai fatto ieri sera.'),
      finisher('Soffiata', soldi, 'Una spiata pagata benissimo.'),
      trick('Voci di corridoio', ingegno, 'Abbassa molto la difesa del rivale.', { stages: { target: 'foe', changes: { defense: -2 } } }),
    ],
  },
  maestra: {
    types: [cantiere, legge], attack: 101, defense: 101,
    moves: [
      quick('Locale chiuso', cantiere, 'Ti arriva addosso con tutta la serranda.'),
      heavy('Nota sul registro', legge, 'Da far firmare ai genitori.'),
      finisher('Chiusura totale', cantiere, 'Chiude l’intera via, su di te.'),
      trick('Tutti in castigo', legge, 'Può imbambolare.', { accuracy: 0.75, status: { id: 'dazed', chance: 1 } }),
    ],
  },
  g: {
    types: [fascino, soldi], attack: 102, defense: 94,
    moves: [
      quick('Supereroina', fascino, 'Arriva in volo e stende.'),
      heavy('Mancia generosa', soldi, 'Un sacco di monete in faccia.'),
      finisher('Festa in villa', fascino, 'Sono arrivate tutte.'),
      trick('Brindisi', soldi, 'Recupera metà della vita.', { heal: 0.5 }),
    ],
  },
  pescatore: {
    types: [mare, fascino], attack: 100, defense: 94,
    moves: [
      quick('Amo nel cuore', fascino, 'Abboccano tutti.'),
      heavy('Secchiata gelata', mare, 'Acqua, alghe e un pesce.'),
      finisher('Pesca miracolosa', mare, 'Una rete grande come il porto.'),
      trick('Sorriso da copertina', fascino, 'Può imbambolare.', { accuracy: 0.75, status: { id: 'dazed', chance: 1 } }),
    ],
  },
};

/** Per chi non ha ancora una scheda: può giocare subito, con mosse ricavate dal personaggio. */
const improvise = ({ ammoName, ability }: CharacterDefinition): Sheet => ({
  types: [forza, corsa], attack: 98, defense: 94,
  moves: [
    quick(ammoName, forza, 'Il suo colpo preferito.'),
    heavy('Rincorsa', corsa, 'Tutto addosso.'),
    finisher(ability.name, forza, ability.description),
    trick('Riscaldamento', corsa, 'Alza attacco e velocità.', { stages: { target: 'self', changes: { attack: 1, speed: 1 } } }),
  ],
});

/** Vita e velocità vengono dal personaggio, attacco, difesa, tipi e mosse dalla sua scheda. */
export function toCreature(character: CharacterDefinition): CreatureDefinition {
  const { id, name, sprite, maxHp, speed, weapon } = character;
  const { types, attack, defense, moves } = sheets[id] ?? improvise(character);
  return {
    id, name, sprite, types,
    maxHp: Math.round(90 + maxHp * 0.3),
    stats: { attack, defense, speed: Math.round(speed / 2) },
    moves: moves.map((move) => ({ ...move, sprite: weapon.projectile.sprite })),
  };
}

export const creatures: readonly CreatureDefinition[] = characters.map(toCreature);
