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

  // Le dé des joueurs est tiré par l'application ; pour un PNJ, le dé est lancé par le MJ.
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

export interface TurnEntry {
  result: InitiativeResult;
  rank: number;
  simultaneous: boolean;
}

function compareInitiative(a: InitiativeResult, b: InitiativeResult): number {
  // Le total détermine l'ordre principal ; les Réflexes départagent les totaux égaux.
  if (b.total !== a.total) {
    return b.total - a.total;
  }
  return b.fighter.reflexes - a.fighter.reflexes;
}

function isSameGroup(a: InitiativeResult, b: InitiativeResult): boolean {
  // En cas d'égalité de total et de Réflexes, les combattants sont dans le même groupe.
  return a.total === b.total && a.fighter.reflexes === b.fighter.reflexes;
}

export function sortInitiative(results: InitiativeResult[]): TurnEntry[] {
  const sorted = [...results].sort(compareInitiative);

  const turnEntries: TurnEntry[] = [];
  let currentRank = 1;
  let previousResult: InitiativeResult | undefined;

  for (let i = 0; i < sorted.length; i++) {
    const result = sorted[i];
    const sameAsPrevious =
      previousResult !== undefined && isSameGroup(result, previousResult);

    // On vérifie si les combattants adjacents sont dans le même groupe pour déterminer s'ils agissent simultanément.
    const isSimultaneous =
      sameAsPrevious ||
      (sorted[i + 1] !== undefined && isSameGroup(result, sorted[i + 1]));

    // Les membres d'un même groupe partagent un rang ; chaque nouveau groupe (même composé d'un seul membre) avance d'un rang.
    if (!sameAsPrevious && i > 0) {
      currentRank = currentRank + 1;
    }

    turnEntries.push({
      result,
      rank: currentRank,
      simultaneous: isSimultaneous,
    });

    previousResult = result;
  }

  return turnEntries;
}