import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { boardService } from './boardService';
import { supabase } from './supabaseClient';
import type { Board } from '../client/models/models';

let testBoardId: number;

beforeAll(async () => {
  const board: Board = {
    id: Date.now(),
    title: 'Test Board',
    lists: [],
    members: [],
  };
  await boardService.updateBoard(board);
  testBoardId = board.id;
});

afterAll(async () => {
  await boardService.deleteBoard(testBoardId);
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
});
