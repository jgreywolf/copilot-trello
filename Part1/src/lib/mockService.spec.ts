import { describe, it, expect, beforeEach } from 'vitest';
import { mockService } from '$lib/mockService';
import type { User, Board, List, Card } from '$lib/models';

describe('MockService', () => {
  describe('getBoards', () => {
    it('should return an array of boards', () => {
      const boards = mockService.getBoards();
      expect(Array.isArray(boards)).toBe(true);
      expect(boards.length).toBeGreaterThan(0);
    });

    it('should return boards with required properties', () => {
      const boards = mockService.getBoards();
      const board = boards[0];
      
      expect(board).toHaveProperty('id');
      expect(board).toHaveProperty('title');
      expect(board).toHaveProperty('lists');
      expect(board).toHaveProperty('members');
      expect(typeof board.id).toBe('number');
      expect(typeof board.title).toBe('string');
      expect(Array.isArray(board.lists)).toBe(true);
      expect(Array.isArray(board.members)).toBe(true);
    });
  });

  describe('getBoard', () => {
    it('should return a board by id', () => {
      const board = mockService.getBoard(1);
      expect(board).toBeDefined();
      expect(board?.id).toBe(1);
    });

    it('should return undefined for non-existent board', () => {
      const board = mockService.getBoard(999);
      expect(board).toBeUndefined();
    });
  });

  describe('updateBoard', () => {
    it('should update an existing board', () => {
      const originalBoard = mockService.getBoard(1)!;
      const updatedTitle = 'Updated Board Title';
      
      const updatedBoard = {
        ...originalBoard,
        title: updatedTitle
      };
      
      mockService.updateBoard(updatedBoard);
      const retrievedBoard = mockService.getBoard(1);
      
      expect(retrievedBoard?.title).toBe(updatedTitle);
    });
  });

  describe('getUsers', () => {
    it('should return an array of users', () => {
      const users = mockService.getUsers();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
    });

    it('should return users with required properties', () => {
      const users = mockService.getUsers();
      const user = users[0];
      
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('username');
      expect(user).toHaveProperty('email');
      expect(typeof user.id).toBe('number');
      expect(typeof user.username).toBe('string');
      expect(typeof user.email).toBe('string');
    });
  });

  describe('getLabels', () => {
    it('should return an array of labels', () => {
      const labels = mockService.getLabels();
      expect(Array.isArray(labels)).toBe(true);
      expect(labels.length).toBeGreaterThan(0);
    });

    it('should return labels with required properties', () => {
      const labels = mockService.getLabels();
      const label = labels[0];
      
      expect(label).toHaveProperty('id');
      expect(label).toHaveProperty('name');
      expect(label).toHaveProperty('color');
      expect(typeof label.id).toBe('number');
      expect(typeof label.name).toBe('string');
      expect(typeof label.color).toBe('string');
    });
  });
});

describe('Data Models', () => {
  describe('Board structure', () => {
    it('should have lists with cards', () => {
      const board = mockService.getBoard(1)!;
      expect(board.lists.length).toBeGreaterThan(0);
      
      const listWithCards = board.lists.find(list => list.cards.length > 0);
      expect(listWithCards).toBeDefined();
    });

    it('should have cards with proper structure', () => {
      const board = mockService.getBoard(1)!;
      const card = board.lists[0].cards[0];
      
      expect(card).toHaveProperty('id');
      expect(card).toHaveProperty('title');
      expect(card).toHaveProperty('description');
      expect(card).toHaveProperty('createdBy');
      expect(card).toHaveProperty('createdAt');
      expect(card).toHaveProperty('position');
      expect(card).toHaveProperty('comments');
      expect(card).toHaveProperty('labels');
      
      expect(card.createdAt).toBeInstanceOf(Date);
      expect(Array.isArray(card.comments)).toBe(true);
      expect(Array.isArray(card.labels)).toBe(true);
    });

    it('should have overdue cards for testing', () => {
      const board = mockService.getBoard(1)!;
      const overdueCard = board.lists
        .flatMap(list => list.cards)
        .find(card => card.dueDate && card.dueDate < new Date());
      
      expect(overdueCard).toBeDefined();
      expect(overdueCard?.dueDate).toBeInstanceOf(Date);
    });
  });
});
