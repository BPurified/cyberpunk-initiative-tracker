import { createFighter, Fighter, FighterType } from '../../src/domain/fighter';
import { InitiativeResult, rollInitiative } from '../../src/domain/initiative';

let nextId = 1;

export function resetFighterIds(): void {
  nextId = 1;
}

export function makeFighter(
  name: string,
  type: FighterType = 'joueur',
  reflexes = 5,
  body = 5,
  will = 5,
  id = `fighter-${nextId++}`,
): Fighter {
  return createFighter(id, name, type, reflexes, body, will);
}

// Une fonction utilitaire pour créer un résultat d'initiative à partir d'un nom, de Réflexes et d'un jet de d10.
export function makeResult(name: string, reflexes: number, d10: number): InitiativeResult {
  return rollInitiative(makeFighter(name, 'joueur', reflexes), () => d10);
}

// Une fonction utilitaire pour créer un résultat d'initiative pour un combattant avec 0 PV, représentant un combattant hors de combat.
export function makeDownResult(name: string, reflexes: number, d10: number): InitiativeResult {
  const result = makeResult(name, reflexes, d10);
  return { ...result, fighter: { ...result.fighter, hp: 0 } };
}