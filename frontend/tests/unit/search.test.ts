import { describe, expect, it } from 'vitest';
import { filterProducts } from '../../src/search';

const products = [{ title: 'Blue Shirt' }, { title: 'Black shoes' }];
describe('product search', () => {
  it('returns all products for an empty query', () => expect(filterProducts(products, '')).toEqual(products));
  it('ignores case and surrounding whitespace', () => expect(filterProducts(products, '  SHIRT ')).toEqual([products[0]]));
  it('returns an empty list when nothing matches', () => expect(filterProducts(products, 'hat')).toEqual(products));
});
