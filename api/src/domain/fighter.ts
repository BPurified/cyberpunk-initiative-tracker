import { ValidationError } from './errors';

export type FighterType = 'joueur' | 'pnj';

export interface Fighter {
  name: string;
  type: FighterType;
  reflexes: number;
  body: number;
  will: number;
  maxHp: number;
  hp: number;
  healUsed: boolean;
}

export function calculateMaxHp(body: number, will: number): number {
  return 10 + (5 * (Math.ceil((body + will) / 2)));
}

export function createFighter(name: string, type: FighterType, reflexes: number, body: number, will: number): Fighter {
  if (name.trim() === '') {
    throw new ValidationError('Merci de renseigner un nom valide pour le combattant.');
  }
  assertValidStat(reflexes, 'des réflexes');
  assertValidStat(body, 'du corps');
  assertValidStat(will, 'de la volonté');

  const maxHp = calculateMaxHp(body, will);
  return {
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

const MIN_STAT = 2;
const MAX_STAT = 8;

function assertValidStat(value: number, label: string): void {
  if (!Number.isInteger(value) || value < MIN_STAT || value > MAX_STAT) {
    throw new ValidationError(
      `La valeur ${label} doit être un nombre entier entre ${MIN_STAT} et ${MAX_STAT}.`,
    );
  }
}