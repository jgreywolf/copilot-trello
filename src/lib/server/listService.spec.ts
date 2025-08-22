import { describe, it, expect, afterAll } from 'vitest';
import { listService } from './listService';
import { supabase } from './supabaseClient';
import type { List } from '../client/models/models';

let testListId: number;
const testBoardId = 1; // Use a valid board ID for your test environment

describe('listService', () => {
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
    await supabase.from('lists').delete().eq('id', testListId);
  });
});
