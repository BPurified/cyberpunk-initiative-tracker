import { ValidationError } from './errors';
import { InitiativeResult, sortInitiative, TurnEntry } from './initiative';

export interface Combat {
  entries: TurnEntry[];
  round: number;
  activeRank: number;
  pending: InitiativeResult[];
}

// Ajoute un combattant à la liste des combattants en attente pour le prochain tour.
export function addFighter(combat: Combat, result: InitiativeResult): Combat {
  if(hasFighter(combat, result.fighter.id)) {
    throw new ValidationError("Un combattant avec cet ID est déjà présent dans le combat.");
  }

  return {
    ...combat,
    pending: [...combat.pending, result],
  };
}

// Supprime un combattant de la liste des combattants du combat.
export function removeFighter(combat: Combat, fighterId: string): Combat {
  if(!hasFighter(combat, fighterId)) {
    throw new ValidationError("Aucun combattant de ce combat ne correspond à l'ID fourni.");
  }
  
  const newEntries = combat.entries.filter(entry => entry.result.fighter.id !== fighterId);
  const newPending = combat.pending.filter(entry => entry.fighter.id !== fighterId);

  return {
    ...combat,
    entries: newEntries,
    pending: newPending,
  };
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
    
    // Si des combattants ont été ajoutés pendant le round, on les intègre dans l'ordre d'initiative pour le round suivant.
    let newEntries;
    if(combat.pending.length > 0) {
      newEntries = sortInitiative([...combat.entries.map(entry => entry.result), ...combat.pending]);
    }

    return { 
      ...combat,
      entries : newEntries? newEntries : combat.entries,
      round: combat.round +1,
      activeRank: ranks[0],
      pending: [],
    };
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

function hasFighter(combat: Combat, id: string): boolean {
  return [
    ...combat.entries.map((entry) => entry.result),
    ...combat.pending,
  ].some((result) => result.fighter.id === id);
}