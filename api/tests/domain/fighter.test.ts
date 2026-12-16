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
  ['JJ', 'joueur', 7, 6, 2, 30],
  ['Kai', 'joueur', 5, 4, 3, 30],
  ['Zara', 'pnj', 8, 7, 6, 45],
];

describe('calculateMaxHp', () => {
  it.each([
    [6, 5, 40],
    [2, 2, 20],
    [8, 8, 50],
    [2, 3, 25],
  ])("Corps %i et Volonté %i donnent %i points de vie", (body, will, expected) => {
    expect(calculateMaxHp(body, will)).toBe(expected);
  });
});

describe('createFighter', () => {
  it.each(cases)("Crée %s (%s) avec les bonnes valeurs", (name, type, reflexes, body, will, expectedMaxHp) => {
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

  it("Enlève les espaces autour du nom", () => {
    expect(createFighter('  Johnny  ', 'joueur', 7, 6, 5).name).toBe('Johnny');
  });

  it.each(["", "   "])("Refuse le nom vide ou composé d'espaces (%j)", (name) => {
    expect(() => createFighter(name, 'joueur', 7, 6, 5)).toThrow(ValidationError);
  });

  it.each([[1], [9], [5.5], [0], [-3], [NaN]])("Refuse un Réflexe de %s", (reflexes) => {
    expect(() => createFighter('JJ', 'joueur', reflexes, 5, 5)).toThrow(ValidationError);
  });

  it.each([[1], [9], [5.5], [0], [-3], [NaN]])("Refuse un Corps de %s", (body) => {
    expect(() => createFighter('JJ', 'joueur', 7, body, 5)).toThrow(ValidationError);
  });

  it.each([[1], [9], [5.5], [0], [-3], [NaN]])("Refuse une Volonté de %s", (will) => {
    expect(() => createFighter('JJ', 'joueur', 7, 5, will)).toThrow(ValidationError);
  });

  it("Vérifie le message d'erreur pour la plage valide pour une caractéristique", () => {
    expect(() => createFighter('JJ', 'joueur', 7, 5, 9)).toThrow("La valeur de la volonté doit être un nombre entier entre 2 et 8.");
  });
});