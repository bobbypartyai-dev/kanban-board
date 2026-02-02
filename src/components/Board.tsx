"use client";

import { useState, useCallback, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  arrayMove,
} from "@dnd-kit/sortable";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { BoardData, Card, Priority } from "@/types";
import Column from "./Column";
import KanbanCard from "./Card";
import CardModal from "./CardModal";
import AddColumn from "./AddColumn";

function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const nextWeek = new Date();
nextWeek.setDate(nextWeek.getDate() + 7);
const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);

const defaultData: BoardData = {
  columns: [
    { id: "col-todo", title: "To Do", cardIds: ["card-1", "card-2", "card-3"] },
    { id: "col-progress", title: "In Progress", cardIds: ["card-4", "card-5"] },
    { id: "col-done", title: "Done", cardIds: ["card-6", "card-7"] },
  ],
  cards: {
    "card-1": {
      id: "card-1",
      title: "Research competitors",
      description: "Analyze top 5 competitor products and create a comparison matrix.",
      priority: "high",
      dueDate: tomorrow.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    },
    "card-2": {
      id: "card-2",
      title: "Design system setup",
      description: "Create color tokens, typography scale, and spacing system.",
      priority: "medium",
      dueDate: nextWeek.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    },
    "card-3": {
      id: "card-3",
      title: "Write project README",
      description: "",
      priority: "low",
      dueDate: null,
      createdAt: new Date().toISOString(),
    },
    "card-4": {
      id: "card-4",
      title: "Build authentication flow",
      description: "Implement login, signup, and password reset with OAuth support.",
      priority: "high",
      dueDate: yesterday.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    },
    "card-5": {
      id: "card-5",
      title: "API integration",
      description: "Connect frontend to REST API endpoints.",
      priority: "medium",
      dueDate: nextWeek.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    },
    "card-6": {
      id: "card-6",
      title: "Project kickoff meeting",
      description: "Initial planning session completed with all stakeholders.",
      priority: "medium",
      dueDate: null,
      createdAt: new Date().toISOString(),
    },
    "card-7": {
      id: "card-7",
      title: "Environment setup",
      description: "Dev, staging, and production environments configured.",
      priority: "low",
      dueDate: null,
      createdAt: new Date().toISOString(),
    },
  },
  columnOrder: ["col-todo", "col-progress", "col-done"],
};

export default function Board() {
  const [data, setData] = useLocalStorage<BoardData>("kanban-board-data", defaultData);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<"card" | "column" | null>(null);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const columnsMap = useMemo(() => {
    const map: Record<string, typeof data.columns[0]> = {};
    data.columns.forEach((col) => { map[col.id] = col; });
    return map;
  }, [data.columns]);

  const findColumnOfCard = useCallback(
    (cardId: string): string | null => {
      for (const col of data.columns) {
        if (col.cardIds.includes(cardId)) return col.id;
      }
      return null;
    },
    [data.columns]
  );

  const isColumn = useCallback(
    (id: string): boolean => !!columnsMap[id],
    [columnsMap]
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const id = active.id as string;
      setActiveId(id);
      setActiveType(isColumn(id) ? "column" : "card");
    },
    [isColumn]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeIdStr = active.id as string;
      const overIdStr = over.id as string;

      if (isColumn(activeIdStr)) return; // column reorder handled in dragEnd

      const activeColId = findColumnOfCard(activeIdStr);
      let overColId = isColumn(overIdStr) ? overIdStr : findColumnOfCard(overIdStr);

      if (!activeColId || !overColId || activeColId === overColId) return;

      setData((prev) => {
        const newColumns = prev.columns.map((c) => ({ ...c, cardIds: [...c.cardIds] }));
        const srcCol = newColumns.find((c) => c.id === activeColId)!;
        const dstCol = newColumns.find((c) => c.id === overColId)!;

        const srcIndex = srcCol.cardIds.indexOf(activeIdStr);
        srcCol.cardIds.splice(srcIndex, 1);

        if (isColumn(overIdStr)) {
          dstCol.cardIds.push(activeIdStr);
        } else {
          const overIndex = dstCol.cardIds.indexOf(overIdStr);
          dstCol.cardIds.splice(overIndex, 0, activeIdStr);
        }

        return { ...prev, columns: newColumns };
      });
    },
    [findColumnOfCard, isColumn, setData]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveId(null);
      setActiveType(null);

      if (!over) return;

      const activeIdStr = active.id as string;
      const overIdStr = over.id as string;

      if (activeIdStr === overIdStr) return;

      if (isColumn(activeIdStr)) {
        setData((prev) => {
          const oldIndex = prev.columnOrder.indexOf(activeIdStr);
          const newIndex = prev.columnOrder.indexOf(overIdStr);
          if (oldIndex === -1 || newIndex === -1) return prev;
          return {
            ...prev,
            columnOrder: arrayMove(prev.columnOrder, oldIndex, newIndex),
          };
        });
        return;
      }

      // Card reorder within same column
      const colId = findColumnOfCard(activeIdStr);
      if (!colId) return;

      const overColId = isColumn(overIdStr) ? overIdStr : findColumnOfCard(overIdStr);
      if (colId !== overColId) return; // cross-column handled by dragOver

      setData((prev) => {
        const newColumns = prev.columns.map((c) => ({ ...c, cardIds: [...c.cardIds] }));
        const col = newColumns.find((c) => c.id === colId)!;
        const oldIdx = col.cardIds.indexOf(activeIdStr);
        const newIdx = col.cardIds.indexOf(overIdStr);
        if (oldIdx === -1 || newIdx === -1) return prev;
        col.cardIds = arrayMove(col.cardIds, oldIdx, newIdx);
        return { ...prev, columns: newColumns };
      });
    },
    [findColumnOfCard, isColumn, setData]
  );

  const addCard = useCallback(
    (columnId: string, title: string) => {
      const id = "card-" + generateId();
      const card: Card = {
        id,
        title,
        description: "",
        priority: "medium",
        dueDate: null,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        cards: { ...prev.cards, [id]: card },
        columns: prev.columns.map((col) =>
          col.id === columnId ? { ...col, cardIds: [...col.cardIds, id] } : col
        ),
      }));
    },
    [setData]
  );

  const updateCard = useCallback(
    (card: Card) => {
      setData((prev) => ({
        ...prev,
        cards: { ...prev.cards, [card.id]: card },
      }));
      setEditingCard(null);
    },
    [setData]
  );

  const deleteCard = useCallback(
    (cardId: string) => {
      setData((prev) => {
        const newCards = { ...prev.cards };
        delete newCards[cardId];
        return {
          ...prev,
          cards: newCards,
          columns: prev.columns.map((col) => ({
            ...col,
            cardIds: col.cardIds.filter((id) => id !== cardId),
          })),
        };
      });
      setEditingCard(null);
    },
    [setData]
  );

  const addColumn = useCallback(
    (title: string) => {
      const id = "col-" + generateId();
      setData((prev) => ({
        ...prev,
        columns: [...prev.columns, { id, title, cardIds: [] }],
        columnOrder: [...prev.columnOrder, id],
      }));
    },
    [setData]
  );

  const deleteColumn = useCallback(
    (columnId: string) => {
      setData((prev) => {
        const col = prev.columns.find((c) => c.id === columnId);
        const newCards = { ...prev.cards };
        col?.cardIds.forEach((cardId) => delete newCards[cardId]);
        return {
          ...prev,
          cards: newCards,
          columns: prev.columns.filter((c) => c.id !== columnId),
          columnOrder: prev.columnOrder.filter((id) => id !== columnId),
        };
      });
    },
    [setData]
  );

  const renameColumn = useCallback(
    (columnId: string, newTitle: string) => {
      setData((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId ? { ...col, title: newTitle } : col
        ),
      }));
    },
    [setData]
  );

  const orderedColumns = useMemo(
    () => data.columnOrder.map((id) => columnsMap[id]).filter(Boolean),
    [data.columnOrder, columnsMap]
  );

  const activeCard = activeId && !isColumn(activeId) ? data.cards[activeId] : null;
  const activeColumn = activeId && isColumn(activeId) ? columnsMap[activeId] : null;

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 items-start flex-col md:flex-row">
          <SortableContext
            items={data.columnOrder}
            strategy={horizontalListSortingStrategy}
          >
            {orderedColumns.map((col) => (
              <Column
                key={col.id}
                column={col}
                cards={col.cardIds.map((id) => data.cards[id]).filter(Boolean)}
                onAddCard={addCard}
                onCardClick={(card) => {
                  setEditingCard(card);
                  setEditingColumnId(col.id);
                }}
                onDeleteColumn={deleteColumn}
                onRenameColumn={renameColumn}
              />
            ))}
          </SortableContext>
          <AddColumn onAdd={addColumn} />
        </div>

        <DragOverlay>
          {activeCard ? (
            <div className="drag-overlay">
              <KanbanCard card={activeCard} isOverlay />
            </div>
          ) : null}
          {activeColumn ? (
            <div className="drag-overlay opacity-80">
              <Column
                column={activeColumn}
                cards={activeColumn.cardIds.map((id) => data.cards[id]).filter(Boolean)}
                onAddCard={() => {}}
                onCardClick={() => {}}
                onDeleteColumn={() => {}}
                onRenameColumn={() => {}}
                isOverlay
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {editingCard && (
        <CardModal
          card={editingCard}
          onSave={updateCard}
          onDelete={deleteCard}
          onClose={() => setEditingCard(null)}
        />
      )}
    </>
  );
}
