import { rollInitiative } from '../../src/domain/initiative';
import { ValidationError } from '../../src/domain/errors';
import { createFighter } from '../../src/domain/fighter';
import { rollD10 } from '../../src/domain/dice';

describe('rollInitiative', () => {
  it("Tire un d10 pour un joueur", () => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);
    const rollD10 = jest.fn(() => 6);

    expect(rollInitiative(fighter, rollD10)).toEqual({
      fighter,
      d10: 6,
      total: 13,
    });
    expect(rollD10).toHaveBeenCalledTimes(1);
  });

  it("Utilise le d10 saisi pour un PNJ", () => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);
    const rollD10 = jest.fn(() => 4);

    expect(rollInitiative(fighter, rollD10, 9)).toEqual({
      fighter,
      d10: 9,
      total: 17,
    });
    expect(rollD10).not.toHaveBeenCalled();
  });

  it.each([1, 10])("Accepte un d10 de %i pour un joueur", (d10) => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);
    const rollD10 = jest.fn(() => d10);

    expect(rollInitiative(fighter, rollD10)).toEqual({
      fighter,
      d10,
      total: fighter.reflexes + d10,
    });
  });

  it.each([1, 10])("Accepte un d10 de %i pour un PNJ", (d10) => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);
    const rollD10 = jest.fn(() => 4);

    expect(rollInitiative(fighter, rollD10, d10)).toEqual({
      fighter,
      d10,
      total: fighter.reflexes + d10,
    });
    expect(rollD10).not.toHaveBeenCalled();
  });

  it("Refuse un jet de PNJ manquant", () => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);

    expect(() => rollInitiative(fighter, () => 4)).toThrow(ValidationError);
  });

  it.each([0, 11, 3.5, NaN])("Refuse le jet de d10 invalide %s pour un joueur", (d10) => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);

    expect(() => rollInitiative(fighter, () => d10)).toThrow(ValidationError);
  });

  it.each([0, 11, 3.5, NaN])("Refuse le jet de d10 invalide %s pour un PNJ", (d10) => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);
    const rollD10 = jest.fn(() => 4);

    expect(() => rollInitiative(fighter, rollD10, d10)).toThrow(ValidationError);
    expect(rollD10).not.toHaveBeenCalled();
  });

  it("Refuse un jet de d10 fourni pour un joueur", () => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);

    expect(() =>
      rollInitiative(fighter, () => 4, 6),
    ).toThrow(ValidationError);
  });

  it("Renvoie 1 quand Math.random vaut 0", () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);
    expect(rollD10()).toBe(1);
  });
});

