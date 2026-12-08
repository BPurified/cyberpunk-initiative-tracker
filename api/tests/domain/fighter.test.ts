import { calculateMaxHp, createFighter, FighterType } from '../../src/domain/fighter';
import { ValidationError } from '../../src/domain/errors';

type FighterCase = [
  name: string,
  type: FighterType,
  reflexes: number,
  body: number,
  will: number,
  expectedMaxHp: number,
];

const cases: FighterCase[] = [
  ['JJ', 'joueur', 7, 6, 5, 40],
  ['Kai', 'joueur', 5, 4, 3, 30],
  ['Zara', 'pnj', 8, 7, 6, 45],
];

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

describe('createFighter', () => {
  it.each(cases)('Crée %s (%s) avec les bonnes valeurs', (name, type, reflexes, body, will, expectedMaxHp) => {
    const fighter = createFighter(name, type, reflexes, body, will);

    expect(fighter).toEqual({
      name,
      type,
      reflexes,
      body,
      will,
      maxHp: expectedMaxHp,
      hp: expectedMaxHp,
      healUsed: false,
    });
  });
  it('Refuse le nom vide', () => {
    expect(() => createFighter('', 'joueur', 7, 6, 5)).toThrow(ValidationError);
  });
  it('Refuse les caractéristiques inférieures à 2 ou supérieures à 8', () => {
    expect(() => createFighter('Test', 'joueur', 1, 6, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'joueur', 7, 1, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'joueur', 7, 6, 1)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'joueur', 9, 6, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'joueur', 7, 9, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'joueur', 7, 6, 9)).toThrow(ValidationError);
  });
  it('Refuse les caractéristiques avec des valeurs non entières', () => {
    expect(() => createFighter('Test', 'joueur', 7.5, 6, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'joueur', 7, 6.5, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'joueur', 7, 6, 5.5)).toThrow(ValidationError);
  });
});