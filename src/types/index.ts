export interface User {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

export interface Board {
  id: string;
  userId: string;
  title: string;
  columnOrder: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  boardId: string;
  title: string;
  taskIds: string[];
}

export interface Task {
  id: string;
  columnId: string;
  boardId: string;
  title: string;
  description: string;
  labels: Label[];
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}
