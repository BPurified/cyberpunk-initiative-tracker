import { startCombat, nextTurn, Combat, addFighter, removeFighter } from '../../src/domain/combat';
import { rollInitiative, sortInitiative } from '../../src/domain/initiative';
import { ValidationError } from '../../src/domain/errors';
import { makeResult, makeDownResult, resetFighterIds, makeFighter } from '../helpers/fighters';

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

  it("Renvoie une erreur si tout le monde est à terre", () => {
    
  });

  it("Ne modifie pas le combat d'origine", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const snapshot = structuredClone(combat);
    
    nextTurn(combat);

    expect(combat).toEqual(snapshot);
    expect(combat.activeRank).toBe(1);
  });
});

// Tests pour l'ajout d'un combattant à la liste de l'initiative.
describe('addFighter', () => {
  // Réinitialise les IDs des combattants avant chaque test pour éviter les conflits d'ID.
  beforeEach(() => resetFighterIds());

  it("Ajoute un combattant à la liste d'attente de l'initiative", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter = makeResult('C', 5, 6);

    const updatedCombat = addFighter(combat, newFighter);

    expect(updatedCombat.pending).toEqual([newFighter]);
  });

  it("Ne modifie pas le combat d'origine", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const snapshot = structuredClone(combat);
    const newFighter = makeResult('C', 5, 6);

    nextTurn(combat);

    expect(combat).toEqual(snapshot);
  });

  it("Laisse l'ordre en cours inchangé", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter = makeResult('C', 5, 6);

    const updatedCombat = addFighter(combat, newFighter);

    expect(updatedCombat.entries).toEqual(combat.entries);
  });

  it("Garde le nouveau combattant en attente jusqu'au round suivant", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter = makeResult('C', 5, 6);

    const updatedCombat = addFighter(combat, newFighter);
    const nextRankCombat = nextTurn(updatedCombat);

    expect(names(nextRankCombat)).toEqual(['B', 'A']);
  });

  it("Ajoute le nouveau combattant au prochain round", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter = makeResult('C', 5, 6);

    const updatedCombat = addFighter(combat, newFighter);

    const nextRoundCombat = nextTurn(nextTurn(updatedCombat));

    expect(names(nextRoundCombat)).toEqual(['B', 'C', 'A']);
  });

  it("Vide la file d'attente au round suivant", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter = makeResult('C', 5, 6);

    const updatedCombat = addFighter(combat, newFighter);

    const nextRoundCombat = nextTurn(nextTurn(updatedCombat));

    expect(nextRoundCombat.round).toEqual(2);
    expect(nextRoundCombat.activeRank).toEqual(1);
    expect(nextRoundCombat.pending).toEqual([]);
  });

  it("Ajoute plusieurs combattants à la liste d'attente et les intègre correctement au round suivant", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter1 = makeResult('C', 5, 6);
    const newFighter2 = makeResult('D', 5, 7);
    const newFighter3 = makeResult('E', 5, 2);

    const updatedCombat = addFighter(addFighter(addFighter(combat, newFighter1), newFighter2), newFighter3);

    const nextRoundCombat = nextTurn(nextTurn(updatedCombat));

    expect(names(nextRoundCombat)).toEqual(['B', 'D', 'C', 'A', 'E']);
  });

  it("Refuse d'ajouter un combattant dont l'identifiant est déjà présent dans la liste", () => {    
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const duplicate = rollInitiative(makeFighter('JJ', 'joueur', 7, 6, 5, combat.entries[0].result.fighter.id), jest.fn(() => 6));

    expect(() => addFighter(combat, duplicate)).toThrow(ValidationError);
  });

  it("Refuse d'ajouter deux fois un combattant en attente", () => {    
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter1 = makeResult('C', 5, 6);
    const updatedCombat = addFighter(combat, newFighter1);

    expect(() => addFighter(updatedCombat, newFighter1)).toThrow(ValidationError);
  });
});

// Tests pour la suppression d'un combattant de la liste de l'initiative.
describe('removeFighter', () => {  
  it("Supprime un combattant de la liste d'initiative", () => {
    const a = makeResult('A', 5, 3);
    const combat = startCombat([a, makeResult('B', 5, 9)]);
    const updatedCombat = removeFighter(combat, a.fighter.id);

    expect(names(updatedCombat)).toEqual(['B']);
    expect(updatedCombat.entries.length).toBe(1);
  });

  it("Ne modifie pas le combat d'origine", () => {
    const a = makeResult('A', 5, 3);
    const combat = startCombat([a, makeResult('B', 5, 9)]);
    const snapshot = structuredClone(combat);

    nextTurn(combat);

    expect(combat).toEqual(snapshot);
  });

  it("Refuse de supprimer un combattant inconnu", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    
    expect(() => removeFighter(combat, 'non-existent-id')).toThrow(ValidationError);
  });

  it("Supprime un combattant même s'il est à terre", () => {
    const a = makeDownResult('A', 5, 3);
    const combat = startCombat([a, makeResult('B', 5, 9)]);
    const updatedCombat = removeFighter(combat, a.fighter.id);

    expect(names(updatedCombat)).toEqual(['B']);
  });

  it("Supprime un combattant du rang actif avec deux combattants simultanés et retire le flag 'simultaneous' du combattant restant", () => {

  });

  it("Supprime un combattant d'un rang suivant qui n'est pas actif sans impacter le rang actif", () => {
    const a = makeResult('A', 5, 3);
    const combat = startCombat([a, makeResult('B', 5, 9), makeResult('C', 5, 6)]);
    const nextRankCombat = nextTurn(combat);
    const updatedCombat = removeFighter(nextRankCombat, a.fighter.id);

    expect(updatedCombat.activeRank).toBe(2);
  });

  it("Supprime le seul combattant d'un rang précédent qui n'est pas actif et adapte le numéro du rang actif", () => {
    const b = makeResult('B', 5, 9);
    const combat = startCombat([makeResult('A', 5, 3), b, makeResult('C', 5, 6)]);
    const nextRankCombat = nextTurn(combat);
    const updatedCombat = removeFighter(nextRankCombat, b.fighter.id);

    expect(updatedCombat.activeRank).toBe(1);
  });

  it("Passe au groupe suivant quand on retire le seul combattant actif", () => {
    const a = makeResult('A', 5, 3);   // total 8  -> rang 3
    const b = makeResult('B', 5, 9);   // total 14 -> rang 1
    const c = makeResult('C', 5, 6);   // total 11 -> rang 2
    const combat = startCombat([a, b, c]);   // actif : B

    const updated = removeFighter(combat, b.fighter.id);

    expect(names(updated)).toEqual(['C', 'A']);
    expect(updated.activeRank).toBe(1);   // C est devenu le premier rang
    expect(updated.round).toBe(1);
  });

  it("Passe au round suivant quand on retire le dernier combattant du rang actif et ajoute les combattants en attente", () => {

  });

  it("Supprime un combattant en attente", () => {
    const combat = startCombat([makeResult('A', 5, 3), makeResult('B', 5, 9)]);
    const newFighter = makeResult('C', 5, 6);

    const updatedCombat = addFighter(combat, newFighter);
    expect(updatedCombat.pending).toEqual([newFighter]);
    
    const updated = removeFighter(updatedCombat, newFighter.fighter.id);
    expect(updated.pending).toEqual([]);
  });
});