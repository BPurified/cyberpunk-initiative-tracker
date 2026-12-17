import { ValidationError } from './errors';

export type FighterType = 'joueur' | 'pnj';

export interface Fighter {
  id: string;
  name: string;
  type: FighterType;
  reflexes: number;
  body: number;
  will: number;
  maxHp: number;
  hp: number;
  healUsed: boolean;
}

// La règle donne 10 PV de base, plus 5 PV par point de la moyenne arrondie de Corps et de Volonté.
export function calculateMaxHp(body: number, will: number): number {
  return 10 + (5 * (Math.ceil((body + will) / 2)));
}

export function createFighter(id: string, name: string, type: FighterType, reflexes: number, body: number, will: number): Fighter {
  // Vérifier et stocker le nom nettoyé évite les noms vides ou entourés d'espaces.
  if (name.trim() === '') {
    throw new ValidationError('Merci de renseigner un nom valide pour le combattant.');
  }
  assertValidStat(reflexes, 'des réflexes');
  assertValidStat(body, 'du corps');
  assertValidStat(will, 'de la volonté');

  const maxHp = calculateMaxHp(body, will);
  // Un combattant neuf commence au maximum de ses PV et n'a pas encore utilisé son soin.
  return {
    id,
    name: name.trim(),
    type,
    reflexes,
    body,
    will,
    maxHp,
    hp: maxHp,
    healUsed: false
  };
}

// Ces bornes inclusives s'appliquent aux Réflexes, au Corps et à la Volonté.
const MIN_STAT = 2;
const MAX_STAT = 8;

function assertValidStat(value: number, label: string): void {
  if (!Number.isInteger(value) || value < MIN_STAT || value > MAX_STAT) {
    throw new ValidationError(
      `La valeur ${label} doit être un nombre entier entre ${MIN_STAT} et ${MAX_STAT}.`,
    );
  }
}