import type { StorageInterface } from './StorageInterface';
import { mockBoards, mockLists, mockCards, mockUsers, mockComments } from '../mockData';
import type { Board, List, Card, User } from '../../models';

// In-memory storage implementation
export class InMemoryStorage implements StorageInterface {
  private data: Record<string, any[]> = {
    boards: [...mockBoards],
    lists: [...mockLists],
    cards: [...mockCards],
    users: [...mockUsers],
    comments: [...mockComments]
  };

  private nextId: Record<string, number> = {
    boards: Math.max(0, ...mockBoards.map(b => b.id)) + 1,
    lists: Math.max(0, ...mockLists.map(l => l.id)) + 1,
    cards: Math.max(0, ...mockCards.map(c => c.id)) + 1,
    users: Math.max(0, ...mockUsers.map(u => u.id)) + 1,
    comments: Math.max(0, ...mockComments.map(c => c.id)) + 1
  };

  async findAll<T>(table: string): Promise<T[]> {
    return [...(this.data[table] || [])] as T[];
  }

  async findById<T>(table: string, id: number): Promise<T | null> {
    const items = this.data[table] || [];
    const item = items.find((item: any) => item.id === id);
    return item ? { ...item } : null;
  }

  async findWhere<T>(table: string, field: string, value: any): Promise<T[]> {
    const items = this.data[table] || [];
    return items.filter((item: any) => item[field] === value).map(item => ({ ...item })) as T[];
  }

  async insert<T>(table: string, data: Omit<T, 'id'>): Promise<T> {
    if (!this.data[table]) {
      this.data[table] = [];
    }
    
    const id = this.nextId[table]++;
    const newItem = { id, ...data } as T;
    this.data[table].push(newItem);
    return { ...newItem };
  }

  async update<T>(table: string, id: number, data: Partial<T>): Promise<T> {
    const items = this.data[table] || [];
    const index = items.findIndex((item: any) => item.id === id);
    
    if (index === -1) {
      throw new Error(`Item with id ${id} not found in table ${table}`);
    }
    
    const updatedItem = { ...items[index], ...data };
    items[index] = updatedItem;
    return { ...updatedItem };
  }

  async delete(table: string, id: number): Promise<void> {
    const items = this.data[table] || [];
    const index = items.findIndex((item: any) => item.id === id);
    
    if (index === -1) {
      throw new Error(`Item with id ${id} not found in table ${table}`);
    }
    
    items.splice(index, 1);
  }

  async insertMany<T>(table: string, data: Omit<T, 'id'>[]): Promise<T[]> {
    const results: T[] = [];
    for (const item of data) {
      results.push(await this.insert<T>(table, item));
    }
    return results;
  }

  async updateMany<T>(table: string, updates: { id: number; data: Partial<T> }[]): Promise<T[]> {
    const results: T[] = [];
    for (const update of updates) {
      results.push(await this.update<T>(table, update.id, update.data));
    }
    return results;
  }

  async findWithRelations<T>(table: string, id: number, relations: string[]): Promise<T | null> {
    const item = await this.findById<any>(table, id);
    if (!item) return null;

    // Handle specific relation loading for our domain
    if (table === 'boards' && relations.includes('lists')) {
      const lists = await this.findWhere<List>('lists', 'boardId', id);
      
      // Load cards for each list
      for (const list of lists) {
        const cards = await this.findWhere<Card>('cards', 'listId', list.id);
        // Sort cards by position
        cards.sort((a, b) => a.position - b.position);
        list.cards = cards;
      }
      
      item.lists = lists;
    }
    
    if (table === 'lists' && relations.includes('cards')) {
      const cards = await this.findWhere<Card>('cards', 'listId', id);
      // Sort cards by position
      cards.sort((a, b) => a.position - b.position);
      item.cards = cards;
    }

    return item as T;
  }

  async query<T>(sql: string, params?: any[]): Promise<T[]> {
    // Simple query implementation for common patterns
    // This is a simplified version - in a real app you'd use a proper query engine
    throw new Error('Complex queries not implemented in InMemoryStorage. Use specific methods instead.');
  }

  // Utility method for testing - reset data
  async reset(): Promise<void> {
    this.data = {
      boards: [...mockBoards],
      lists: [],
      cards: [],
      users: [],
      comments: []
    };
    
    this.nextId = {
      boards: Math.max(0, ...mockBoards.map(b => b.id)) + 1,
      lists: 1,
      cards: 1,
      users: 1,
      comments: 1
    };
  }
}
