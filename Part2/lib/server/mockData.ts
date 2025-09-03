// src/lib/server/mockData.ts
import type { Board, List, Card, User, Label, Comment } from '../models';

export const mockUsers: User[] = [
  { id: 1, username: 'alice', email: 'alice@example.com' },
  { id: 2, username: 'bob', email: 'bob@example.com' }
];

export const mockLabels: Label[] = [
  { id: 1, name: 'Urgent', color: 'red' },
  { id: 2, name: 'Feature', color: 'blue' }
];

export const mockComments: Comment[] = [
  { id: 1, text: 'First comment', createdAt: new Date(), createdBy: mockUsers[0] },
  { id: 2, text: 'Second comment', createdAt: new Date(), createdBy: mockUsers[1] }
];

export const mockCards: Card[] = [
  {
    id: 1,
    title: 'Card 1',
    description: 'Description 1',
    createdBy: mockUsers[0],
    createdAt: new Date(),
    dueDate: undefined,
    position: 0,
    archivedOn: undefined,
    listId: 1,
    comments: [mockComments[0]],
    labels: [mockLabels[0]],
    assignedTo: mockUsers[1]
  },
  {
    id: 2,
    title: 'Card 2',
    description: 'Description 2',
    createdBy: mockUsers[1],
    createdAt: new Date(),
    dueDate: undefined,
    position: 1,
    archivedOn: undefined,
    listId: 1,
    comments: [mockComments[1]],
    labels: [mockLabels[1]],
    assignedTo: mockUsers[0]
  }
];

export const mockLists: List[] = [
  {
    id: 1,
    name: 'List 1',
    position: 0,
    boardId: 1,
    cards: mockCards
  }
];

export const mockBoards: Board[] = [
  {
    id: 1,
    title: 'Board 1',
    lists: mockLists,
    members: mockUsers
  }
];
