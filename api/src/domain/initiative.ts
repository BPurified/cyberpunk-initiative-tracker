import { ValidationError } from "./errors";
import { Fighter } from "./fighter";

export interface InitiativeResult {
  fighter: Fighter;
  d10: number;
  total: number;
}

export function rollInitiative(
  fighter: Fighter,
  rollD10: () => number,
  manualD10?: number,
): InitiativeResult {
  if (fighter.type === 'joueur' && manualD10 !== undefined) {
    throw new ValidationError(
      'Un jet de d10 ne peut être fourni que pour un PNJ.',
    );
  }

  const d10 = fighter.type === 'pnj'
    ? manualD10
    : rollD10();

  if (d10 === undefined) {
    throw new ValidationError('Merci de renseigner le jet de d10 du PNJ.');
  }

  if (!Number.isInteger(d10) || d10 < 1 || d10 > 10) {
    throw new ValidationError('Le jet de d10 doit être un nombre entier entre 1 et 10.');
  }

  return {
    fighter,
    d10,
    total: fighter.reflexes + d10,
  };
}