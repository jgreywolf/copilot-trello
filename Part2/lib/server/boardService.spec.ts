import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { BoardService } from './boardService';
import { InMemoryStorage } from './storage/InMemoryStorage';
import type { Board } from '../models';

let boardService: BoardService;
let storage: InMemoryStorage;
let testBoardId: number;

beforeAll(async () => {
  // Create a fresh InMemoryStorage instance for testing
  storage = new InMemoryStorage();
  boardService = new BoardService(storage);
  
  // Create a new board instead of trying to update a non-existent one
  const createdBoard = await boardService.createBoard('Test Board');
  testBoardId = createdBoard.id;
});

afterAll(async () => {
  if (testBoardId) {
    await boardService.deleteBoard(testBoardId);
  }
});

describe('boardService', () => {
  it('should fetch boards', async () => {
    const boards = await boardService.getBoards();
    expect(Array.isArray(boards)).toBe(true);
    expect(boards.some((b: Board) => b.id === testBoardId)).toBe(true);
  });

  it('should fetch a board by id', async () => {
    const board = await boardService.getBoard(testBoardId);
    expect(board).not.toBeNull();
    expect(board?.title).toBe('Test Board');
  });

  it('should update a board', async () => {
    const board = await boardService.getBoard(testBoardId);
    expect(board).not.toBeNull();
    if (board) {
      board.title = 'Updated Test Board';
      await boardService.updateBoard(board);
      const updated = await boardService.getBoard(testBoardId);
      expect(updated?.title).toBe('Updated Test Board');
    }
  });

    it('should add a list to a board', async () => {
      const list = {
        id: Date.now(),
        name: 'Test List for Board',
        position: 0,
        boardId: testBoardId,
        cards: []
      };
      await boardService.addList(testBoardId, list);
      const { ListService } = await import('./listService');
      const listService = new ListService(storage);
      const lists = await listService.getLists(testBoardId);
      expect(lists.some((l) => l.id === list.id)).toBe(true);
    });
});
