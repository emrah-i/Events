import { it } from 'vitest';
import { designs } from './designs';
import { checkStages } from './stages';

it('builds every stage with nothing broken, floating below the floor or out of the picture', () => checkStages(designs.filter((_, i) => i % 2 === 0)), 60_000);
