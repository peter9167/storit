'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, Lightbulb, Target } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { DifficultySelector, Quiz, OXQuiz, MaterialSelector } from '@/components/learning';
import { useLearning } from '@/contexts/LearningContext';
import { getStoryById } from '@/constants/stories';
import { DifficultyLevel, MaterialType, MATERIALS } from '@/types/learning';

// 난이도별 퀴즈 데이터
const LEVEL1_QUIZZES = [
  {
    id: 'q1',
    type: 'single' as const,
    question: '다음 중 가장 튼튼한 재료는 무엇일까요?',
    options: [
      { id: 'straw', text: '짚', emoji: '🌾' },
      { id: 'wood', text: '나무', emoji: '🪵' },
      { id: 'brick', text: '벽돌', emoji: '🧱' },
    ],
    correctId: 'brick',
    explanation: '벽돌은 강도가 10점으로 가장 튼튼해요!',
    hint: '늑대가 아무리 불어도 끄떡없는 재료는?',
  },
  {
    id: 'q2',
    type: 'ox' as const,
    question: '짚으로 지은 집이 가장 빨리 지을 수 있다.',
    correctAnswer: true,
    explanation: '짚집은 5분이면 지을 수 있어요. 하지만 강도가 약해요!',
  },
  {
    id: 'q3',
    type: 'single' as const,
    question: '비용이 가장 적게 드는 재료는?',
    options: [
      { id: 'straw', text: '짚 (10원)', emoji: '🌾' },
      { id: 'wood', text: '나무 (50원)', emoji: '🪵' },
      { id: 'brick', text: '벽돌 (100원)', emoji: '🧱' },
    ],
    correctId: 'straw',
    explanation: '짚은 10원으로 가장 저렴해요. 하지만 싼 게 비지떡일 수도...?',
  },
];

const LEVEL2_QUIZZES = [
  {
    id: 'q1',
    type: 'single' as const,
    question: '비용 대비 강도가 가장 좋은 재료는?',
    options: [
      { id: 'straw', text: '짚 (10원에 강도 2)', emoji: '🌾' },
      { id: 'wood', text: '나무 (50원에 강도 6)', emoji: '🪵' },
      { id: 'brick', text: '벽돌 (100원에 강도 10)', emoji: '🧱' },
    ],
    correctId: 'wood',
    explanation: '나무는 1원당 0.12의 강도를 얻어요. (벽돌 0.1, 짚 0.2지만 너무 약함)',
    hint: '가성비를 계산해보세요: 강도 ÷ 비용',
  },
  {
    id: 'q2',
    type: 'single' as const,
    question: '늑대가 10년에 1번 나타난다면, 어떤 전략이 좋을까요?',
    options: [
      { id: 'a', text: '무조건 벽돌집! 안전이 최고', emoji: '🧱' },
      { id: 'b', text: '나무집 + 경보 시스템', emoji: '🪵' },
      { id: 'c', text: '짚집으로 충분해', emoji: '🌾' },
    ],
    correctId: 'b',
    explanation: '발생 확률이 낮으면 중간 수준의 방어 + 추가 대비가 효율적이에요!',
  },
];

const LEVEL3_QUIZZES = [
  {
    id: 'q1',
    type: 'single' as const,
    question: '첫째 돼지의 알고리즘에서 발견되는 "버그"는 무엇일까요?',
    options: [
      { id: 'a', text: '재료를 선택하지 않음', emoji: '❌' },
      { id: 'b', text: '단기 보상(여가시간)만 고려하고 리스크를 무시', emoji: '⚠️' },
      { id: 'c', text: '늑대를 몰랐음', emoji: '🐺' },
    ],
    correctId: 'b',
    explanation: '첫째 돼지는 IF(빨리 짓기) THEN(놀기)만 고려하고, 늑대 리스크를 계산하지 않았어요.',
  },
  {
    id: 'q2',
    type: 'single' as const,
    question: '다음 중 "기회비용(Opportunity Cost)" 개념을 올바르게 설명한 것은?',
    options: [
      { id: 'a', text: '벽돌을 사는 데 드는 돈', emoji: '💰' },
      { id: 'b', text: '벽돌집 짓느라 포기한 놀 시간의 가치', emoji: '⏰' },
      { id: 'c', text: '늑대에게 집이 무너질 확률', emoji: '📊' },
    ],
    correctId: 'b',
    explanation: '기회비용은 선택으로 인해 포기하게 된 다른 것의 가치예요. 셋째는 40분의 여가를 포기했죠.',
  },
];

type QuizType = {
  id: string;
  type: 'single' | 'ox';
  question: string;
  options?: { id: string; text: string; emoji: string }[];
  correctId?: string;
  correctAnswer?: boolean;
  explanation?: string;
  hint?: string;
};

export default function AnalysisPage() {
  const story = getStoryById('three-pigs');
  const { state, setStory, setLevel, setMaterial, setQuizAnswer, setQuizScore, setReasoning, setStep } = useLearning();

  const [localStep, setLocalStep] = useState<'level' | 'quiz' | 'select' | 'reason' | 'complete'>('level');
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [localReasoning, setLocalReasoning] = useState('');

  useEffect(() => {
    setStory('three-pigs');
  }, [setStory]);

  if (!story) return null;

  const getQuizzes = (): QuizType[] => {
    if (state.level === 1) return LEVEL1_QUIZZES;
    if (state.level === 2) return LEVEL2_QUIZZES;
    return LEVEL3_QUIZZES;
  };

  const handleLevelSelect = (level: DifficultyLevel) => {
    setLevel(level);
    setLocalStep('quiz');
    setCurrentQuizIndex(0);
    setCorrectCount(0);
  };

  const handleQuizAnswer = (answerId: string, isCorrect: boolean) => {
    const quizzes = getQuizzes();
    setQuizAnswer(`q${currentQuizIndex}`, answerId);

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    }

    // 다음 퀴즈로 자동 이동 (1.5초 후)
    setTimeout(() => {
      if (currentQuizIndex < quizzes.length - 1) {
        setCurrentQuizIndex((prev) => prev + 1);
      } else {
        const score = Math.round(((correctCount + (isCorrect ? 1 : 0)) / quizzes.length) * 100);
        setQuizScore(score);
        setLocalStep('select');
      }
    }, 1500);
  };

  const handleMaterialSelect = (material: MaterialType) => {
    setMaterial(material);
  };

  const handleReasonSubmit = () => {
    setReasoning(localReasoning);
    setLocalStep('complete');
  };

  const handleComplete = () => {
    setStep('coding');
  };

  // 난이도 선택 화면
  if (localStep === 'level') {
    return (
      <StoryLayout story={story}>
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <Badge variant="primary" className="mb-4">
              <Target className="w-3 h-3" />
              난이도 선택
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
              나에게 맞는 단계를 선택하세요
            </h1>
            <p className="text-slate-600">
              각 단계마다 다른 도전이 기다리고 있어요!
            </p>
          </div>

          <DifficultySelector
            selected={null}
            onSelect={handleLevelSelect}
          />
        </div>
      </StoryLayout>
    );
  }

  // 퀴즈 화면
  if (localStep === 'quiz') {
    const quizzes = getQuizzes();
    const currentQuiz = quizzes[currentQuizIndex];

    return (
      <StoryLayout story={story}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <Badge variant="info" className="mb-4">
              <BarChart3 className="w-3 h-3" />
              {state.level}단계 퀴즈
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              데이터 분석 퀴즈
            </h1>
            <p className="text-slate-600">
              문제 {currentQuizIndex + 1} / {quizzes.length}
            </p>
          </div>

          {/* 진행률 바 */}
          <div className="h-2 bg-slate-200 rounded-full mb-6">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuizIndex + 1) / quizzes.length) * 100}%` }}
            />
          </div>

          {/* 퀴즈 */}
          {currentQuiz.type === 'single' && currentQuiz.options && (
            <Quiz
              key={currentQuiz.id}
              question={currentQuiz.question}
              options={currentQuiz.options}
              correctId={currentQuiz.correctId!}
              explanation={currentQuiz.explanation}
              hint={currentQuiz.hint}
              onAnswer={handleQuizAnswer}
              showHint={state.level === 1}
            />
          )}

          {currentQuiz.type === 'ox' && (
            <OXQuiz
              key={currentQuiz.id}
              question={currentQuiz.question}
              correctAnswer={currentQuiz.correctAnswer!}
              explanation={currentQuiz.explanation}
              onAnswer={(_, isCorrect) => handleQuizAnswer(String(currentQuiz.correctAnswer), isCorrect)}
            />
          )}
        </div>
      </StoryLayout>
    );
  }

  // 재료 선택 화면
  if (localStep === 'select') {
    return (
      <StoryLayout story={story}>
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <Badge variant="success" className="mb-4">
              퀴즈 완료! {state.analysis.quizScore}점
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              이제 재료를 선택하세요
            </h1>
            <p className="text-slate-600">
              퀴즈에서 배운 내용을 바탕으로 결정해보세요!
            </p>
          </div>

          <MaterialSelector
            selected={state.analysis.selectedMaterial}
            onSelect={handleMaterialSelect}
          />

          {state.analysis.selectedMaterial && (
            <div className="mt-6 text-center">
              {state.level >= 2 ? (
                <Button onClick={() => setLocalStep('reason')} size="lg">
                  선택 이유 작성하기
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <Button onClick={() => setLocalStep('complete')} size="lg">
                  코딩 단계로 이동
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </div>
          )}
        </div>
      </StoryLayout>
    );
  }

  // 이유 작성 화면 (2단계 이상)
  if (localStep === 'reason') {
    const selectedMaterial = state.analysis.selectedMaterial
      ? MATERIALS[state.analysis.selectedMaterial]
      : null;

    return (
      <StoryLayout story={story}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <Badge variant="info" className="mb-4">
              <Lightbulb className="w-3 h-3" />
              생각 정리하기
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              왜 {selectedMaterial?.emoji} {selectedMaterial?.name}을(를) 선택했나요?
            </h1>
            <p className="text-slate-600">
              데이터를 근거로 설명해보세요.
            </p>
          </div>

          {/* 선택한 재료 정보 카드 */}
          {selectedMaterial && (
            <Card variant="outlined" className="mb-6 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <span className="text-4xl">{selectedMaterial.emoji}</span>
                  <div className="flex-1 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-slate-500">비용</div>
                      <div className="font-bold">{selectedMaterial.cost}원</div>
                    </div>
                    <div>
                      <div className="text-slate-500">시간</div>
                      <div className="font-bold">{selectedMaterial.buildTime}분</div>
                    </div>
                    <div>
                      <div className="text-slate-500">강도</div>
                      <div className="font-bold">{selectedMaterial.strength}점</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 작성 영역 */}
          <Card variant="elevated">
            <CardContent className="p-5">
              <textarea
                value={localReasoning}
                onChange={(e) => setLocalReasoning(e.target.value)}
                placeholder={`예시: 나는 ${selectedMaterial?.name}을 선택했습니다. 왜냐하면 강도가 ${selectedMaterial?.strength}점으로... (20자 이상 작성해주세요)`}
                className="w-full p-4 border-2 border-slate-200 rounded-lg resize-none h-40 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-sm text-slate-500">
                  {localReasoning.length}자 / 최소 20자
                </span>
                <Button
                  onClick={handleReasonSubmit}
                  disabled={localReasoning.length < 20}
                >
                  완료
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </StoryLayout>
    );
  }

  // 완료 화면
  if (localStep === 'complete') {
    const selectedMaterial = state.analysis.selectedMaterial
      ? MATERIALS[state.analysis.selectedMaterial]
      : null;

    return (
      <StoryLayout story={story}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              분석 완료!
            </h1>
            <p className="text-slate-600">
              선택한 데이터가 코딩 단계로 전달됩니다.
            </p>
          </div>

          {/* 결과 요약 */}
          <Card variant="elevated" className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4">📊 분석 결과</h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-600">난이도</span>
                  <span className="font-bold">{state.level}단계</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-600">퀴즈 점수</span>
                  <span className="font-bold text-blue-600">{state.analysis.quizScore}점</span>
                </div>

                {selectedMaterial && (
                  <>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <span className="text-slate-600">선택한 재료</span>
                      <span className="font-bold">
                        {selectedMaterial.emoji} {selectedMaterial.name}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <div className="text-2xl mb-1">💰</div>
                        <div className="text-xs text-slate-500">비용</div>
                        <div className="font-bold">{selectedMaterial.cost}원</div>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <div className="text-2xl mb-1">⏱️</div>
                        <div className="text-xs text-slate-500">시간</div>
                        <div className="font-bold">{selectedMaterial.buildTime}분</div>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <div className="text-2xl mb-1">💪</div>
                        <div className="text-xs text-slate-500">강도</div>
                        <div className="font-bold">{selectedMaterial.strength}점</div>
                      </div>
                    </div>
                  </>
                )}

                {state.analysis.reasoning && (
                  <div className="p-3 bg-amber-50 rounded-lg">
                    <div className="text-xs text-amber-600 mb-1">내가 쓴 이유</div>
                    <div className="text-slate-700">{state.analysis.reasoning}</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 다음 단계 안내 */}
          <Card variant="outlined" className="bg-gradient-to-r from-blue-50 to-violet-50">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">
                  💻
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 mb-1">다음: 코딩 단계</h3>
                  <p className="text-sm text-slate-600">
                    선택한 {selectedMaterial?.name} 집을 지키는 방어 시스템을 만들어보세요!
                    <br />
                    집의 강도 {selectedMaterial?.strength}점 + 방어력으로 늑대를 막아야 해요.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 text-center">
            <Link href="/stories/three-pigs/coding">
              <Button size="lg" onClick={handleComplete}>
                코딩 단계로 이동
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </StoryLayout>
    );
  }

  return null;
}
