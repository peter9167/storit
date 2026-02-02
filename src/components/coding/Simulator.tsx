'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { clsx } from 'clsx';

interface SimulatorState {
  isRunning: boolean;
  wolfPosition: number; // 0-100, percentage from right
  wolfBlowing: boolean;
  houseDamage: number; // 0-100
  doorLocked: boolean;
  alarmOn: boolean;
  pigHidden: boolean;
  result: 'pending' | 'success' | 'failure' | null;
}

interface SimulatorProps {
  isRunning: boolean;
  blocks: Array<{ type: string }>;
  houseStrength?: number; // 집의 기본 강도 (재료에 따라 다름)
  wolfPower?: number; // 늑대의 공격력
  onComplete?: (success: boolean, defense: number) => void;
}

export function Simulator({
  isRunning,
  blocks,
  houseStrength = 5,
  wolfPower = 100,
  onComplete
}: SimulatorProps) {
  const [state, setState] = useState<SimulatorState>({
    isRunning: false,
    wolfPosition: 100,
    wolfBlowing: false,
    houseDamage: 0,
    doorLocked: false,
    alarmOn: false,
    pigHidden: false,
    result: null,
  });

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  const houseStrengthRef = useRef(houseStrength);
  houseStrengthRef.current = houseStrength;

  const wolfPowerRef = useRef(wolfPower);
  wolfPowerRef.current = wolfPower;

  const calculateDefense = useCallback((doorLocked: boolean, alarmOn: boolean, pigHidden: boolean) => {
    let defense = 0;
    // 집의 기본 강도 (재료에 따라 2~10)
    defense += houseStrengthRef.current * 5; // 10~50점 기여
    if (doorLocked) defense += 30;
    if (alarmOn) defense += 15;
    if (pigHidden) defense += 25;
    return defense;
  }, []);

  // 시뮬레이션 실행
  useEffect(() => {
    if (!isRunning) return;

    // 블록 명령어 분석
    const currentBlocks = blocksRef.current;
    const hasLockDoor = currentBlocks.some((b) => b.type === 'action_lock_door');
    const hasAlarm = currentBlocks.some((b) => b.type === 'action_alarm');
    const hasHide = currentBlocks.some((b) => b.type === 'action_hide');

    setState({
      isRunning: true,
      wolfPosition: 100,
      wolfBlowing: false,
      houseDamage: 0,
      doorLocked: hasLockDoor,
      alarmOn: hasAlarm,
      pigHidden: hasHide,
      result: null,
    });

    // 늑대 접근 애니메이션
    const wolfApproach = setInterval(() => {
      setState((prev) => {
        if (prev.wolfPosition <= 30) {
          clearInterval(wolfApproach);
          return { ...prev, wolfBlowing: true };
        }
        return { ...prev, wolfPosition: prev.wolfPosition - 5 };
      });
    }, 100);

    // 늑대 불기 + 결과 판정
    const blowTimeout = setTimeout(() => {
      const defense = calculateDefense(hasLockDoor, hasAlarm, hasHide);
      const damage = Math.max(0, wolfPowerRef.current - defense);
      const success = damage < 50;

      setState((prev) => ({
        ...prev,
        houseDamage: damage,
        result: success ? 'success' : 'failure',
        isRunning: false,
      }));

      onCompleteRef.current?.(success, defense);
    }, 3000);

    return () => {
      clearInterval(wolfApproach);
      clearTimeout(blowTimeout);
    };
  }, [isRunning, calculateDefense]);

  // 방어력 계산 (표시용)
  const totalDefense = calculateDefense(state.doorLocked, state.alarmOn, state.pigHidden);
  const baseStrength = houseStrength * 5;

  return (
    <div className="relative w-full h-64 bg-gradient-to-b from-sky-300 to-sky-100 rounded-lg overflow-hidden">
      {/* Ground */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-green-600 to-green-500" />

      {/* Sun */}
      <div className="absolute top-4 right-4 w-12 h-12 bg-yellow-300 rounded-full shadow-lg" />

      {/* House */}
      <div
        className={clsx(
          'absolute bottom-16 left-1/4 transition-all duration-300',
          state.houseDamage > 50 && 'animate-shake'
        )}
      >
        {/* House body */}
        <div
          className={clsx(
            'w-24 h-20 transition-colors',
            houseStrength >= 8
              ? 'bg-orange-600' // 벽돌
              : houseStrength >= 5
              ? 'bg-amber-600' // 나무
              : 'bg-yellow-300' // 짚
          )}
        >
          {/* Door */}
          <div
            className={clsx(
              'absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-12 rounded-t-lg transition-colors',
              state.doorLocked ? 'bg-amber-800' : 'bg-amber-700'
            )}
          >
            {state.doorLocked && (
              <div className="absolute top-2 right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
            )}
          </div>
          {/* Window */}
          <div className="absolute top-3 left-3 w-6 h-6 bg-sky-200 border-2 border-amber-800" />
        </div>
        {/* Roof */}
        <div
          className={clsx(
            'absolute -top-10 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[50px] border-r-[50px] border-b-[40px] border-l-transparent border-r-transparent',
            houseStrength >= 8
              ? 'border-b-red-800'
              : houseStrength >= 5
              ? 'border-b-red-700'
              : 'border-b-yellow-500'
          )}
        />

        {/* Alarm indicator */}
        {state.alarmOn && (
          <div className="absolute -top-2 right-0 text-2xl animate-bounce">🔔</div>
        )}
      </div>

      {/* Pig */}
      <div
        className={clsx(
          'absolute bottom-16 left-[calc(25%+28px)] text-3xl transition-all duration-300',
          state.pigHidden && 'opacity-30 scale-75'
        )}
      >
        🐷
      </div>

      {/* Wolf */}
      <div
        className="absolute bottom-16 transition-all duration-300"
        style={{ right: `${state.wolfPosition}%` }}
      >
        <div className="relative">
          <span className="text-4xl transform scale-x-[-1] inline-block">🐺</span>
          {state.wolfBlowing && (
            <div className="absolute -left-8 top-1/2 -translate-y-1/2 text-2xl animate-pulse">
              💨💨💨
            </div>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="absolute top-4 left-4 space-y-1">
        <div className="bg-slate-700 text-white text-xs px-2 py-1 rounded-full">
          🏠 집 강도: {houseStrength}점
        </div>
        {state.doorLocked && (
          <div className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
            🔒 문 잠김
          </div>
        )}
        {state.alarmOn && (
          <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            🔔 경보 ON
          </div>
        )}
        {state.pigHidden && (
          <div className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full">
            👀 숨음
          </div>
        )}
      </div>

      {/* Result overlay */}
      {state.result && (
        <div
          className={clsx(
            'absolute inset-0 flex items-center justify-center backdrop-blur-sm',
            state.result === 'success' ? 'bg-emerald-500/90' : 'bg-red-500/90'
          )}
        >
          <div className="text-center text-white px-4 max-w-sm">
            <div className="text-6xl mb-3">
              {state.result === 'success' ? '🎉' : '💨'}
            </div>
            <div className="text-2xl font-bold mb-2">
              {state.result === 'success' ? '성공!' : '실패...'}
            </div>
            <div className="text-sm opacity-90 mb-3">
              {state.result === 'success'
                ? '돼지가 안전합니다!'
                : '집이 무너졌습니다'}
            </div>
            {/* 상세 피드백 */}
            <div className="bg-white/20 rounded-lg p-3 text-left text-xs space-y-1">
              <div className="font-semibold mb-2">방어력 분석:</div>
              <div className="flex items-center justify-between">
                <span>🏠 집 기본 강도</span>
                <span>+{baseStrength}점</span>
              </div>
              <div className="flex items-center justify-between">
                <span>🔒 문 잠그기</span>
                <span>{state.doorLocked ? '+30점' : '미사용'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>🔔 경보 울리기</span>
                <span>{state.alarmOn ? '+15점' : '미사용'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>👀 숨기</span>
                <span>{state.pigHidden ? '+25점' : '미사용'}</span>
              </div>
              <div className="border-t border-white/30 pt-1 mt-2 font-semibold flex justify-between">
                <span>총 방어력</span>
                <span>{totalDefense}점</span>
              </div>
              <div className="flex justify-between text-yellow-200">
                <span>🐺 늑대 공격력</span>
                <span>{wolfPower}점</span>
              </div>
              <div className={clsx(
                "flex justify-between font-bold mt-1 pt-1 border-t border-white/30",
                state.result === 'success' ? 'text-emerald-200' : 'text-red-200'
              )}>
                <span>결과</span>
                <span>{state.result === 'success' ? '방어 성공!' : `피해 ${state.houseDamage}점`}</span>
              </div>
            </div>
            {state.result === 'failure' && (
              <div className="mt-3 text-xs opacity-80">
                💡 힌트: 총 방어력이 늑대 공격력(50점 이상)을 넘어야 해요!
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.1s infinite;
        }
      `}</style>
    </div>
  );
}
