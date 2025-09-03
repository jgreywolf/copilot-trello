import type { User } from '../models';
import type { StorageInterface } from './storage/StorageInterface';

export class UserService {
  constructor(private storage: StorageInterface) {}

  async getUsers(): Promise<User[]> {
    return this.storage.findAll<User>('users');
  }

  async getUser(id: number): Promise<User | null> {
    return this.storage.findById<User>('users', id);
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const newUserData = {
      username: userData.username || 'new_user',
      email: userData.email || 'user@example.com'
    };
    return this.storage.insert<User>('users', newUserData);
  }

  async updateUser(user: User): Promise<void> {
    await this.storage.update<User>('users', user.id, user);
  }

  async deleteUser(id: number): Promise<void> {
    await this.storage.delete('users', id);
  }

  async reset(): Promise<void> {
    if ('reset' in this.storage && typeof this.storage.reset === 'function') {
      await this.storage.reset();
    }
  }
}
