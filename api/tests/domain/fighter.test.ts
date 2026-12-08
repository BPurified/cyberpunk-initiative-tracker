import { calculateMaxHp } from '../../src/domain/fighter';

describe('calculateMaxHp', () => {
  it.each([
    [6, 5, 40],
    [2, 2, 20],
    [8, 8, 50],
    [2, 3, 25],
  ])('Corps %i et Volonté %i donnent %i points de vie', (body, will, expected) => {
    expect(calculateMaxHp(body, will)).toBe(expected);
  });
});