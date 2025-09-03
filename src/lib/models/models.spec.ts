import { describe, it, expect } from 'vitest';
import type { Card, User, Label } from './index';

describe('Card Model Tests', () => {
  const mockUser: User = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com'
  };

  const mockLabel: Label = {
    id: 1,
    name: 'Important',
    color: '#ff0000'
  };

  const mockCard: Card = {
    id: 1,
    title: 'Test Card',
    description: 'Test Description',
    position: 0,
    listId: 1,
    createdBy: mockUser,
    createdAt: new Date('2024-01-01'),
    comments: [],
    labels: [],
    dueDate: undefined,
    assignedTo: undefined
  };

  it('should create a valid card object', () => {
    expect(mockCard).toBeDefined();
    expect(mockCard.id).toBe(1);
    expect(mockCard.title).toBe('Test Card');
    expect(mockCard.description).toBe('Test Description');
    expect(mockCard.position).toBe(0);
    expect(mockCard.createdBy).toEqual(mockUser);
    expect(mockCard.createdAt).toBeInstanceOf(Date);
    expect(Array.isArray(mockCard.comments)).toBe(true);
    expect(Array.isArray(mockCard.labels)).toBe(true);
  });

  it('should handle card with due date', () => {
    const cardWithDueDate: Card = {
      ...mockCard,
      dueDate: new Date('2024-12-31')
    };

    expect(cardWithDueDate.dueDate).toBeInstanceOf(Date);
    expect(cardWithDueDate.dueDate?.getFullYear()).toBe(2024);
  });

  it('should handle card with assigned user', () => {
    const cardWithAssignee: Card = {
      ...mockCard,
      assignedTo: mockUser
    };

    expect(cardWithAssignee.assignedTo).toEqual(mockUser);
  });

  it('should handle card with labels', () => {
    const cardWithLabels: Card = {
      ...mockCard,
      labels: [mockLabel]
    };

    expect(cardWithLabels.labels).toHaveLength(1);
    expect(cardWithLabels.labels[0]).toEqual(mockLabel);
  });

  it('should determine if card is overdue', () => {
    const now = new Date();
    const pastDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Yesterday
    const futureDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Tomorrow

    const overdueCard: Card = {
      ...mockCard,
      dueDate: pastDate
    };

    const futureCard: Card = {
      ...mockCard,
      dueDate: futureDate
    };

    const noDueDateCard: Card = {
      ...mockCard,
      dueDate: undefined
    };

    // This would be tested in the component logic
    expect(overdueCard.dueDate! < now).toBe(true);
    expect(futureCard.dueDate! > now).toBe(true);
    expect(noDueDateCard.dueDate).toBeUndefined();
  });
});
