'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { clsx } from 'clsx';

interface SimulatorState {
  isRunning: boolean;
  phase: 'idle' | 'swallow' | 'healing' | 'gourd' | 'result';
  swallowPosition: number;
  characterExpression: 'neutral' | 'happy' | 'sad';
  characterType: 'heungbu' | 'nolbu';
  gourdType: 'treasure' | 'goblin' | null;
  gourdOpening: boolean;
  result: 'treasure' | 'goblin' | null;
}

interface HeungbuSimulatorProps {
  isRunning: boolean;
  blocks: Array<{ type: string }>;
  onComplete?: (success: boolean) => void;
}

export function HeungbuSimulator({ isRunning, blocks, onComplete }: HeungbuSimulatorProps) {
  const [state, setState] = useState<SimulatorState>({
    isRunning: false,
    phase: 'idle',
    swallowPosition: -20,
    characterExpression: 'neutral',
    characterType: 'heungbu',
    gourdType: null,
    gourdOpening: false,
    result: null,
  });

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  // 블록 분석 함수
  const analyzeBlocks = useCallback(() => {
    const currentBlocks = blocksRef.current;
    const hasHealSwallow = currentBlocks.some((b) => b.type === 'action_heal_swallow');
    const hasKindCondition = currentBlocks.some((b) => b.type === 'condition_kind_action');
    const hasHappyCondition = currentBlocks.some((b) => b.type === 'condition_happy_face');
    const hasSadCondition = currentBlocks.some((b) => b.type === 'condition_sad_face');
    const hasOpenTreasure = currentBlocks.some((b) => b.type === 'action_open_treasure');
    const hasOpenGoblin = currentBlocks.some((b) => b.type === 'action_open_goblin');

    // 착한 행동 점수 계산
    let kindnessScore = 0;
    if (hasHealSwallow) kindnessScore += 40;
    if (hasKindCondition) kindnessScore += 20;
    if (hasHappyCondition) kindnessScore += 20;
    if (hasOpenTreasure && !hasOpenGoblin) kindnessScore += 20;

    // 나쁜 행동 점수
    if (hasSadCondition && !hasHappyCondition) kindnessScore -= 20;
    if (hasOpenGoblin && !hasOpenTreasure) kindnessScore -= 30;
    if (!hasHealSwallow) kindnessScore -= 20;

    return {
      hasHealSwallow,
      hasOpenTreasure,
      hasOpenGoblin,
      kindnessScore,
      isKind: kindnessScore >= 40,
    };
  }, []);

  // 시뮬레이션 실행
  useEffect(() => {
    if (!isRunning) return;

    const analysis = analyzeBlocks();

    // 초기 상태
    setState({
      isRunning: true,
      phase: 'swallow',
      swallowPosition: -20,
      characterExpression: 'neutral',
      characterType: analysis.isKind ? 'heungbu' : 'nolbu',
      gourdType: null,
      gourdOpening: false,
      result: null,
    });

    // Phase 1: 제비 등장
    const swallowInterval = setInterval(() => {
      setState((prev) => {
        if (prev.swallowPosition >= 50) {
          clearInterval(swallowInterval);
          return { ...prev, phase: 'healing' };
        }
        return { ...prev, swallowPosition: prev.swallowPosition + 5 };
      });
    }, 100);

    // Phase 2: 치료 (2초 후)
    const healTimeout = setTimeout(() => {
      if (analysis.hasHealSwallow) {
        setState((prev) => ({
          ...prev,
          characterExpression: 'happy',
          phase: 'gourd',
        }));
      } else {
        setState((prev) => ({
          ...prev,
          characterExpression: 'sad',
          phase: 'gourd',
        }));
      }
    }, 2000);

    // Phase 3: 박 열기 (4초 후)
    const gourdTimeout = setTimeout(() => {
      const gourdType = analysis.isKind ? 'treasure' : 'goblin';
      setState((prev) => ({
        ...prev,
        gourdType,
        gourdOpening: true,
      }));
    }, 4000);

    // Phase 4: 결과 (5.5초 후)
    const resultTimeout = setTimeout(() => {
      const success = analysis.isKind;
      setState((prev) => ({
        ...prev,
        phase: 'result',
        result: success ? 'treasure' : 'goblin',
        isRunning: false,
      }));
      onCompleteRef.current?.(success);
    }, 5500);

    return () => {
      clearInterval(swallowInterval);
      clearTimeout(healTimeout);
      clearTimeout(gourdTimeout);
      clearTimeout(resultTimeout);
    };
  }, [isRunning, analyzeBlocks]);

  return (
    <div className="relative w-full h-64 bg-gradient-to-b from-sky-200 to-sky-100 rounded-lg overflow-hidden">
      {/* Sun */}
      <div className="absolute top-4 right-4 w-12 h-12 bg-yellow-300 rounded-full shadow-lg" />

      {/* Ground */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-green-600 to-green-500" />

      {/* 한옥 집 */}
      <div className="absolute bottom-12 left-1/4 -translate-x-1/2">
        {/* 집 본체 */}
        <div className="w-32 h-20 bg-amber-100 border-2 border-amber-800 relative">
          {/* 문 */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-12 bg-amber-700 rounded-t" />
          {/* 창문 */}
          <div className="absolute top-2 left-2 w-6 h-6 bg-amber-50 border border-amber-800">
            <div className="absolute top-1/2 left-0 right-0 h-px bg-amber-800" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-amber-800" />
          </div>
        </div>
        {/* 기와 지붕 */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-40 h-0 border-l-[80px] border-r-[80px] border-b-[32px] border-l-transparent border-r-transparent border-b-gray-700" />
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-36 h-0 border-l-[72px] border-r-[72px] border-b-[24px] border-l-transparent border-r-transparent border-b-gray-600" />
      </div>

      {/* 캐릭터 */}
      <div className="absolute bottom-12 left-[38%]">
        <div className="text-4xl">
          {state.characterType === 'heungbu' ? '👨‍🌾' : '🧔'}
        </div>
        {/* 표정 표시 */}
        {state.characterExpression !== 'neutral' && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-2xl animate-bounce">
            {state.characterExpression === 'happy' ? '😊' : '😢'}
          </div>
        )}
      </div>

      {/* 제비 */}
      <div
        className="absolute top-16 transition-all duration-300"
        style={{ left: `${state.swallowPosition}%` }}
      >
        <span className="text-3xl">🐦</span>
        {state.phase === 'swallow' && state.swallowPosition < 50 && (
          <div className="absolute -top-4 left-8 text-xs bg-white px-2 py-1 rounded-full shadow whitespace-nowrap">
            다리가 아파요...
          </div>
        )}
        {state.phase === 'healing' && state.characterExpression === 'happy' && (
          <div className="absolute -top-4 left-8 text-xs bg-green-100 px-2 py-1 rounded-full shadow whitespace-nowrap">
            고마워요! 💕
          </div>
        )}
      </div>

      {/* 박 */}
      {state.gourdType && (
        <div className="absolute bottom-12 right-[20%]">
          <div
            className={clsx(
              'text-5xl transition-transform duration-500',
              state.gourdOpening && 'animate-bounce'
            )}
          >
            🎃
          </div>
          {state.gourdOpening && !state.result && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-2xl animate-pulse">
              ✨✨✨
            </div>
          )}
        </div>
      )}

      {/* 결과물 */}
      {state.result && (
        <div className="absolute bottom-12 right-[10%] flex gap-1">
          {state.result === 'treasure' ? (
            <>
              <span className="text-3xl animate-bounce" style={{ animationDelay: '0ms' }}>💰</span>
              <span className="text-3xl animate-bounce" style={{ animationDelay: '100ms' }}>👗</span>
              <span className="text-3xl animate-bounce" style={{ animationDelay: '200ms' }}>🍚</span>
            </>
          ) : (
            <>
              <span className="text-3xl animate-bounce" style={{ animationDelay: '0ms' }}>👹</span>
              <span className="text-3xl animate-bounce" style={{ animationDelay: '100ms' }}>👺</span>
              <span className="text-3xl animate-bounce" style={{ animationDelay: '200ms' }}>💨</span>
            </>
          )}
        </div>
      )}

      {/* 상태 표시 */}
      <div className="absolute top-4 left-4 space-y-1">
        {state.phase === 'healing' && state.characterExpression === 'happy' && (
          <div className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
            💚 제비 치료 완료
          </div>
        )}
        {state.gourdType === 'treasure' && (
          <div className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
            🎁 보물 박
          </div>
        )}
        {state.gourdType === 'goblin' && (
          <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            👹 도깨비 박
          </div>
        )}
      </div>

      {/* 결과 오버레이 */}
      {state.result && (
        <div
          className={clsx(
            'absolute inset-0 flex items-center justify-center backdrop-blur-sm',
            state.result === 'treasure' ? 'bg-amber-500/90' : 'bg-red-500/90'
          )}
        >
          <div className="text-center text-white px-4 max-w-sm">
            <div className="text-6xl mb-3">
              {state.result === 'treasure' ? '🎉' : '😱'}
            </div>
            <div className="text-2xl font-bold mb-2">
              {state.result === 'treasure' ? '보물이 쏟아졌어요!' : '도깨비가 나왔어요!'}
            </div>
            <div className="text-sm opacity-90 mb-3">
              {state.result === 'treasure'
                ? '착한 마음씨가 복을 가져왔습니다'
                : '욕심이 화를 불렀습니다'}
            </div>
            {/* 상세 피드백 */}
            <div className="bg-white/20 rounded-lg p-3 text-left text-xs space-y-1">
              <div className="font-semibold mb-2">친절함 분석:</div>
              <div className="flex items-center justify-between">
                <span>🩹 제비 치료하기</span>
                <span>{blocksRef.current.some((b) => b.type === 'action_heal_swallow') ? '+40점' : '미사용'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>💚 착한 행동 조건</span>
                <span>{blocksRef.current.some((b) => b.type === 'condition_kind_action') ? '+20점' : '미사용'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>😊 행복한 마음</span>
                <span>{blocksRef.current.some((b) => b.type === 'condition_happy_face') ? '+20점' : '미사용'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>🎁 보물 박 열기</span>
                <span>{blocksRef.current.some((b) => b.type === 'action_open_treasure') && !blocksRef.current.some((b) => b.type === 'action_open_goblin') ? '+20점' : '미사용'}</span>
              </div>
              <div className="border-t border-white/30 pt-1 mt-2 font-semibold flex justify-between">
                <span>친절 점수</span>
                <span>{(() => {
                  let score = 0;
                  const b = blocksRef.current;
                  if (b.some((x) => x.type === 'action_heal_swallow')) score += 40;
                  if (b.some((x) => x.type === 'condition_kind_action')) score += 20;
                  if (b.some((x) => x.type === 'condition_happy_face')) score += 20;
                  if (b.some((x) => x.type === 'action_open_treasure') && !b.some((x) => x.type === 'action_open_goblin')) score += 20;
                  return score;
                })()}점</span>
              </div>
            </div>
            {state.result === 'goblin' && (
              <div className="mt-3 text-xs opacity-80">
                💡 힌트: 40점 이상 모으면 보물을 얻어요!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
