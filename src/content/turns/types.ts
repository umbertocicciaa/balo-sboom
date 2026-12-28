import type { TypeDefinition } from '../../domain/turns/model/definitions';

/*
 * I tipi, uguali per tutti. Ognuno ne batte due ed è battuto da altri due, così nessuno parte favorito.
 * Basta scrivere `beats`: chi viene battuto resiste poco, chi batte resiste bene, e fra uguali ci si fa poco male.
 */
const type = (id: string, name: string, icon: string, color: string, ...beats: string[]): TypeDefinition => ({ id, name, icon, color, beats });

/** Studia le mosse dei muscolosi e prevede dove passa chi corre. */
export const ingegno = type('ingegno', 'Ingegno', '📐', '#8fb8ff', 'forza', 'corsa');
/** Sbarra la strada a chi corre e fa da diga al mare. */
export const cantiere = type('cantiere', 'Cantiere', '🧱', '#f0a35e', 'corsa', 'mare');
/** Rovina il trucco e macchia i progetti. */
export const muco = type('muco', 'Muco', '🤧', '#a9da55', 'fascino', 'ingegno');
/** Sequestra i soldi e ferma i cantieri abusivi. */
export const legge = type('legge', 'Legge', '⚖️', '#d9c7a0', 'soldi', 'cantiere');
/** Fa girare la testa ai forzuti e pure ai giudici. */
export const fascino = type('fascino', 'Fascino', '😍', '#ff9fc2', 'forza', 'legge');
/** Abbatte i muri e non teme lo schifo. */
export const forza = type('forza', 'Forza', '💪', '#ff9f7a', 'cantiere', 'muco');
/** Compra i belli e pure le idee. */
export const soldi = type('soldi', 'Soldi', '💰', '#ffd75e', 'fascino', 'ingegno');
/** Lava via il muco e inzuppa le banconote. */
export const mare = type('mare', 'Mare', '🌊', '#6fd0f5', 'muco', 'soldi');
/** Semina la polizia e corre sulla battigia. */
export const corsa = type('corsa', 'Corsa', '🛼', '#d0a8ff', 'legge', 'mare');

export const types: readonly TypeDefinition[] = [ingegno, cantiere, muco, legge, fascino, forza, soldi, mare, corsa];
