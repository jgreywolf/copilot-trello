export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Label {
  id: number;
  name: string;
  color: string;
}

export interface Comment {
  id: number;
  text: string;
  createdAt: Date;
  createdBy: User;
}

export interface Card {
  id: number;
  title: string;
  description: string;
  createdBy: User;
  createdAt: Date;
  dueDate?: Date;
  position: number;
  archivedOn?: Date;
  comments: Comment[];
  labels: Label[];
  assignedTo?: User;
}

export interface List {
  id: number;
  name: string;
  position: number;
  cards: Card[];
}

export interface Board {
  id: number;
  title: string;
  lists: List[];
  members: User[];
}
