import { rollD10 } from '../../src/domain/dice';

// Tests pour la fonction de lancer d'un dé à 10 faces, qui vérifie les valeurs renvoyées en fonction de Math.random et s'assure que les résultats sont des entiers compris entre 1 et 10.
describe('rollD10', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    [0, 1],
    [0.0999, 1],
    [0.1, 2],
    [0.5, 6],
    [0.8999, 9],
    [0.9, 10],
    [0.999999, 10],
  ])("Quand Math.random vaut %s, renvoie %s", (random, expected) => {
    jest.spyOn(Math, 'random').mockReturnValue(random);

    expect(rollD10()).toBe(expected);
  });

  it('ne renvoie que des entiers entre 1 et 10', () => {
    for (let i = 0; i < 1000; i++) {
      const result = rollD10();

      expect(Number.isInteger(result)).toBe(true);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(10);
    }
  });
});

