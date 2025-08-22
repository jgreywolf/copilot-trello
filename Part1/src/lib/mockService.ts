import type { User, Board, List, Card, Comment, Label } from './models';

// Mock data
let users: User[] = [
  { id: 1, username: 'alice', email: 'alice@example.com' },
  { id: 2, username: 'bob', email: 'bob@example.com' }
];

let labels: Label[] = [
  { id: 1, name: 'Urgent', color: '#ff0000' },
  { id: 2, name: 'Feature', color: '#00ff00' }
];

let comments: Comment[] = [];

let cards: Card[] = [
  {
    id: 1,
    title: 'Set up project',
    description: 'Initialize SvelteKit app with Svelte 5 runes mode',
    createdBy: users[0],
    createdAt: new Date(),
    position: 1,
    comments: [],
    labels: [labels[1]],
    assignedTo: users[0]
  },
  {
    id: 2,
    title: 'Design UI',
    description: 'Create wireframes and mockups for the Trello clone',
    createdBy: users[1],
    createdAt: new Date(),
    position: 2,
    comments: [],
    labels: [labels[0]],
    assignedTo: users[1],
    dueDate: new Date(Date.now() - 86400000) // yesterday (overdue)
  },
  {
    id: 3,
    title: 'Implement drag and drop',
    description: 'Add drag and drop functionality for cards',
    createdBy: users[0],
    createdAt: new Date(),
    position: 3,
    comments: [
      {
        id: 1,
        text: 'This is a high priority feature',
        createdAt: new Date(),
        createdBy: users[1]
      }
    ],
    labels: [labels[1]],
    assignedTo: users[0],
    dueDate: new Date(Date.now() + 86400000 * 3) // 3 days from now
  },
  {
    id: 4,
    title: 'Add user authentication',
    description: 'Implement login and registration system',
    createdBy: users[1],
    createdAt: new Date(),
    position: 1,
    comments: [],
    labels: [labels[0], labels[1]],
    assignedTo: users[1]
  }
];

let lists: List[] = [
  { id: 1, name: 'To Do', position: 1, cards: [cards[0], cards[1]] },
  { id: 2, name: 'In Progress', position: 2, cards: [cards[2]] },
  { id: 3, name: 'Done', position: 3, cards: [cards[3]] }
];

let boards: Board[] = [
  { id: 1, title: 'Demo Board', lists, members: users }
];

// Mock service
export const mockService = {
  getBoards: (): Board[] => boards,
  getBoard: (id: number): Board | undefined => boards.find(b => b.id === id),
  updateBoard: (updatedBoard: Board): void => {
    const index = boards.findIndex(b => b.id === updatedBoard.id);
    if (index !== -1) {
      boards[index] = updatedBoard;
    }
  },
  getLists: (boardId: number): List[] => boards.find(b => b.id === boardId)?.lists || [],
  getCards: (listId: number): Card[] => lists.find(l => l.id === listId)?.cards || [],
  getUsers: (): User[] => users,
  getLabels: (): Label[] => labels,
  // Add more CRUD methods as needed
};
