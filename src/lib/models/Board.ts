import type { List } from './List';
import type { User } from './User';

export interface Board {
  id: number;
  title: string;
  lists: List[];
  members: User[];
}
