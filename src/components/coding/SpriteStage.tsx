'use client';

import { clsx } from 'clsx';
import type { StageState } from '@/lib/blockly/SpriteEngine';

interface SpriteStageProps {
  stage: StageState;
  className?: string;
}

// 배경 스타일
const BACKGROUNDS: Record<string, { gradient: string; emoji?: string }> = {
  sky: { gradient: 'bg-gradient-to-b from-sky-300 to-sky-100' },
  forest: { gradient: 'bg-gradient-to-b from-green-600 to-green-300', emoji: '🌲' },
  meadow: { gradient: 'bg-gradient-to-b from-green-400 to-yellow-200', emoji: '🌻' },
  village: { gradient: 'bg-gradient-to-b from-amber-200 to-orange-100', emoji: '🏘️' },
  countryside: { gradient: 'bg-gradient-to-b from-green-300 to-amber-100', emoji: '🌾' },
  home: { gradient: 'bg-gradient-to-b from-amber-100 to-orange-50', emoji: '🏠' },
  mansion: { gradient: 'bg-gradient-to-b from-purple-200 to-pink-100', emoji: '🏛️' },
  night: { gradient: 'bg-gradient-to-b from-indigo-900 to-purple-900', emoji: '🌙' },
};

export function SpriteStage({ stage, className }: SpriteStageProps) {
  const bg = BACKGROUNDS[stage.background] || BACKGROUNDS.sky;

  // 좌표를 화면 퍼센트로 변환 (중심이 0,0)
  const toScreenPercent = (x: number, y: number) => ({
    left: 50 + (x / stage.width) * 100,
    top: 50 - (y / stage.height) * 100,
  });

  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-lg border-2 border-slate-300',
        bg.gradient,
        className
      )}
      style={{ aspectRatio: `${stage.width}/${stage.height}`, minHeight: '200px' }}
    >
      {/* 배경 장식 */}
      {bg.emoji && (
        <div className="absolute inset-0 flex items-end justify-around pb-2 opacity-30 pointer-events-none">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className="text-2xl">{bg.emoji}</span>
          ))}
        </div>
      )}

      {/* 중심 십자선 (디버그용) */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-500" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-500" />
      </div>

      {/* 스프라이트들 */}
      {stage.sprites.map(sprite => {
        if (!sprite.visible) return null;

        const pos = toScreenPercent(sprite.x, sprite.y);

        return (
          <div
            key={sprite.id}
            className="absolute transition-all duration-150 ease-out"
            style={{
              left: `${pos.left}%`,
              top: `${pos.top}%`,
              transform: `translate(-50%, -50%)`,
            }}
          >
            {/* 말풍선 */}
            {sprite.saying && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-10">
                <div className="px-3 py-1.5 bg-white rounded-xl shadow-lg text-sm whitespace-nowrap border border-slate-200">
                  {sprite.saying}
                </div>
                {/* 말풍선 꼬리 */}
                <div className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-transparent border-t-white" />
              </div>
            )}

            {/* 스프라이트 이모지 */}
            <div
              className="text-4xl select-none drop-shadow-lg transition-transform duration-150"
              style={{
                transform: `rotate(${sprite.direction - 90}deg) scale(${sprite.scale})`,
              }}
            >
              {sprite.emoji}
            </div>

            {/* 스프라이트 이름 */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 text-[10px] text-slate-600 bg-white/80 px-1 py-0.5 rounded whitespace-nowrap">
              {sprite.name}
            </div>
          </div>
        );
      })}

      {/* 좌표 표시 */}
      <div className="absolute bottom-1 right-1 text-[10px] text-slate-500 bg-white/70 px-1 py-0.5 rounded">
        {stage.width}×{stage.height}
      </div>
    </div>
  );
}
