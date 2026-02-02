'use client';

import { clsx } from 'clsx';
import { CharacterProfile } from '@/types';
import { Card, CardContent } from '@/components/ui';
import { PROFILE_ATTRIBUTES, calculateCreditScore, getCreditGrade } from '@/constants/characters';

interface CharacterCardProps {
  character: CharacterProfile;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onAttributeChange: (key: keyof CharacterProfile, value: number) => void;
  editable?: boolean;
}

export function CharacterCard({
  character,
  isSelected,
  onSelect,
  onAttributeChange,
  editable = true,
}: CharacterCardProps) {
  const creditScore = calculateCreditScore(character);
  const creditGrade = getCreditGrade(creditScore);

  const isHeungbu = character.id === 'heungbu';

  return (
    <Card
      variant={isSelected ? 'elevated' : 'outlined'}
      className={clsx(
        'cursor-pointer transition-all',
        isSelected && 'ring-2 ring-offset-2',
        isHeungbu ? 'ring-green-500' : 'ring-amber-500'
      )}
      onClick={() => onSelect(character.id)}
    >
      {/* Header */}
      <div
        className={clsx(
          'p-4 text-white text-center',
          isHeungbu
            ? 'bg-gradient-to-r from-green-500 to-teal-500'
            : 'bg-gradient-to-r from-amber-500 to-orange-500'
        )}
      >
        <span className="text-4xl">{isHeungbu ? '😊' : '😠'}</span>
        <h3 className="text-xl font-bold mt-2">{character.name}</h3>
      </div>

      <CardContent className="p-4">
        {/* Credit Score */}
        <div className="text-center mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-500 mb-1">신용 점수</div>
          <div className="flex items-center justify-center gap-2">
            <span
              className="text-3xl font-bold"
              style={{ color: creditGrade.color }}
            >
              {creditScore}
            </span>
            <span
              className="text-lg font-bold px-2 py-1 rounded"
              style={{ backgroundColor: creditGrade.color, color: 'white' }}
            >
              {creditGrade.grade}
            </span>
          </div>
          <div className="text-xs text-gray-400 mt-1">{creditGrade.label}</div>
        </div>

        {/* Attributes */}
        <div className="space-y-4">
          {PROFILE_ATTRIBUTES.map((attr) => {
            const value = character[attr.key as keyof CharacterProfile] as number;

            return (
              <div key={attr.key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    {attr.label}
                  </span>
                  <span className="text-sm font-bold" style={{ color: attr.color }}>
                    {value}
                  </span>
                </div>
                {editable && isSelected ? (
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) =>
                      onAttributeChange(
                        attr.key as keyof CharacterProfile,
                        Number(e.target.value)
                      )
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    style={{
                      accentColor: attr.color,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${value}%`,
                        backgroundColor: attr.color,
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
