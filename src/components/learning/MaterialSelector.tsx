'use client';

import { clsx } from 'clsx';
import { Card, CardContent } from '@/components/ui';
import { MaterialType, MATERIALS } from '@/types/learning';
import { Check } from 'lucide-react';

interface MaterialSelectorProps {
  selected: MaterialType | null;
  onSelect: (material: MaterialType) => void;
  showDetails?: boolean;
  disabled?: boolean;
}

export function MaterialSelector({
  selected,
  onSelect,
  showDetails = true,
  disabled,
}: MaterialSelectorProps) {
  const materials = Object.values(MATERIALS);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {materials.map((material) => {
        const isSelected = selected === material.id;

        return (
          <button
            key={material.id}
            onClick={() => onSelect(material.id)}
            disabled={disabled}
            className={clsx(
              'text-left transition-all duration-200',
              disabled && 'opacity-50 cursor-not-allowed',
              !disabled && 'hover:scale-[1.02]'
            )}
          >
            <Card
              variant={isSelected ? 'elevated' : 'outlined'}
              className={clsx(
                'relative overflow-hidden transition-all',
                isSelected && 'ring-2 ring-blue-500 bg-blue-50'
              )}
            >
              <CardContent className="p-5">
                {/* 선택 체크 */}
                {isSelected && (
                  <div className="absolute top-3 right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}

                {/* 이모지와 이름 */}
                <div className="text-center mb-3">
                  <span className="text-5xl">{material.emoji}</span>
                  <div className="text-lg font-bold text-slate-800 mt-2">{material.name}</div>
                </div>

                {/* 상세 정보 */}
                {showDetails && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">💰 비용</span>
                      <span className="font-semibold">{material.cost}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">⏱️ 시간</span>
                      <span className="font-semibold">{material.buildTime}분</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">💪 강도</span>
                      <span className="font-semibold">{material.strength}점</span>
                    </div>

                    {/* 강도 바 */}
                    <div className="pt-2">
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={clsx(
                            'h-full rounded-full transition-all',
                            material.strength <= 3 && 'bg-red-500',
                            material.strength > 3 && material.strength <= 6 && 'bg-amber-500',
                            material.strength > 6 && 'bg-emerald-500'
                          )}
                          style={{ width: `${material.strength * 10}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
