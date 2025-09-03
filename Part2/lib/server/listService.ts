import type { List, Card } from '../models';
import type { StorageInterface } from './storage/StorageInterface';

export class ListService {
  constructor(private storage: StorageInterface) {}

  async getLists(boardId: number): Promise<List[]> {
    return this.storage.findWhere<List>('lists', 'boardId', boardId);
  }

  async getList(id: number): Promise<List | null> {
    return this.storage.findWithRelations<List>('lists', id, ['cards']);
  }

  async addList(boardId: number, listData: Partial<List>): Promise<List> {
    const newListData = {
      name: listData.name || 'New List',
      boardId,
      cards: [],
      position: listData.position || 0
    };
    return this.storage.insert<List>('lists', newListData);
  }

  async createList(boardId: number, title: string): Promise<List> {
    return this.addList(boardId, { name: title });
  }

  async updateList(list: List): Promise<void> {
    await this.storage.update<List>('lists', list.id, list);
  }

  async deleteList(id: number): Promise<void> {
    // Also delete all cards in this list
    const cards = await this.storage.findWhere<Card>('cards', 'listId', id);
    for (const card of cards) {
      await this.storage.delete('cards', card.id);
    }
    await this.storage.delete('lists', id);
  }

  async addCard(listId: number, card: Card): Promise<void> {
    card.listId = listId;
    await this.storage.insert<Card>('cards', card);
  }

  async reset(): Promise<void> {
    // This method is optional but useful for testing
    if ('reset' in this.storage && typeof this.storage.reset === 'function') {
      await this.storage.reset();
    }
  }
}
