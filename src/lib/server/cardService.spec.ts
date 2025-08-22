import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { cardService } from './cardService';
import { listService } from './listService';
import { supabase } from './supabaseClient';
import type { Card, List } from '../client/models/models';

let testCardId: number;
let testListId: number;

describe('cardService', () => {
  beforeAll(async () => {
    testListId = Date.now();
    const list: List = {
      id: testListId,
      name: 'Card List',
      position: 0,
      cards: []
    };
    await listService.updateList(list);
  });

  it('should create and fetch a card', async () => {
    const card: Card = {
      id: Date.now(),
      title: 'Test Card',
      description: 'desc',
      createdBy: { id: 1, username: 'testuser', email: 'test@example.com' },
      createdAt: new Date(),
      dueDate: undefined,
      position: 0,
      archivedOn: undefined,
      comments: [],
      labels: [],
      assignedTo: undefined
    };
    await cardService.updateCard(card);
    testCardId = card.id;
    const cards = await cardService.getCards(testListId);
    expect(cards.some((c: Card) => c.id === testCardId)).toBe(true);
  });

  it('should update a card', async () => {
    const cards = await cardService.getCards(testListId);
    const card = cards.find((c: Card) => c.id === testCardId);
    expect(card).not.toBeUndefined();
    if (card) {
      card.title = 'Updated Test Card';
      await cardService.updateCard(card);
      const updated = (await cardService.getCards(testListId)).find((c: Card) => c.id === testCardId);
      expect(updated?.title).toBe('Updated Test Card');
    }
  });

  afterAll(async () => {
    await supabase.from('cards').delete().eq('id', testCardId);
    await supabase.from('lists').delete().eq('id', testListId);
  });
});
