import type { User } from './User';
import type { Label } from './Label';
import type { Comment } from './Comment';

export interface Card {
  id: number;
  title: string;
  description: string;
  createdBy: User;
  createdAt: Date;
  dueDate?: Date;
  position: number;
  archivedOn?: Date;
  listId: number;
  comments: Comment[];
  labels: Label[];
  assignedTo?: User;
}
