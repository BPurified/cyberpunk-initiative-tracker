import { Fighter } from "./fighter";
import { ValidationError } from "./errors";

// Résultat d'un jet d'initiative pour un combattant donné.
export interface InitiativeResult {
  fighter: Fighter;
  d10: number;
  total: number;
}

// Une entrée de tour représente un combattant dans l'ordre d'initiative, avec son rang et si d'autres combattants agissent simultanément.
export interface TurnEntry {
  result: InitiativeResult;
  rank: number;
  simultaneous: boolean;
}

// Un tour de combat est composé d'une liste d'entrées de tour, chacune représentant un combattant et son rang dans l'ordre d'initiative, ainsi que les potentiels nouveaux combattants.
export interface Combat {
  entries: TurnEntry[];
  round: number;
  activeRank: number;
  pending: InitiativeResult[];
}

// Lance un jet d'initiative pour un combattant donné, en utilisant la fonction de lancer de d10 fournie.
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

// Compare deux résultats d'initiative pour déterminer leur ordre dans le tour de combat.
function compareInitiative(a: InitiativeResult, b: InitiativeResult): number {
  // Le total détermine l'ordre principal ; les Réflexes départagent les totaux égaux.
  if (b.total !== a.total) {
    return b.total - a.total;
  }
  return b.fighter.reflexes - a.fighter.reflexes;
}

// Vérifie si deux résultats d'initiative appartiennent au même groupe (même total et même Réflexes).
function isSameGroup(a: InitiativeResult, b: InitiativeResult): boolean {
  return a.total === b.total && a.fighter.reflexes === b.fighter.reflexes;
}

// Trie les résultats d'initiative et attribue un rang à chaque combattant, en marquant les égalités comme simultanées.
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

// Démarre un nouveau combat avec les résultats d'initiative fournis.
export function startCombat(results: InitiativeResult[]): Combat {
  const entries = sortInitiative(results);
  return {
    entries,
    round: 1,
    activeRank: 1,
    pending: [],
  };
}

// Passe au rang suivant dans le tour de combat ou au prochain tour.
export function nextTurn(combat: Combat): Combat {
  const nextRank = combat.activeRank + 1;
  const maxRank = Math.max(...combat.entries.map(entry => entry.rank));
  let newEntries;

  // Si le rang suivant dépasse le maximum, on passe au tour suivant et on revient au rang 1.
  if (nextRank > maxRank) {
    // Si des combattants ont été ajoutés pendant le tour, on les intègre dans l'ordre d'initiative pour le tour suivant.
    if(combat.pending.length > 0) {
      newEntries = sortInitiative([...combat.entries.map(entry => entry.result), ...combat.pending]);
    }
    return {
      ...combat,
      entries: newEntries || combat.entries,
      round: combat.round + 1,
      activeRank: 1,
      pending: [],
    };
  } else {
    return {
      ...combat,
      activeRank: nextRank,
    };
  }
}

// Ajoute un combattant à la liste des combattants en attente pour le prochain tour.
export function addFighter(combat: Combat, result: InitiativeResult): Combat {
  return {
    ...combat,
    pending: [...combat.pending, result],
  };
}

// Supprime un combattant de la liste des combattants du combat.
export function removeFighter(combat: Combat, fighterId: string): Combat {
  const newEntries = combat.entries.filter(entry => entry.result.fighter.id !== fighterId);
  return {
    ...combat,
    entries: newEntries,
  };
}