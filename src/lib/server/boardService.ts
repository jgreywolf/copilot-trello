import type { Board, List } from '../models';
import type { StorageInterface } from './storage/StorageInterface';

export class BoardService {
  constructor(private storage: StorageInterface) {}

  async addList(boardId: number, list: List): Promise<void> {
    // Ensure the list has the correct boardId
    const listWithBoardId = { ...list, boardId };
    await this.storage.insert<List>('lists', listWithBoardId);
  }

  async getBoards(): Promise<Board[]> {
    return this.storage.findAll<Board>('boards');
  }

  async getBoard(id: number): Promise<Board | null> {
    return this.storage.findWithRelations<Board>('boards', id, ['lists']);
  }

  async createBoard(title: string): Promise<Board> {
    const boardData = {
      title,
      lists: [],
      members: []
    };
    return this.storage.insert<Board>('boards', boardData);
  }

  async updateBoard(board: Board): Promise<void> {
    await this.storage.update<Board>('boards', board.id, board);
  }

  async deleteBoard(id: number): Promise<void> {
    await this.storage.delete('boards', id);
  }
}
