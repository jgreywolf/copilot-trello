import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { boardService } from './boardService';
import { listService } from './listService';
import { cardService } from './cardService';
import { userService } from './userService';
import { supabase } from './supabaseClient';
import type { Board, List, Card, User } from '../client/models/models';

let testBoardId: number;

beforeAll(async () => {
  // Create a test board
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
  // Clean up test board
  await boardService.deleteBoard(testBoardId);
});

describe('supabaseService - Boards', () => {
  it('should fetch boards', async () => {
  const boards = await boardService.getBoards();
    expect(Array.isArray(boards)).toBe(true);
    expect(boards.some(b => b.id === testBoardId)).toBe(true);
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

describe('supabaseService - Lists', () => {
  let testListId: number;
  it('should create and fetch a list', async () => {
    const list: List = {
      id: Date.now(),
      name: 'Test List',
      position: 0,
      cards: []
    };
    await listService.updateList(list);
    testListId = list.id;
  const lists = await listService.getLists(testBoardId);
  expect(lists.some((l: List) => l.id === testListId)).toBe(true);
  });

  it('should update a list', async () => {
  const lists = await listService.getLists(testBoardId);
  const list = lists.find((l: List) => l.id === testListId);
    expect(list).not.toBeUndefined();
    if (list) {
      list.name = 'Updated Test List';
      await listService.updateList(list);
  const updated = (await listService.getLists(testBoardId)).find((l: List) => l.id === testListId);
      expect(updated?.name).toBe('Updated Test List');
    }
  });

  afterAll(async () => {
    // Clean up test list
    await supabase.from('lists').delete().eq('id', testListId);
  });
});

describe('supabaseService - Cards', () => {
  let testCardId: number;
  let testListId: number;
  beforeAll(async () => {
    // Create a test list for cards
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
    // Clean up test card and list
    await supabase.from('cards').delete().eq('id', testCardId);
    await supabase.from('lists').delete().eq('id', testListId);
  });
});

describe('supabaseService - Users', () => {
  it('should fetch users', async () => {
  const users = await userService.getUsers();
    expect(Array.isArray(users)).toBe(true);
  });
});
describe('userService', () => {
  it('should fetch users', async () => {
    const users = await userService.getUsers();
    expect(Array.isArray(users)).toBe(true);
  });
});
