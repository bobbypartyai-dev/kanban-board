"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Card, Column as ColumnType } from "@/types";
import KanbanCard from "./Card";
import AddCard from "./AddCard";

interface ColumnProps {
  column: ColumnType;
  cards: Card[];
  onAddCard: (columnId: string, title: string) => void;
  onCardClick: (card: Card) => void;
  onDeleteColumn: (columnId: string) => void;
  onRenameColumn: (columnId: string, title: string) => void;
  isOverlay?: boolean;
}

export default function Column({
  column,
  cards,
  onAddCard,
  onCardClick,
  onDeleteColumn,
  onRenameColumn,
  isOverlay,
}: ColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: "column", column },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const handleTitleSubmit = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== column.title) {
      onRenameColumn(column.id, trimmed);
    } else {
      setTitle(column.title);
    }
    setIsEditing(false);
  };

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      className="flex-shrink-0 w-full md:w-[320px] rounded-xl bg-[var(--bg-column)] border border-[var(--border-color)] flex flex-col max-h-[calc(100vh-160px)]"
    >
      {/* Column Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-color)] cursor-grab active:cursor-grabbing"
        {...(isOverlay ? {} : { ...attributes, ...listeners })}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {isEditing ? (
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTitleSubmit();
                if (e.key === "Escape") {
                  setTitle(column.title);
                  setIsEditing(false);
                }
              }}
              className="bg-[var(--bg-card)] text-white text-sm font-semibold px-2 py-1 rounded border border-[var(--border-color)] outline-none focus:border-[var(--accent)] w-full"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <h2
              className="text-sm font-semibold text-white truncate cursor-text"
              onDoubleClick={() => setIsEditing(true)}
            >
              {column.title}
            </h2>
          )}
          <span className="flex-shrink-0 text-xs text-[var(--text-muted)] bg-[var(--bg-card)] px-2 py-0.5 rounded-full">
            {cards.length}
          </span>
        </div>

        {!isOverlay && (
          <div className="relative">
            {showDeleteConfirm ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onDeleteColumn(column.id)}
                  className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded hover:bg-red-400/10 transition-colors"
                >
                  Delete
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-xs text-[var(--text-muted)] hover:text-white px-2 py-1 rounded hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="text-[var(--text-muted)] hover:text-red-400 transition-colors p-1 rounded hover:bg-white/5"
                title="Delete column"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Cards List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              onClick={() => onCardClick(card)}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && (
          <div className="text-center py-8 text-[var(--text-muted)] text-sm">
            <p>No cards yet</p>
            <p className="text-xs mt-1">Add a card to get started</p>
          </div>
        )}
      </div>

      {/* Add Card */}
      {!isOverlay && (
        <div className="p-2 border-t border-[var(--border-color)]">
          <AddCard onAdd={(title) => onAddCard(column.id, title)} />
        </div>
      )}
    </div>
  );
}
