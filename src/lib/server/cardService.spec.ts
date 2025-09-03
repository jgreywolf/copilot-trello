import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { CardService } from './cardService';
import { ListService } from './listService';
import { InMemoryStorage } from './storage/InMemoryStorage';
import type { Card, List } from '../models';

let cardService: CardService;
let listService: ListService;
let testCardId: number;
let testListId: number;

describe('cardService', () => {
  beforeAll(async () => {
    // Create a shared InMemoryStorage instance for testing
    const storage = new InMemoryStorage();
    cardService = new CardService(storage);
    listService = new ListService(storage);
    
    // Create a test list first
    const createdList = await listService.addList(1, { 
      name: 'Card List',
      position: 0
    });
    testListId = createdList.id;
  });

  it('should create and fetch a card', async () => {
    const cardData = {
      title: 'Test Card',
      description: 'desc',
      createdBy: { id: 1, username: 'testuser', email: 'test@example.com' },
      position: 0
    };
    const createdCard = await cardService.addCard(testListId, cardData);
    testCardId = createdCard.id;
    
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
    if (testCardId) {
      await cardService.deleteCard(testCardId);
    }
    if (testListId) {
      await listService.deleteList(testListId);
    }
  });
});
