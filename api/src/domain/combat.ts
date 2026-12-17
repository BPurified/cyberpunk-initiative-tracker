import { ValidationError } from './errors';
import { InitiativeResult, sortInitiative, TurnEntry } from './initiative';

export interface Combat {
  entries: TurnEntry[];
  round: number;
  activeRank: number;
  pending: InitiativeResult[];
}

// Démarre un nouveau combat avec les résultats d'initiative fournis.
export function startCombat(results: InitiativeResult[]): Combat {
  if (results.length === 0) {
    throw new ValidationError("Un combat doit avoir au moins un combattant.");
  }

  const sortedResults = sortInitiative(results);
  const activeRank = playableRanks(sortedResults)[0];

  // Si aucun combattant n'a de PV > 0, on ne peut pas démarrer le combat.
  if (activeRank === undefined) {
    throw new ValidationError("Aucun combattant ne peut jouer.");
  }

  return { entries: sortedResults, round: 1, activeRank, pending: [] };
}

// Passe au rang suivant dans le round de combat ou au prochain round.
export function nextTurn(combat: Combat): Combat {
  const ranks = playableRanks(combat.entries);
  const next = ranks.find(rank => rank > combat.activeRank);

  // Si aucun rang supérieur n'est trouvé, on passe au round suivant et on revient au premier rang jouable.
  if (next === undefined) {
    return { ...combat, round: combat.round +1, activeRank: ranks[0] };
  }
      
  return {
    ...combat,
    activeRank: next,
  };
}

// Vérifie si un combattant peut jouer (c'est-à-dire s'il a des PV > 0).
function canPlay(entry: TurnEntry): boolean {
  return entry.result.fighter.hp > 0;
}

// Retourne une liste des rangs jouables (c'est-à-dire ceux où au moins un combattant a encore des PV).
function playableRanks(entries: TurnEntry[]): number[] {
  const ranks = entries.filter(canPlay).map(entry => entry.rank);
  return [...new Set(ranks)];
}