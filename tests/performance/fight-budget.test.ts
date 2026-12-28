import { expect, it } from 'vitest';
import { fightContent } from '../../src/content/fight';
import { levelOf, simulateFight } from '../integration/fight-simulate';

it('un incontro intero costa pochissimo per passo', () => {
  const [a, b] = [fightContent.fighters[4]!, fightContent.fighters[6]!];
  let steps = 0;
  const start = performance.now();
  for (let seed = 0; seed < 20; seed++) {
    simulateFight({ fighters: [a, b], levels: [levelOf('difficile'), levelOf('difficile')], seed, onStep: () => void steps++ });
  }
  const average = (performance.now() - start) / steps;
  console.info(`passo medio: ${average.toFixed(4)} ms`);
  expect(average).toBeLessThan(0.5);
});
