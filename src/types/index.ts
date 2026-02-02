export type Priority = "low" | "medium" | "high";

export interface Card {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  createdAt: string;
}

export interface Column {
  id: string;
  title: string;
  cardIds: string[];
}

export interface BoardData {
  columns: Column[];
  cards: Record<string, Card>;
  columnOrder: string[];
}
