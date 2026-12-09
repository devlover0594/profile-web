import React, { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { moveItemByStep, reorderItemsById } from '../../utils/contentHelpers';

interface SortableListProps<T extends { id: string; order: number }> {
  items: T[];
  getItemLabel: (item: T) => string;
  onReorder: (nextItems: T[]) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
  renderAfterItem?: (item: T, index: number) => React.ReactNode;
  lockedItemId?: string | null;
}

export function SortableList<T extends { id: string; order: number }>({
  items,
  getItemLabel,
  onReorder,
  renderItem,
  renderAfterItem,
  lockedItemId = null,
}: SortableListProps<T>) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const sorted = [...items].sort((a, b) => a.order - b.order);

  const handleDrop = (targetId: string) => {
    if (draggingId && draggingId !== targetId) {
      onReorder(reorderItemsById(sorted, draggingId, targetId));
    }
    setDraggingId(null);
    setDragOverId(null);
  };

  return (
    <div className="space-y-2.5">
      {sorted.map((item, idx) => {
        const label = getItemLabel(item);
        const isDragging = draggingId === item.id;
        const isOver = dragOverId === item.id && draggingId !== item.id;
        const isLocked = lockedItemId === item.id;

        return (
          <div key={item.id} className="space-y-2">
            <div
              draggable={!isLocked}
              onDragStart={(e) => {
                if (isLocked) {
                  e.preventDefault();
                  return;
                }
                const target = e.target as HTMLElement | null;
                if (target?.closest('button, input, select, textarea, a')) {
                  e.preventDefault();
                  return;
                }
                setDraggingId(item.id);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', item.id);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverId !== item.id) {
                  setDragOverId(item.id);
                }
              }}
              onDragLeave={() => {
                if (dragOverId === item.id) {
                  setDragOverId(null);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(item.id);
              }}
              onDragEnd={() => {
                setDraggingId(null);
                setDragOverId(null);
              }}
              className={`flex items-center gap-3 p-3.5 bg-white dark:bg-slate-900 border rounded-xl transition-colors ${
                isDragging
                  ? 'opacity-50 border-slate-400 dark:border-slate-500'
                  : isOver
                  ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-50/30 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div
                className="text-slate-400 dark:text-slate-500 cursor-grab active:cursor-grabbing shrink-0"
                title="Seret untuk mengubah urutan"
                aria-hidden="true"
              >
                <GripVertical className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">{renderItem(item, idx)}</div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Naikkan posisi ${label}`}
                  disabled={idx === 0}
                  onClick={() => onReorder(moveItemByStep(sorted, item.id, 'up'))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Turunkan posisi ${label}`}
                  disabled={idx === sorted.length - 1}
                  onClick={() => onReorder(moveItemByStep(sorted, item.id, 'down'))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            {renderAfterItem?.(item, idx)}
          </div>
        );
      })}
    </div>
  );
}
