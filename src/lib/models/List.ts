import type { Card } from './Card';

export interface List {
  id: number;
  name: string;
  position: number;
  boardId: number;
  cards: Card[];
}
