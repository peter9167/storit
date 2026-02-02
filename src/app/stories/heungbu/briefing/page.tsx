'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Scale, SkipForward } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { getStoryById } from '@/constants/stories';

const DIALOGUE_STEPS = [
  {
    speaker: 'AI 제비 판사',
    message: '안녕하세요! 저는 제비 마을의 AI 판사입니다. 흥부와 놀부, 두 형제에 관한 사건을 맡기려고 해요.',
    emoji: '🐦',
  },
  {
    speaker: 'AI 제비 판사',
    message: '두 형제의 행동을 데이터로 분석하고, 누가 더 신뢰할 수 있는지 판단해주세요. 증거에 기반한 공정한 판결이 필요합니다!',
    emoji: '📊',
  },
  {
    speaker: 'AI 제비 판사',
    message: '공정한 판사가 되어 캐릭터 분석을 시작해볼까요?',
    emoji: '⚖️',
  },
];

export default function HeungbuBriefingPage() {
  const story = getStoryById('heungbu');
  const [currentStep, setCurrentStep] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  const currentDialogue = DIALOGUE_STEPS[currentStep];
  const isLastStep = currentStep === DIALOGUE_STEPS.length - 1;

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
      }
    }, 30);

    return () => clearInterval(timer);
  }, [currentStep, currentDialogue.message]);

  if (!story) return null;

  const handleNext = () => {
    if (isTyping) {
      setDisplayedText(currentDialogue.message);
      setIsTyping(false);
    } else if (!isLastStep) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSkip = () => {
    setCurrentStep(DIALOGUE_STEPS.length - 1);
    setDisplayedText(DIALOGUE_STEPS[DIALOGUE_STEPS.length - 1].message);
    setIsTyping(false);
  };

  return (
    <StoryLayout story={story}>
      <div className="max-w-2xl mx-auto">
        {/* Title */}
        <div className="text-center mb-8">
          <Badge variant="success" className="mb-4">
            <MessageCircle className="w-3 h-3" />
            미션 브리핑
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            제비 판사를 만나보세요
          </h1>
        </div>

        {/* Character */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-br from-emerald-200 to-teal-300 rounded-full flex items-center justify-center shadow-xl">
              <span className="text-6xl sm:text-7xl animate-bounce" style={{ animationDuration: '2s' }}>
                {currentDialogue.emoji}
              </span>
            </div>
            {/* Judge decoration */}
            <div className="absolute -right-2 -top-2">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center shadow-md">
                <Scale className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Dialogue Box */}
        <Card variant="elevated" className="mb-6">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-sm">🐦</span>
              </div>
              <span className="text-sm font-semibold text-emerald-600">
                {currentDialogue.speaker}
              </span>
            </div>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed min-h-[4rem]">
              {displayedText}
              {isTyping && <span className="inline-block w-0.5 h-5 bg-emerald-500 ml-1 animate-pulse" />}
            </p>
          </CardContent>
        </Card>

        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {DIALOGUE_STEPS.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentStep(index);
              }}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                index === currentStep
                  ? 'bg-emerald-500 w-6'
                  : index < currentStep
                  ? 'bg-emerald-300'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {!isLastStep ? (
            <>
              <Button onClick={handleNext} size="lg" className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                {isTyping ? '건너뛰기' : '다음'}
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button onClick={handleSkip} variant="ghost" size="sm" className="text-slate-500">
                <SkipForward className="w-4 h-4" />
                전체 스킵
              </Button>
            </>
          ) : (
            <Link href="/stories/heungbu/analysis">
              <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                캐릭터 분석 시작하기
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </StoryLayout>
  );
}
