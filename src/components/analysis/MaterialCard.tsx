'use client';

import { clsx } from 'clsx';
import { DollarSign, Clock, Shield, Percent } from 'lucide-react';
import { Material } from '@/types';
import { Card, CardContent } from '@/components/ui';

interface MaterialCardProps {
  material: Material;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const MATERIAL_EMOJIS: Record<string, string> = {
  straw: '🌾',
  wood: '🪵',
  brick: '🧱',
};

const MATERIAL_BG_COLORS: Record<string, string> = {
  straw: 'from-yellow-300 to-yellow-400',
  wood: 'from-amber-600 to-amber-700',
  brick: 'from-red-500 to-red-600',
};

export function MaterialCard({ material, isSelected, onSelect }: MaterialCardProps) {
  return (
    <Card
      variant={isSelected ? 'elevated' : 'outlined'}
      hoverable
      className={clsx(
        'cursor-pointer transition-all',
        isSelected && 'ring-2 ring-blue-500 ring-offset-2'
      )}
      onClick={() => onSelect(material.id)}
    >
      <div
        className={clsx(
          'h-24 flex items-center justify-center bg-gradient-to-br',
          MATERIAL_BG_COLORS[material.id]
        )}
      >
        <span className="text-5xl">{MATERIAL_EMOJIS[material.id]}</span>
      </div>
      <CardContent className="p-4">
        <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">
          {material.name}
        </h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <DollarSign className="w-4 h-4" />
              비용
            </div>
            <span className="font-medium">${material.cost}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-4 h-4" />
              건축 시간
            </div>
            <span className="font-medium">{material.buildTime}분</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <Shield className="w-4 h-4" />
              저항력
            </div>
            <div className="flex items-center gap-1">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full"
                  style={{ width: `${material.resistance * 10}%` }}
                />
              </div>
              <span className="font-medium text-xs">{material.resistance}/10</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <Percent className="w-4 h-4" />
              파괴 확률
            </div>
            <span
              className={clsx('font-medium', {
                'text-red-600': material.destroyRate >= 70,
                'text-yellow-600': material.destroyRate >= 30 && material.destroyRate < 70,
                'text-green-600': material.destroyRate < 30,
              })}
            >
              {material.destroyRate}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
