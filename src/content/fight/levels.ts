import type { DifficultyDefinition } from '../../domain/fight/model/content';

export const levels: readonly DifficultyDefinition[] = [
  { id: 'facile', name: 'Facile', description: 'Per scaldarsi.', icon: '🐣', cpu: { reaction: [0.35, 0.8], guard: 0.12, aggression: 0.55, combo: 0.2 } },
  { id: 'medio', name: 'Medio', description: 'Para e risponde.', icon: '🥊', cpu: { reaction: [0.2, 0.45], guard: 0.42, aggression: 0.8, combo: 0.55 } },
  { id: 'difficile', name: 'Difficile', description: 'Non perdona.', icon: '🔥', cpu: { reaction: [0.08, 0.22], guard: 0.72, aggression: 0.95, combo: 0.9 } },
];
