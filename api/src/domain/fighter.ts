import { ValidationError } from './errors';

export type FighterType = 'player' | 'npc';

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
  if (name === '' || name.trim() === '') {
    throw new ValidationError('Merci de renseigner un nom valide pour le combattant.');
  }
  if (reflexes < 2 || reflexes > 8 || !Number.isInteger(reflexes)) {
    throw new ValidationError('La valeur des réflexes doit être un nombre entier entre 2 et 8.');
  }
  if (body < 2 || body > 8 || !Number.isInteger(body)) {
    throw new ValidationError('La valeur du corps doit être un nombre entier entre 2 et 8.');
  }
  if (will < 2 || will > 8 || !Number.isInteger(will)) {
    throw new ValidationError('La valeur de la volonté doit être un nombre entier entre 2 et 8.');
  }

  const maxHp = calculateMaxHp(body, will);
  return {
    name,
    type,
    reflexes,
    body,
    will,
    maxHp: maxHp,
    hp: maxHp,
    healUsed: false
  };
}