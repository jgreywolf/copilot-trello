import { describe, it, expect, beforeAll } from 'vitest';
import { UserService } from './userService';
import { InMemoryStorage } from './storage/InMemoryStorage';

let userService: UserService;

describe('userService', () => {
  beforeAll(async () => {
    // Create a fresh InMemoryStorage instance for testing
    const storage = new InMemoryStorage();
    userService = new UserService(storage);
  });

  it('should fetch users', async () => {
    const users = await userService.getUsers();
    expect(Array.isArray(users)).toBe(true);
  });
});
