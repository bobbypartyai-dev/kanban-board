"use client";

import dynamic from "next/dynamic";

const Board = dynamic(() => import("@/components/Board"), { ssr: false });

export default function Home() {
  return (
    <main className="min-h-screen p-4 md:p-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Kanban Board
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Drag and drop to organize your tasks
          </p>
        </div>
      </header>
      <Board />
    </main>
  );
}
