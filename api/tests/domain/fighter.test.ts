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
  ['JJ', 'player', 7, 6, 5, 40],
  ['Kai', 'player', 5, 4, 3, 30],
  ['Zara', 'npc', 8, 7, 6, 45],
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
  it.each(cases)('crée %s (%s) avec les bonnes valeurs', (name, type, reflexes, body, will, expectedMaxHp) => {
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
  it('refuse le nom vide', () => {
    expect(() => createFighter('', 'player', 7, 6, 5)).toThrow(ValidationError);
  });
  it('refuse les caractéristiques inférieures à 2 ou supérieures à 8', () => {
    expect(() => createFighter('Test', 'player', 1, 6, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'player', 7, 1, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'player', 7, 6, 1)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'player', 9, 6, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'player', 7, 9, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'player', 7, 6, 9)).toThrow(ValidationError);
  });
  it('refuse les caractéristiques avec des valeurs non entières', () => {
    expect(() => createFighter('Test', 'player', 7.5, 6, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'player', 7, 6.5, 5)).toThrow(ValidationError);
    expect(() => createFighter('Test', 'player', 7, 6, 5.5)).toThrow(ValidationError);
  });
});