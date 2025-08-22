import { describe, it, expect } from 'vitest';
import { userService } from './userService';


describe('userService', () => {
  it('should fetch users', async () => {
    const users = await userService.getUsers();
    expect(Array.isArray(users)).toBe(true);
  });
});
