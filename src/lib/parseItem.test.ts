import { expect, it } from 'vitest';
import { parseItem } from './parseItem';

it('splits name and amount at the first comma and capitalises the name', () => {
  expect(parseItem('mushrooms, 200 g')).toEqual({ name: 'Mushrooms', amount: '200 g' });
  expect(parseItem('  baby   spinach ')).toEqual({ name: 'Baby spinach', amount: '' });
  expect(parseItem('cheddar, 1 block, half used')).toEqual({ name: 'Cheddar', amount: '1 block, half used' });
  expect(parseItem(' , 2')).toEqual({ name: '', amount: '2' });
});
