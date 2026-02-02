'use client';

import { clsx } from 'clsx';
import { Card, CardContent } from '@/components/ui';
import { DataCard as DataCardType } from '@/types/learning';
import { Plus, Check } from 'lucide-react';

interface DataCardProps {
  data: DataCardType;
  onClick?: () => void;
  selected?: boolean;
  selectable?: boolean;
}

export function DataCard({ data, onClick, selected, selectable }: DataCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={!selectable}
      className={clsx(
        'text-left w-full transition-all duration-200',
        selectable && 'hover:scale-[1.02]'
      )}
    >
      <Card
        variant="outlined"
        className={clsx(
          'overflow-hidden transition-all',
          selected && 'ring-2 ring-blue-500 bg-blue-50',
          selectable && !selected && 'hover:shadow-md'
        )}
      >
        <CardContent className="p-3 flex items-center gap-3">
          <span className="text-2xl">{data.emoji}</span>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-slate-500">{data.label}</div>
            <div className="font-semibold text-slate-800 truncate">{data.value}</div>
          </div>
          {selectable && (
            <div
              className={clsx(
                'w-6 h-6 rounded-full flex items-center justify-center',
                selected ? 'bg-blue-500' : 'bg-slate-200'
              )}
            >
              {selected ? (
                <Check className="w-4 h-4 text-white" />
              ) : (
                <Plus className="w-4 h-4 text-slate-400" />
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </button>
  );
}

// 데이터 카드 그리드
interface DataCardGridProps {
  cards: DataCardType[];
  selectedIds?: string[];
  onToggle?: (cardId: string) => void;
  selectable?: boolean;
}

export function DataCardGrid({ cards, selectedIds = [], onToggle, selectable }: DataCardGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {cards.map((card) => (
        <DataCard
          key={card.id}
          data={card}
          selected={selectedIds.includes(card.id)}
          selectable={selectable}
          onClick={() => onToggle?.(card.id)}
        />
      ))}
    </div>
  );
}
