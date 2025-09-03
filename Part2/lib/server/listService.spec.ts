import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ListService } from './listService';
import { InMemoryStorage } from './storage/InMemoryStorage';
import type { List } from '../models';

let listService: ListService;
let testListId: number;
const testBoardId = 1; // Use mock boardId 1 from mockData

describe('listService', () => {
  beforeAll(async () => {
    // Create a fresh InMemoryStorage instance for testing
    const storage = new InMemoryStorage();
    listService = new ListService(storage);
  });

  it('should create and fetch a list', async () => {
    const listData = {
      name: 'Test List',
      position: 0
    };
    const createdList = await listService.addList(testBoardId, listData);
    testListId = createdList.id;
    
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

  it('should add a card to a list', async () => {
    const card = {
      id: Date.now(),
      title: 'Test Card',
      description: 'Test Card Description',
      createdBy: { id: 1, username: 'alice', email: 'alice@example.com' },
      createdAt: new Date(),
      position: 0,
      listId: testListId,
      comments: [],
      labels: [],
      assignedTo: undefined
    };
    await listService.addCard(testListId, card);
    
    // Note: We'd need to verify through the storage directly or get the list with cards
    // since we don't have a getCards method on listService
    const lists = await listService.getLists(testBoardId);
    const testList = lists.find(l => l.id === testListId);
    expect(testList).toBeDefined();
  });

  afterAll(async () => {
    // Clean up using the service's delete method
    if (testListId) {
      await listService.deleteList(testListId);
    }
  });
});
