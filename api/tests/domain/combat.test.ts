import { startCombat, nextTurn, Combat } from '../../src/domain/combat';
import { ValidationError } from '../../src/domain/errors';
import { makeResult, makeDownResult } from '../helpers/fighters';

const names = (combat: Combat): string[] =>
  combat.entries.map((entry) => entry.result.fighter.name);

describe('startCombat', () => {
  it("Refuse un combat sans combattant", () => {
    expect(() => startCombat([])).toThrow(ValidationError);
  });

  it("Démarre au round 1, sur le premier rang, avec les combattants triés", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);

    expect(names(combat)).toEqual(['B', 'A']);
    expect(combat.round).toBe(1);
    expect(combat.activeRank).toBe(1);
    expect(combat.pending).toEqual([]);
  });

  it("Démarre sur le premier rang où quelqu'un peut jouer", () => {
    const combat = startCombat([makeDownResult('B', 5, 9), makeResult('A', 5, 3)]);

    expect(combat.activeRank).toBe(2);
  });

  it("Refuse un combat où tout le monde est à terre", () => {
    expect(() => startCombat([makeDownResult('A', 5, 3)])).toThrow(ValidationError);
  });
});

describe('nextTurn', () => {
  it("Passe au rang suivant dans le même round", () => {
    const combat = startCombat([
      makeResult('A', 5, 3),   // total 8  -> rang 3
      makeResult('B', 5, 9),   // total 14 -> rang 1
      makeResult('C', 5, 6),   // total 11 -> rang 2
    ]);

    const next = nextTurn(combat);

    expect(next.activeRank).toBe(2);
    expect(next.round).toBe(1);
  });

  it("Traite un groupe simultané comme un seul tour", () => {
    const combat = startCombat([
      makeResult('D', 8, 5),   // total 13 -> rang 1
      makeResult('B', 7, 1),   // total 8  -> rang 2 (simultané avec C)
      makeResult('C', 7, 1),   // total 8  -> rang 2
      makeResult('A', 5, 3),   // total 8  -> rang 3
    ]);

    const second = nextTurn(combat);
    const third = nextTurn(second);

    expect(second.activeRank).toBe(2);
    expect(third.activeRank).toBe(3);
  });

  it("Passe au round suivant après le dernier rang", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);

    const next = nextTurn(nextTurn(combat));

    expect(next.round).toBe(2);
    expect(next.activeRank).toBe(1);
  });

  it("Saute le rang dont tous les combattants sont à terre", () => {
    const combat = startCombat([
      makeResult('A', 5, 9),       // rang 1
      makeDownResult('B', 5, 6),   // rang 2, à terre
      makeResult('C', 5, 3),       // rang 3
    ]);

    expect(nextTurn(combat).activeRank).toBe(3);
  });

  it("Fait jouer un groupe simultané dont un seul membre est à terre", () => {
    const combat = startCombat([
      makeResult('A', 8, 9),       // rang 1
      makeDownResult('B', 7, 1),   // rang 2 (simultané avec C)
      makeResult('C', 7, 1),       // rang 2
    ]);

    expect(nextTurn(combat).activeRank).toBe(2);
  });

  it("Passe au round suivant quand les derniers rangs sont à terre", () => {
    const combat = startCombat([makeResult('A', 5, 9), makeDownResult('B', 5, 3)]);

    const next = nextTurn(combat);

    expect(next.round).toBe(2);
    expect(next.activeRank).toBe(1);
  });

  it("Ne modifie pas le combat d'origine", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    Object.freeze(combat);

    const next = nextTurn(combat);

    expect(next).not.toBe(combat);
    expect(combat.activeRank).toBe(1);
  });
});