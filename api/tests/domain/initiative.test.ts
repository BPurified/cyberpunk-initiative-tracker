import { InitiativeResult, rollInitiative, sortInitiative } from '../../src/domain/initiative';
import { ValidationError } from '../../src/domain/errors';
import { createFighter } from '../../src/domain/fighter';
import { rollD10 } from '../../src/domain/dice';

describe('rollInitiative', () => {
  it("Lance un d10 pour un joueur et ajoute le résultat à ses Réflexes", () => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);
    const rollD10 = jest.fn(() => 6);

    expect(rollInitiative(fighter, rollD10)).toEqual({
      fighter,
      d10: 6,
      total: 13,
    });
    expect(rollD10).toHaveBeenCalledTimes(1);
  });

  it("Utilise le d10 saisi pour un PNJ sans lancer le dé", () => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);
    const rollD10 = jest.fn(() => 4);

    expect(rollInitiative(fighter, rollD10, 9)).toEqual({
      fighter,
      d10: 9,
      total: 17,
    });
    expect(rollD10).not.toHaveBeenCalled();
  });

  it.each([1, 10])("Accepte la borne %i du d10 pour un joueur", (d10) => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);
    const rollD10 = jest.fn(() => d10);

    expect(rollInitiative(fighter, rollD10)).toEqual({
      fighter,
      d10,
      total: fighter.reflexes + d10,
    });
  });

  it.each([1, 10])("Accepte la borne %i du d10 pour un PNJ", (d10) => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);
    const rollD10 = jest.fn(() => 4);

    expect(rollInitiative(fighter, rollD10, d10)).toEqual({
      fighter,
      d10,
      total: fighter.reflexes + d10,
    });
    expect(rollD10).not.toHaveBeenCalled();
  });

  it("Rejette un jet de d10 manquant pour un PNJ", () => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);

    expect(() => rollInitiative(fighter, () => 4)).toThrow(ValidationError);
  });

  it.each([0, 11, 3.5, NaN])("Rejette le jet de d10 invalide %s pour un joueur", (d10) => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);

    expect(() => rollInitiative(fighter, () => d10)).toThrow(ValidationError);
  });

  it.each([0, 11, 3.5, NaN])("Rejette le jet de d10 invalide %s pour un PNJ", (d10) => {
    const fighter = createFighter('Zara', 'pnj', 8, 7, 6);
    const rollD10 = jest.fn(() => 4);

    expect(() => rollInitiative(fighter, rollD10, d10)).toThrow(ValidationError);
    expect(rollD10).not.toHaveBeenCalled();
  });

  it("Rejette un jet de d10 fourni manuellement pour un joueur", () => {
    const fighter = createFighter('JJ', 'joueur', 7, 6, 5);

    expect(() =>
      rollInitiative(fighter, () => 4, 6),
    ).toThrow(ValidationError);
  });

  it("Renvoie 1 lorsque Math.random vaut 0", () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);
    expect(rollD10()).toBe(1);
  });
  it("Renvoie 10 lorsque Math.random vaut 0.999999", () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.999999);
    expect(rollD10()).toBe(10);
  });

  function makeResult(name: string, reflexes: number, d10: number): InitiativeResult {
    const fighter = createFighter(name, 'joueur', reflexes, 5, 5);
    return rollInitiative(fighter, () => d10);
  }


  it("Renvoie une liste vide pour une entrée vide", () => {
    const sorted = sortInitiative([]);
    expect(sorted).toEqual([]);
  });

  it("Place un combattant unique au premier rang", () => {
    const a = makeResult('A', 5, 3);   // total 8

    const sorted = sortInitiative([a]);

    expect(sorted.map((entry) => entry.result.fighter.name)).toEqual(['A']);
    expect(sorted.map((entry) => entry.rank)).toEqual([1]);
    expect(sorted.map((entry) => entry.simultaneous)).toEqual([false]);
  });

  it("Classe les combattants par total décroissant", () => {
    const a = makeResult('A', 5, 3);   // total 8
    const b = makeResult('B', 5, 9);   // total 14
    const c = makeResult('C', 5, 6);   // total 11

    const sorted = sortInitiative([a, b, c]);

    expect(sorted.map((entry) => entry.result.fighter.name)).toEqual(['B', 'C', 'A']);
    expect(sorted.map((entry) => entry.rank)).toEqual([1, 2, 3]);
  });

  it("Départage les totaux égaux par Réflexe décroissant", () => {
    const a = makeResult('A', 5, 3);   // total 8
    const b = makeResult('B', 7, 1);   // total 8

    const sorted = sortInitiative([a, b]);

    expect(sorted.map((entry) => entry.result.fighter.name)).toEqual(['B', 'A']);
    expect(sorted.map((entry) => entry.rank)).toEqual([1, 2]);
    expect(sorted.map((entry) => entry.simultaneous)).toEqual([false, false]);
  });

  it("Marque les égalités de total et de Réflexe comme simultanées", () => {
    const a = makeResult('A', 7, 1);   // total 8
    const b = makeResult('B', 7, 1);   // total 8

    const sorted = sortInitiative([b, a]);

    expect(sorted.map((entry) => entry.result.fighter.name)).toEqual(['B', 'A']);
    expect(sorted.map((entry) => entry.rank)).toEqual([1, 1]);
    expect(sorted.map((entry) => entry.simultaneous)).toEqual([true, true]);
  });
  
  it("Numérote les rangs sans trou après un groupe simultané", () => {
    const a = makeResult('A', 5, 3);   // total 8
    const b = makeResult('B', 7, 1);   // total 8
    const c = makeResult('C', 7, 1);   // total 8

    const sorted = sortInitiative([a, b, c]);

    expect(sorted.map((entry) => entry.result.fighter.name)).toEqual(['B', 'C', 'A']);
    expect(sorted.map((entry) => entry.rank)).toEqual([1, 1, 2]);
    expect(sorted.map((entry) => entry.simultaneous)).toEqual([true, true, false]);
  });
  
  it("Marque comme simultanés les combattants ayant le même total et le même score de Réflexes", () => {
    const a = makeResult('A', 5, 3);   // total 8
    const b = makeResult('B', 7, 1);   // total 8 
    const c = makeResult('C', 7, 1);   // total 8 
    const d = makeResult('D', 8, 5);   // total 13 
    const e = makeResult('E', 5, 3);   // total 8
    const f = makeResult('F', 6, 2);   // total 8

    const sorted = sortInitiative([a, b, c, d, e, f]);

    expect(sorted.map((entry) => entry.result.fighter.name)).toEqual(['D', 'B', 'C', 'F', 'A', 'E']);
    expect(sorted.map((entry) => entry.rank)).toEqual([1, 2, 2, 3, 4, 4]);
    expect(sorted.map((entry) => entry.simultaneous)).toEqual([false, true, true, false, true, true]);
  });
  
  it("Ne modifie pas la liste d'entrée", () => {
    const a = makeResult('A', 5, 3);   // total 8
    const b = makeResult('B', 7, 1);   // total 8 
    const c = makeResult('C', 7, 1);   // total 8 
    const d = makeResult('D', 8, 5);   // total 13 
    const input = [a, b, c, d];
    Object.freeze(input);

    const sorted = sortInitiative(input);

    expect(sorted.map((entry) => entry.result.fighter.name)).toEqual(['D', 'B', 'C', 'A']);
    expect(sorted.map((entry) => entry.rank)).toEqual([1, 2, 2, 3]);
    expect(sorted.map((entry) => entry.simultaneous)).toEqual([false, true, true, false]);
  });
});

