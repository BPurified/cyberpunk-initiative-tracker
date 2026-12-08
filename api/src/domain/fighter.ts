export type FighterType = 'player' | 'npc';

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

export function calculateMaxHp(body: number, will: number): number {
    return 10 + (5 * (Math.ceil((body + will) / 2)));
}