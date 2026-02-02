"use client";

import { useState } from "react";

interface AddCardProps {
  onAdd: (title: string) => void;
}

export default function AddCard({ onAdd }: AddCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim());
      setTitle("");
      setIsAdding(false);
    }
  };

  if (!isAdding) {
    return (
      <button
        onClick={() => setIsAdding(true)}
        className="w-full text-left text-sm text-[var(--text-muted)] hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors flex items-center gap-2"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Add a card
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
          if (e.key === "Escape") {
            setTitle("");
            setIsAdding(false);
          }
        }}
        placeholder="Enter card title..."
        className="w-full bg-[var(--bg-card)] text-white text-sm px-3 py-2 rounded-lg border border-[var(--border-color)] outline-none focus:border-[var(--accent)] transition-colors placeholder:text-[var(--text-muted)]"
      />
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          disabled={!title.trim()}
          className="px-3 py-1.5 text-xs text-white bg-[var(--accent)] hover:bg-blue-600 rounded-lg transition-colors disabled:opacity-40 font-medium"
        >
          Add
        </button>
        <button
          onClick={() => {
            setTitle("");
            setIsAdding(false);
          }}
          className="px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-white rounded-lg hover:bg-white/5 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
