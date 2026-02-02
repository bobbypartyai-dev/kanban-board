"use client";

import { useState } from "react";

interface AddColumnProps {
  onAdd: (title: string) => void;
}

export default function AddColumn({ onAdd }: AddColumnProps) {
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
        className="flex-shrink-0 w-full md:w-[320px] h-[52px] rounded-xl border-2 border-dashed border-[var(--border-color)] hover:border-[var(--text-muted)] text-[var(--text-muted)] hover:text-white text-sm font-medium flex items-center justify-center gap-2 transition-all"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Add Column
      </button>
    );
  }

  return (
    <div className="flex-shrink-0 w-full md:w-[320px] rounded-xl bg-[var(--bg-column)] border border-[var(--border-color)] p-4">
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
        placeholder="Column name..."
        className="w-full bg-[var(--bg-card)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--border-color)] outline-none focus:border-[var(--accent)] transition-colors placeholder:text-[var(--text-muted)] mb-3"
      />
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          disabled={!title.trim()}
          className="px-4 py-2 text-sm text-white bg-[var(--accent)] hover:bg-blue-600 rounded-lg transition-colors disabled:opacity-40 font-medium"
        >
          Add Column
        </button>
        <button
          onClick={() => {
            setTitle("");
            setIsAdding(false);
          }}
          className="px-4 py-2 text-sm text-[var(--text-muted)] hover:text-white rounded-lg hover:bg-white/5 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
