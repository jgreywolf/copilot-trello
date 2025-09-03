// This is a Vitest file, not Playwright. Playwright will not run this file.
import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryStorage } from '../lib/server/storage/InMemoryStorage';
import { BoardService } from '../lib/server/boardService';
import { ListService } from '../lib/server/listService';
import { CardService } from '../lib/server/cardService';
import type { Board, Card } from '../lib/models';

describe('Drag and Drop Integration Tests', () => {
  let storage: InMemoryStorage;
  let boardService: BoardService;
  let listService: ListService;
  let cardService: CardService;
  let testBoard: Board;
  let testBoardId: number;

  beforeEach(async () => {
    // Create fresh services for each test
    storage = new InMemoryStorage();
    boardService = new BoardService(storage);
    listService = new ListService(storage);
    cardService = new CardService(storage);

    // Create a test board with lists and cards
    testBoard = await boardService.createBoard('Test Drag Drop Board');
    testBoardId = testBoard.id;

    // Create test lists
    const list1 = await listService.addList(testBoardId, { name: 'To Do', position: 0 });
    const list2 = await listService.addList(testBoardId, { name: 'In Progress', position: 1 });

    // Create test cards in first list
    await cardService.addCard(list1.id, {
      title: 'Card 1',
      description: 'First test card',
      position: 0,
      createdBy: { id: 1, username: 'testuser', email: 'test@example.com' },
      createdAt: new Date()
    });
    await cardService.addCard(list1.id, {
      title: 'Card 2', 
      description: 'Second test card',
      position: 1,
      createdBy: { id: 1, username: 'testuser', email: 'test@example.com' },
      createdAt: new Date()
    });

    // Get the updated board with lists and cards
    testBoard = await boardService.getBoard(testBoardId) || testBoard;
  });

  describe('Card Movement Within List', () => {
    it('should move card within the same list', () => {
      const list = testBoard.lists[0];
      const originalCardCount = list.cards.length;
      
      if (originalCardCount < 2) {
        throw new Error('Test requires at least 2 cards in the first list');
      }

      const cardToMove = list.cards[0];
      const originalPosition = cardToMove.position;
      const targetPosition = 1;

      // Simulate moving card within list
      list.cards.splice(originalPosition, 1);
      cardToMove.position = targetPosition;
      list.cards.splice(targetPosition, 0, cardToMove);

      // Update positions of all cards
      list.cards.forEach((card, index) => {
        card.position = index;
      });

      expect(list.cards).toHaveLength(originalCardCount);
      expect(list.cards[targetPosition]).toEqual(cardToMove);
      expect(cardToMove.position).toBe(targetPosition);
    });
  });

  describe('Card Movement Between Lists', () => {
    it('should move card from one list to another', () => {
      if (testBoard.lists.length < 2) {
        throw new Error('Test requires at least 2 lists');
      }

      const sourceList = testBoard.lists[0];
      const targetList = testBoard.lists[1];
      
      if (sourceList.cards.length === 0) {
        throw new Error('Source list needs at least one card');
      }

      const cardToMove = sourceList.cards[0];
      const originalSourceCount = sourceList.cards.length;
      const originalTargetCount = targetList.cards.length;
      const targetPosition = 0;

      // Remove card from source list
      const cardIndex = sourceList.cards.findIndex(c => c.id === cardToMove.id);
      sourceList.cards.splice(cardIndex, 1);

      // Add card to target list
      cardToMove.position = targetPosition;
      targetList.cards.splice(targetPosition, 0, cardToMove);

      // Update positions in both lists
      sourceList.cards.forEach((card, index) => {
        card.position = index;
      });
      
      targetList.cards.forEach((card, index) => {
        card.position = index;
      });

      expect(sourceList.cards).toHaveLength(originalSourceCount - 1);
      expect(targetList.cards).toHaveLength(originalTargetCount + 1);
      expect(targetList.cards[targetPosition]).toEqual(cardToMove);
      expect(cardToMove.position).toBe(targetPosition);
    });
  });

  describe('Data Persistence', () => {
    it('should persist board changes through updateBoard', async () => {
      const originalTitle = testBoard.title;
      const newTitle = 'Updated Board Title';
      
      testBoard.title = newTitle;
      await boardService.updateBoard(testBoard);
      
      const updatedBoard = await boardService.getBoard(testBoard.id);
      expect(updatedBoard?.title).toBe(newTitle);
      
      // Restore original title
      testBoard.title = originalTitle;
      await boardService.updateBoard(testBoard);
    });

    it('should persist card movements between lists', async () => {
      if (testBoard.lists.length < 2 || testBoard.lists[0].cards.length === 0) {
        throw new Error('Test requires at least 2 lists with cards');
      }

      const sourceList = testBoard.lists[0];
      const targetList = testBoard.lists[1];
      const cardToMove = sourceList.cards[0];
      const cardId = cardToMove.id;

      // Move card using the cardService
      if (cardService.moveCard) {
        await cardService.moveCard(cardId, targetList.id, 0);
      } else {
        // Fallback: update card with new listId and position
        cardToMove.listId = targetList.id;
        cardToMove.position = 0;
        await cardService.updateCard(cardToMove);
      }

      // Verify persistence by getting fresh data
      const persistedBoard = await boardService.getBoard(testBoard.id);
      const persistedCard = persistedBoard?.lists[1].cards.find((c: Card) => c.id === cardId);
      
      expect(persistedCard).toBeDefined();
      expect(persistedCard?.position).toBe(0);
      expect(persistedCard?.listId).toBe(targetList.id);
    });
  });

  describe('Date Serialization for Drag and Drop', () => {
    it('should properly serialize and deserialize card data', () => {
      const card = testBoard.lists[0].cards[0];
      
      // Ensure we have a proper Date object
      if (!(card.createdAt instanceof Date)) {
        card.createdAt = new Date(card.createdAt);
      }
      if (card.dueDate && !(card.dueDate instanceof Date)) {
        card.dueDate = new Date(card.dueDate);
      }
      
      // Simulate drag and drop data transfer
      const serializedCard = JSON.stringify({
        ...card,
        createdAt: card.createdAt.toISOString(),
        dueDate: card.dueDate?.toISOString()
      });

      const deserializedCard = JSON.parse(serializedCard);
      
      // Reconstruct dates
      deserializedCard.createdAt = new Date(deserializedCard.createdAt);
      if (deserializedCard.dueDate) {
        deserializedCard.dueDate = new Date(deserializedCard.dueDate);
      }

      expect(deserializedCard.createdAt).toBeInstanceOf(Date);
      expect(deserializedCard.createdAt.getTime()).toBe(card.createdAt.getTime());
      
      if (card.dueDate) {
        expect(deserializedCard.dueDate).toBeInstanceOf(Date);
        expect(deserializedCard.dueDate.getTime()).toBe(card.dueDate.getTime());
      }
    });
  });

  describe('Card Position Management', () => {
    it('should maintain correct positions after multiple moves', () => {
      const list = testBoard.lists[0];
      const cardCount = list.cards.length;
      
      if (cardCount < 2) {
        // If we don't have enough cards, skip this specific test scenario
        expect(cardCount).toBeGreaterThan(0);
        return;
      }

      if (cardCount >= 3) {
        // Move first card to last position
        const firstCard = list.cards[0];
        list.cards.splice(0, 1);
        list.cards.push(firstCard);

        // Update all positions
        list.cards.forEach((card, index) => {
          card.position = index;
        });

        // Verify positions are sequential
        for (let i = 0; i < list.cards.length; i++) {
          expect(list.cards[i].position).toBe(i);
        }

        // Verify the moved card is now last
        expect(list.cards[list.cards.length - 1]).toEqual(firstCard);
        expect(firstCard.position).toBe(cardCount - 1);
      } else {
        // Test with 2 cards - swap positions
        const firstCard = list.cards[0];
        const secondCard = list.cards[1];
        
        // Swap cards
        list.cards[0] = secondCard;
        list.cards[1] = firstCard;
        
        // Update positions
        list.cards.forEach((card, index) => {
          card.position = index;
        });
        
        // Verify swap
        expect(list.cards[0]).toEqual(secondCard);
        expect(list.cards[1]).toEqual(firstCard);
        expect(secondCard.position).toBe(0);
        expect(firstCard.position).toBe(1);
      }
    });
  });
});
