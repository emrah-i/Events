import { it } from 'vitest';
import { checkSigns, groups } from './signs';

it('keeps the words inside the arch and clear of everything in front of them', () => checkSigns(groups[1]), 60_000);
