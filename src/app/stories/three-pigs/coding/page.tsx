'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeft, Code2, Lightbulb, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent } from '@/components/ui';
import { SimpleBlockEditor, Simulator } from '@/components/coding';
import { getStoryById } from '@/constants/stories';
import { useLearning } from '@/contexts/LearningContext';
import { MATERIALS, DIFFICULTY_LEVELS, CodingBlock } from '@/types/learning';
import { clsx } from 'clsx';

interface Block {
  id: string;
  type: string;
}

export default function CodingPage() {
  const story = getStoryById('three-pigs');
  const router = useRouter();
  const { state, addCodingAttempt, setCodingResult, setStep } = useLearning();

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [lastResult, setLastResult] = useState<'success' | 'failure' | null>(null);
  const [lastDefense, setLastDefense] = useState(0);

  // 분석에서 선택한 재료 정보
  const selectedMaterial = state.analysis.selectedMaterial
    ? MATERIALS[state.analysis.selectedMaterial]
    : null;

  // 난이도 정보
  const difficultyInfo = DIFFICULTY_LEVELS[state.level];

  // 난이도별 늑대 공격력
  const wolfPower = state.level === 1 ? 80 : state.level === 2 ? 100 : 120;

  useEffect(() => {
    setStep('coding');
  }, [setStep]);

  if (!story) return null;

  // 분석 페이지를 완료하지 않은 경우
  if (!selectedMaterial) {
    return (
      <StoryLayout story={story}>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <AlertCircle className="w-16 h-16 text-amber-500 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            먼저 분석 단계를 완료해주세요
          </h2>
          <p className="text-slate-600 mb-6">
            코딩을 시작하려면 재료를 선택해야 해요
          </p>
          <Link href="/stories/three-pigs/analysis">
            <Button size="lg">
              <ArrowLeft className="w-5 h-5 mr-2" />
              분석 단계로 이동
            </Button>
          </Link>
        </div>
      </StoryLayout>
    );
  }

  const handleBlocksChange = (newBlocks: Block[]) => {
    setBlocks(newBlocks);
  };

  const handleRun = () => {
    setIsRunning(true);
    addCodingAttempt();
    setLastResult(null);

    // 3초 후 시뮬레이션 종료
    setTimeout(() => {
      setIsRunning(false);
    }, 3500);
  };

  const handleSimulatorComplete = (success: boolean, defense: number) => {
    setLastResult(success ? 'success' : 'failure');
    setLastDefense(defense);

    // Context에 결과 저장
    const codingBlocks: CodingBlock[] = blocks.map(b => ({
      type: b.type,
      defense: b.type === 'action_lock_door' ? 30 :
               b.type === 'action_alarm' ? 15 :
               b.type === 'action_hide' ? 25 :
               b.type === 'action_reinforce' ? 20 :
               b.type === 'action_call_help' ? 10 : 0
    }));
    setCodingResult(success, codingBlocks, defense);
  };

  const handleReset = () => {
    setBlocks([]);
    setIsRunning(false);
    setLastResult(null);
  };

  const handleNext = () => {
    router.push('/stories/three-pigs/writing');
  };

  return (
    <StoryLayout story={story}>
      <div className="space-y-8">
        {/* Title */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Code2 className="w-4 h-4" />
            블록 코딩 • {difficultyInfo.icon} {difficultyInfo.name}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            스마트 보안 시스템 만들기
          </h1>
          <p className="text-gray-600">
            {selectedMaterial.emoji} {selectedMaterial.name} 집을 늑대로부터 지키세요!
          </p>
        </div>

        {/* Mission Card */}
        <Card variant="elevated">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-6 h-6 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">미션</h3>
                <p className="text-gray-600 mb-4">
                  {state.level === 1 && (
                    <>
                      늑대의 공격력은 <strong>{wolfPower}점</strong>이에요.
                      <br />
                      집의 기본 강도 <strong>{selectedMaterial.strength * 5}점</strong>에 블록으로 방어력을 더해서 50점 이상의 여유를 만드세요!
                    </>
                  )}
                  {state.level === 2 && (
                    <>
                      늑대가 더 강해졌어요! 공격력 <strong>{wolfPower}점</strong>
                      <br />
                      조건 블록을 활용해 효율적인 방어 시스템을 구축하세요.
                    </>
                  )}
                  {state.level === 3 && (
                    <>
                      🐺 슈퍼 늑대 등장! 공격력 <strong>{wolfPower}점</strong>
                      <br />
                      복잡한 조건과 반복을 활용해 완벽한 방어 시스템을 설계하세요.
                    </>
                  )}
                </p>

                {/* 현재 상태 요약 */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-100 rounded-lg p-3">
                    <div className="text-2xl mb-1">{selectedMaterial.emoji}</div>
                    <div className="text-xs text-slate-500">선택한 재료</div>
                    <div className="font-bold text-slate-800">{selectedMaterial.name}</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="text-2xl mb-1">🏠</div>
                    <div className="text-xs text-slate-500">집 기본 강도</div>
                    <div className="font-bold text-blue-600">{selectedMaterial.strength * 5}점</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-3">
                    <div className="text-2xl mb-1">🐺</div>
                    <div className="text-xs text-slate-500">늑대 공격력</div>
                    <div className="font-bold text-red-600">{wolfPower}점</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Simulator */}
        <Card variant="outlined">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">시뮬레이터</h2>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">시도: {state.coding.attempts}회</span>
                {state.coding.success && (
                  <span className="flex items-center gap-1 text-sm text-emerald-600 font-medium">
                    <CheckCircle className="w-4 h-4" />
                    성공!
                  </span>
                )}
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  초기화
                </Button>
              </div>
            </div>
            <Simulator
              isRunning={isRunning}
              blocks={blocks}
              houseStrength={selectedMaterial.strength}
              wolfPower={wolfPower}
              onComplete={handleSimulatorComplete}
            />
          </CardContent>
        </Card>

        {/* Block Editor */}
        <Card variant="elevated">
          <CardContent className="p-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">블록 에디터</h2>
            <SimpleBlockEditor
              level={state.level}
              onBlocksChange={handleBlocksChange}
              onRun={handleRun}
            />
          </CardContent>
        </Card>

        {/* Result & Tips */}
        {lastResult && (
          <Card
            variant="outlined"
            className={clsx(
              lastResult === 'success'
                ? 'border-green-300 bg-green-50'
                : 'border-amber-300 bg-amber-50'
            )}
          >
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <span className="text-4xl">
                  {lastResult === 'success' ? '🎉' : '💡'}
                </span>
                <div className="flex-1">
                  <h3
                    className={clsx(
                      'font-bold text-lg mb-2',
                      lastResult === 'success' ? 'text-green-800' : 'text-amber-800'
                    )}
                  >
                    {lastResult === 'success' ? '훌륭해요!' : '다시 도전해보세요!'}
                  </h3>
                  <p
                    className={clsx(
                      'mb-3',
                      lastResult === 'success' ? 'text-green-700' : 'text-amber-700'
                    )}
                  >
                    {lastResult === 'success' ? (
                      <>
                        보안 시스템이 완벽하게 작동했습니다!
                        <br />
                        총 방어력 <strong>{lastDefense}점</strong>으로 늑대를 막았어요.
                        이제 논술 단계로 이동하세요.
                      </>
                    ) : (
                      <>
                        아직 방어력이 부족해요. 더 많은 보안 기능을 추가해보세요!
                        {state.level === 1 && (
                          <><br />힌트: 문 잠그기, 경보, 숨기를 모두 사용해보세요!</>
                        )}
                        {state.level >= 2 && (
                          <><br />힌트: 조건 블록을 활용하면 더 효율적이에요!</>
                        )}
                      </>
                    )}
                  </p>

                  {lastResult === 'success' && (
                    <div className="bg-white/50 rounded-lg p-3 text-sm">
                      <div className="font-medium text-green-800 mb-2">📊 코딩 결과 요약</div>
                      <div className="grid grid-cols-2 gap-2 text-green-700">
                        <div>사용한 블록: {blocks.length}개</div>
                        <div>시도 횟수: {state.coding.attempts}회</div>
                        <div>총 방어력: {lastDefense}점</div>
                        <div>결과: 성공!</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <Link href="/stories/three-pigs/analysis">
            <Button variant="outline" size="lg">
              <ArrowLeft className="w-5 h-5 mr-2" />
              분석 단계로
            </Button>
          </Link>
          <Button
            size="lg"
            onClick={handleNext}
            disabled={!state.coding.success}
            className={clsx(!state.coding.success && 'opacity-50 cursor-not-allowed')}
          >
            논술 스튜디오로 이동
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>

        {!state.coding.success && (
          <p className="text-center text-sm text-slate-500">
            💡 코딩을 성공적으로 완료하면 논술 단계로 이동할 수 있어요
          </p>
        )}
      </div>
    </StoryLayout>
  );
}
