'use client';

import { clsx } from 'clsx';
import { DifficultyLevel, DIFFICULTY_LEVELS } from '@/types/learning';
import { Card, CardContent } from '@/components/ui';
import { Check } from 'lucide-react';

interface DifficultySelectorProps {
  selected: DifficultyLevel | null;
  onSelect: (level: DifficultyLevel) => void;
  disabled?: boolean;
}

export function DifficultySelector({ selected, onSelect, disabled }: DifficultySelectorProps) {
  const levels = Object.values(DIFFICULTY_LEVELS);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {levels.map((level) => {
        const isSelected = selected === level.level;

        return (
          <button
            key={level.level}
            onClick={() => onSelect(level.level)}
            disabled={disabled}
            className={clsx(
              'text-left transition-all duration-200',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <Card
              variant={isSelected ? 'elevated' : 'outlined'}
              className={clsx(
                'relative overflow-hidden transition-all duration-200',
                isSelected && level.color === 'emerald' && 'ring-2 ring-emerald-500 bg-emerald-50',
                isSelected && level.color === 'blue' && 'ring-2 ring-blue-500 bg-blue-50',
                isSelected && level.color === 'purple' && 'ring-2 ring-purple-500 bg-purple-50',
                !isSelected && 'hover:shadow-md hover:scale-[1.02]'
              )}
            >
              <CardContent className="p-5">
                {/* 선택 체크 */}
                {isSelected && (
                  <div className={clsx(
                    'absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center',
                    level.color === 'emerald' && 'bg-emerald-500',
                    level.color === 'blue' && 'bg-blue-500',
                    level.color === 'purple' && 'bg-purple-500'
                  )}>
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}

                {/* 레벨 표시 */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{level.icon}</span>
                  <div>
                    <div className={clsx(
                      'text-lg font-bold',
                      level.color === 'emerald' && 'text-emerald-700',
                      level.color === 'blue' && 'text-blue-700',
                      level.color === 'purple' && 'text-purple-700'
                    )}>
                      {level.level}단계
                    </div>
                    <div className="text-sm text-slate-600">{level.name}</div>
                  </div>
                </div>

                {/* 설명 */}
                <p className="text-sm text-slate-600">{level.description}</p>

                {/* 별점 표시 */}
                <div className="mt-3 flex gap-1">
                  {[1, 2, 3].map((star) => (
                    <span
                      key={star}
                      className={clsx(
                        'text-lg',
                        star <= level.level ? 'opacity-100' : 'opacity-30'
                      )}
                    >
                      ⭐
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
