"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Card } from "@/types";

interface CardProps {
  card: Card;
  onClick?: () => void;
  isOverlay?: boolean;
}

function getRelativeTime(dateStr: string): { text: string; isOverdue: boolean } {
  const date = new Date(dateStr + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const absDays = Math.abs(diffDays);
    return {
      text: absDays === 1 ? "1 day overdue" : `${absDays} days overdue`,
      isOverdue: true,
    };
  }
  if (diffDays === 0) return { text: "Due today", isOverdue: false };
  if (diffDays === 1) return { text: "Due tomorrow", isOverdue: false };
  return { text: `in ${diffDays} days`, isOverdue: false };
}

const priorityColors = {
  low: { border: "border-l-green-500", dot: "bg-green-500", label: "Low" },
  medium: { border: "border-l-yellow-500", dot: "bg-yellow-500", label: "Medium" },
  high: { border: "border-l-red-500", dot: "bg-red-500", label: "High" },
};

export default function KanbanCard({ card, onClick, isOverlay }: CardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const priority = priorityColors[card.priority];
  const dueInfo = card.dueDate ? getRelativeTime(card.dueDate) : null;

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      {...(isOverlay ? {} : { ...attributes, ...listeners })}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onClick) onClick();
      }}
      tabIndex={0}
      role="button"
      className={`
        group rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] border-l-[3px] ${priority.border}
        p-3 cursor-grab active:cursor-grabbing
        hover:bg-[var(--bg-card-hover)] hover:border-[#333]
        transition-all duration-150 ease-out
        focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-1 focus:ring-offset-[var(--bg-column)]
        ${isOverlay ? "shadow-2xl shadow-black/50 rotate-[2deg]" : ""}
        ${isDragging ? "shadow-none" : "shadow-sm shadow-black/20"}
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-white leading-snug flex-1">
          {card.title}
        </h3>
      </div>

      {card.description && (
        <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-2 leading-relaxed">
          {card.description}
        </p>
      )}

      <div className="flex items-center gap-2 mt-2.5 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <span className={`w-2 h-2 rounded-full ${priority.dot}`} />
          {priority.label}
        </span>

        {dueInfo && (
          <span
            className={`text-[11px] ${
              dueInfo.isOverdue ? "text-red-400 font-medium" : "text-[var(--text-muted)]"
            }`}
          >
            📅 {dueInfo.text}
          </span>
        )}
      </div>
    </div>
  );
}
