'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, MessageCircle, SkipForward, Sparkles } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { DifficultySelector } from '@/components/learning';
import { getStoryById } from '@/constants/stories';
import { useLearning } from '@/contexts/LearningContext';
import { DifficultyLevel } from '@/types/learning';
import { clsx } from 'clsx';

const DIALOGUE_STEPS = [
  {
    speaker: '돼지 컨설턴트',
    message: '안녕하세요! 저는 돼지 건설 컨설팅의 수석 컨설턴트예요. 최근 늑대 공격으로 많은 집이 무너지고 있어요!',
    emoji: '🐷',
  },
  {
    speaker: '돼지 컨설턴트',
    message: '여러분의 미션은 늑대의 공격에도 견딜 수 있는 안전한 집을 설계하는 것입니다. 재료를 분석하고, 보안 시스템을 만들어주세요!',
    emoji: '🏠',
  },
  {
    speaker: '돼지 컨설턴트',
    message: '시작하기 전에 난이도를 선택해주세요. 수준에 맞는 퀴즈와 미션이 준비되어 있어요!',
    emoji: '🎯',
  },
];

export default function BriefingPage() {
  const story = getStoryById('three-pigs');
  const router = useRouter();
  const { setStory, setLevel } = useLearning();

  const [currentStep, setCurrentStep] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | null>(null);
  const [showLevelSelect, setShowLevelSelect] = useState(false);

  const currentDialogue = DIALOGUE_STEPS[currentStep];
  const isLastStep = currentStep === DIALOGUE_STEPS.length - 1;

  // 스토리 초기화
  useEffect(() => {
    setStory('three-pigs');
  }, [setStory]);

  // 타이핑 효과
  useEffect(() => {
    setDisplayedText('');
    setIsTyping(true);
    let index = 0;
    const text = currentDialogue.message;

    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(timer);

        // 마지막 단계에서 레벨 선택 표시
        if (isLastStep) {
          setTimeout(() => setShowLevelSelect(true), 300);
        }
      }
    }, 30);

    return () => clearInterval(timer);
  }, [currentStep, currentDialogue.message, isLastStep]);

  if (!story) return null;

  const handleNext = () => {
    if (isTyping) {
      setDisplayedText(currentDialogue.message);
      setIsTyping(false);
      if (isLastStep) {
        setTimeout(() => setShowLevelSelect(true), 300);
      }
    } else if (!isLastStep) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSkip = () => {
    setCurrentStep(DIALOGUE_STEPS.length - 1);
    setDisplayedText(DIALOGUE_STEPS[DIALOGUE_STEPS.length - 1].message);
    setIsTyping(false);
    setTimeout(() => setShowLevelSelect(true), 300);
  };

  const handleLevelSelect = (level: DifficultyLevel) => {
    setSelectedLevel(level);
  };

  const handleStart = () => {
    if (selectedLevel) {
      setLevel(selectedLevel);
      router.push('/stories/three-pigs/analysis');
    }
  };

  return (
    <StoryLayout story={story}>
      <div className="max-w-2xl mx-auto">
        {/* Title */}
        <div className="text-center mb-8">
          <Badge variant="primary" className="mb-4">
            <MessageCircle className="w-3 h-3" />
            미션 브리핑
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            돼지 건설 컨설턴트를 만나보세요
          </h1>
        </div>

        {/* Character */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-br from-pink-200 to-pink-300 rounded-full flex items-center justify-center shadow-xl">
              <span className="text-6xl sm:text-7xl animate-bounce" style={{ animationDuration: '2s' }}>
                {currentDialogue.emoji}
              </span>
            </div>
          </div>
        </div>

        {/* Dialogue Box */}
        <Card variant="elevated" className="mb-6">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm">🐷</span>
              </div>
              <span className="text-sm font-semibold text-blue-600">
                {currentDialogue.speaker}
              </span>
            </div>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed min-h-[4rem]">
              {displayedText}
              {isTyping && <span className="inline-block w-0.5 h-5 bg-blue-500 ml-1 animate-pulse" />}
            </p>
          </CardContent>
        </Card>

        {/* Level Selection */}
        {showLevelSelect && (
          <div className={clsx(
            'transition-all duration-500',
            showLevelSelect ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Card variant="outlined" className="mb-6">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-purple-500" />
                  <h2 className="font-bold text-slate-800">난이도 선택</h2>
                </div>
                <DifficultySelector
                  selected={selectedLevel}
                  onSelect={handleLevelSelect}
                />
                {selectedLevel && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                    {selectedLevel === 1 && '🌱 쉬운 퀴즈와 기본 블록으로 시작해요. 50자 이상 글쓰기!'}
                    {selectedLevel === 2 && '🌿 생각하는 문제와 조건 블록이 추가돼요. 100자 이상 글쓰기!'}
                    {selectedLevel === 3 && '🌳 고급 분석과 복잡한 로직에 도전해요. 150자 이상 보고서 작성!'}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {DIALOGUE_STEPS.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentStep(index);
                setShowLevelSelect(index === DIALOGUE_STEPS.length - 1);
              }}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                index === currentStep
                  ? 'bg-blue-500 w-6'
                  : index < currentStep
                  ? 'bg-blue-300'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {!isLastStep ? (
            <>
              <Button onClick={handleNext} size="lg" variant="gradient">
                {isTyping ? '건너뛰기' : '다음'}
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button onClick={handleSkip} variant="ghost" size="sm" className="text-slate-500">
                <SkipForward className="w-4 h-4" />
                전체 스킵
              </Button>
            </>
          ) : (
            <Button
              size="lg"
              variant="gradient"
              onClick={handleStart}
              disabled={!selectedLevel}
              className={clsx(!selectedLevel && 'opacity-50 cursor-not-allowed')}
            >
              데이터 분석 시작하기
              <ArrowRight className="w-5 h-5" />
            </Button>
          )}
        </div>

        {isLastStep && !selectedLevel && (
          <p className="text-center text-sm text-slate-500 mt-3">
            💡 위에서 난이도를 선택하면 시작할 수 있어요
          </p>
        )}
      </div>
    </StoryLayout>
  );
}
