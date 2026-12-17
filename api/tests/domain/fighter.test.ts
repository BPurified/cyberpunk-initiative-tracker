import { calculateMaxHp, createFighter, FighterType } from '../../src/domain/fighter';
import { ValidationError } from '../../src/domain/errors';

type FighterCase = [
  id: string,
  name: string,
  type: FighterType,
  reflexes: number,
  body: number,
  will: number,
  expectedMaxHp: number,
];

const cases: FighterCase[] = [
  ['id-1', 'JJ', 'joueur', 7, 6, 2, 30],
  ['id-2', 'Kai', 'joueur', 5, 4, 3, 30],
  ['id-3', 'Zara', 'pnj', 8, 7, 6, 45],
];

// Tests pour la fonction de calcul des PV maximum, en vérifiant les valeurs attendues.
describe('calculateMaxHp', () => {
  it.each([
    [6, 5, 40],
    [2, 2, 20],
    [8, 8, 50],
    [2, 3, 25],
  ])("Calcule les PV pour Corps %i et Volonté %i : %i", (body, will, expected) => {
    expect(calculateMaxHp(body, will)).toBe(expected);
  });
});

// Tests pour la fonction de création de combattants, en vérifiant les valeurs initiales et la validation des entrées.
describe('createFighter', () => {
  it.each(cases)("Crée %s (%s) avec ses statistiques et ses PV initiaux", (id, name, type, reflexes, body, will, expectedMaxHp) => {
    const fighter = createFighter(id, name, type, reflexes, body, will);

    expect(fighter).toEqual({
      id,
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

  it("Crée un combattant avec des valeurs valides aux bornes minimales et maximales", () => {
    const fighter = createFighter('id-1', 'Max', 'joueur', 2, 8, 5);

    expect(fighter).toEqual({
      id: 'id-1',
      name: 'Max',
      type: 'joueur',
      reflexes: 2,
      body: 8,
      will: 5,
      maxHp: 45,
      hp: 45,
      healUsed: false,
    });
  });

  it("Retire les espaces superflus autour du nom", () => {
    expect(createFighter('id-1', '  Johnny  ', 'joueur', 7, 6, 5).name).toBe('Johnny');
  });

  it.each(["", "   "])("Rejette un nom vide ou composé d'espaces (%j)", (name) => {
    expect(() => createFighter('id-1', name, 'joueur', 7, 6, 5)).toThrow(ValidationError);
  });

  it.each([[1], [9], [5.5], [0], [-3], [NaN]])("Rejette un Réflexe de %s hors de la plage autorisée", (reflexes) => {
    expect(() => createFighter('id-1', 'JJ', 'joueur', reflexes, 5, 5)).toThrow(ValidationError);
  });

  it.each([[1], [9], [5.5], [0], [-3], [NaN]])("Rejette un Corps de %s hors de la plage autorisée", (body) => {
    expect(() => createFighter('id-1', 'JJ', 'joueur', 7, body, 5)).toThrow(ValidationError);
  });

  it.each([[1], [9], [5.5], [0], [-3], [NaN]])("Rejette une Volonté de %s hors de la plage autorisée", (will) => {
    expect(() => createFighter('id-1', 'JJ', 'joueur', 7, 5, will)).toThrow(ValidationError);
  });

  it("Indique la plage autorisée dans le message d'erreur", () => {
    expect(() => createFighter('id-1', 'JJ', 'joueur', 7, 5, 9)).toThrow("La valeur de la volonté doit être un nombre entier entre 2 et 8.");
  });
});