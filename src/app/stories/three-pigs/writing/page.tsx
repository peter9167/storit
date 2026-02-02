'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PenTool, Save, CheckCircle2, Home, ArrowLeft, AlertCircle, Sparkles, Quote } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent, Textarea } from '@/components/ui';
import { AIFeedback } from '@/components/writing';
import { getStoryById } from '@/constants/stories';
import { useLearning } from '@/contexts/LearningContext';
import { DIFFICULTY_LEVELS, MATERIALS } from '@/types/learning';
import { clsx } from 'clsx';

export default function WritingPage() {
  const story = getStoryById('three-pigs');
  const router = useRouter();
  const {
    state,
    setWritingContent,
    addDataReference,
    setStep,
    completeLearning,
    getDataCards
  } = useLearning();

  const [showFeedback, setShowFeedback] = useState(false);
  const [saved, setSaved] = useState(false);

  const selectedMaterial = state.analysis.selectedMaterial
    ? MATERIALS[state.analysis.selectedMaterial]
    : null;

  const difficultyInfo = DIFFICULTY_LEVELS[state.level];
  const dataCards = getDataCards();

  useEffect(() => {
    setStep('writing');
  }, [setStep]);

  if (!story) return null;

  // 이전 단계를 완료하지 않은 경우
  if (!selectedMaterial || !state.coding.success) {
    return (
      <StoryLayout story={story}>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <AlertCircle className="w-16 h-16 text-amber-500 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            먼저 이전 단계를 완료해주세요
          </h2>
          <p className="text-slate-600 mb-6">
            {!selectedMaterial
              ? '분석 단계에서 재료를 선택해야 해요'
              : '코딩 단계를 성공적으로 완료해야 해요'}
          </p>
          <Link href={!selectedMaterial ? '/stories/three-pigs/analysis' : '/stories/three-pigs/coding'}>
            <Button size="lg">
              <ArrowLeft className="w-5 h-5 mr-2" />
              {!selectedMaterial ? '분석 단계로 이동' : '코딩 단계로 이동'}
            </Button>
          </Link>
        </div>
      </StoryLayout>
    );
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setWritingContent(e.target.value);
    setSaved(false);
  };

  const handleInsertData = (card: typeof dataCards[0]) => {
    const insertion = `[${card.emoji} ${card.label}: ${card.value}]`;
    const textarea = document.getElementById('essay-textarea') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent =
        state.writing.content.substring(0, start) +
        insertion +
        state.writing.content.substring(end);
      setWritingContent(newContent);
      addDataReference(card.id);

      // 커서 위치 조정
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + insertion.length, start + insertion.length);
      }, 0);
    } else {
      // fallback: 끝에 추가
      setWritingContent(state.writing.content + insertion);
      addDataReference(card.id);
    }
  };

  const handleSave = () => {
    localStorage.setItem('three-pigs-essay-v2', JSON.stringify({
      content: state.writing.content,
      dataReferences: state.writing.dataReferences,
      level: state.level,
      material: state.analysis.selectedMaterial,
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleRequestFeedback = () => {
    setShowFeedback(true);
  };

  const handleComplete = () => {
    completeLearning();
    router.push('/stories');
  };

  // 최소 글자 수 (난이도별)
  const minWordCount = state.level === 1 ? 50 : state.level === 2 ? 100 : 150;
  const isMinReached = state.writing.wordCount >= minWordCount;

  // 글쓰기 주제 (난이도별)
  const getWritingPrompt = () => {
    switch (state.level) {
      case 1:
        return (
          <>
            <p className="text-lg mb-3">
              나는 <strong>{selectedMaterial.emoji} {selectedMaterial.name}</strong>으로 집을 짓기로 했어요.
            </p>
            <p className="text-slate-600">
              왜 이 재료를 골랐는지, 어떻게 늑대를 막았는지 자유롭게 써보세요!
              <br />
              <span className="text-sm text-slate-500">💡 아래 데이터 카드를 클릭하면 내 글에 삽입돼요</span>
            </p>
          </>
        );
      case 2:
        return (
          <>
            <p className="text-lg mb-3">
              첫째 돼지가 되어 동생들에게 편지를 써보세요.
            </p>
            <p className="text-slate-600">
              &quot;처음에는 짚으로 집을 지으려 했는데, 데이터를 분석해보니 <strong>{selectedMaterial.name}</strong>이 더 좋다는 걸 알게 됐어.&quot;
              <br />
              <span className="text-sm">근거를 들어 왜 마음을 바꿨는지, 코딩으로 어떻게 늑대를 막았는지 설명해보세요.</span>
            </p>
          </>
        );
      case 3:
        return (
          <>
            <p className="text-lg mb-3">
              🏆 건축 자재 선정 보고서를 작성해주세요.
            </p>
            <p className="text-slate-600">
              당신은 돼지마을 건축위원회의 수석 엔지니어입니다.
              <br />
              비용, 시간, 안전성 데이터를 분석하고, 최적의 재료를 선정한 과정과 결과를 보고서 형식으로 작성하세요.
              <br />
              <span className="text-sm text-slate-500">스마트 보안 시스템 구축 결과도 포함해주세요.</span>
            </p>
          </>
        );
    }
  };

  return (
    <StoryLayout story={story}>
      <div className="space-y-8">
        {/* Title */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <PenTool className="w-4 h-4" />
            논술 스튜디오 • {difficultyInfo.icon} {difficultyInfo.name}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {state.level === 3 ? '보고서 작성하기' : '자유롭게 글쓰기'}
          </h1>
          <p className="text-gray-600">
            분석하고 코딩한 경험을 글로 표현해보세요
          </p>
        </div>

        {/* Prompt */}
        <Card variant="elevated" className="bg-gradient-to-r from-orange-50 to-amber-50">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              📝 글쓰기 주제
            </h2>
            {getWritingPrompt()}
          </CardContent>
        </Card>

        {/* Data Cards for Citation */}
        <Card variant="outlined">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Quote className="w-5 h-5 text-blue-500" />
              <h3 className="font-bold text-gray-900">인용할 수 있는 데이터</h3>
              <span className="text-xs text-slate-500">(클릭하면 글에 삽입됩니다)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {dataCards.map((card) => (
                <button
                  key={card.id}
                  onClick={() => handleInsertData(card)}
                  className={clsx(
                    'px-3 py-2 rounded-lg border-2 text-sm font-medium transition-all',
                    'hover:scale-105 hover:shadow-md',
                    card.source === 'analysis'
                      ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
                      : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100',
                    state.writing.dataReferences.includes(card.id) && 'ring-2 ring-offset-1 ring-green-500'
                  )}
                >
                  <span className="mr-1">{card.emoji}</span>
                  {card.label}: <strong>{card.value}</strong>
                </button>
              ))}
            </div>
            {state.writing.dataReferences.length > 0 && (
              <div className="mt-3 text-sm text-green-600">
                ✅ {state.writing.dataReferences.length}개의 데이터를 인용했어요
              </div>
            )}
          </CardContent>
        </Card>

        {/* Editor */}
        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">글쓰기</h2>
                <p className="text-sm text-slate-500">
                  최소 {minWordCount}자 이상 작성해주세요 (현재: {state.writing.wordCount}자)
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSave}
                className={saved ? 'text-green-600 border-green-600' : ''}
              >
                {saved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    저장됨
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-1" />
                    저장
                  </>
                )}
              </Button>
            </div>

            <Textarea
              id="essay-textarea"
              value={state.writing.content}
              onChange={handleContentChange}
              placeholder={
                state.level === 1
                  ? "예: 나는 벽돌로 집을 지었어요. 왜냐하면..."
                  : state.level === 2
                  ? "예: 사랑하는 동생들에게,\n\n처음에 나는 빨리 집을 짓고 싶어서 짚을 선택하려고 했어. 하지만 데이터를 분석해보니..."
                  : "예: [건축 자재 선정 보고서]\n\n1. 개요\n본 보고서는..."
              }
              className="min-h-[300px] text-base leading-relaxed resize-none"
            />

            {/* Progress indicator */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-500">작성 진행률</span>
                <span className={clsx(
                  isMinReached ? 'text-green-600' : 'text-slate-500'
                )}>
                  {Math.min(100, Math.round((state.writing.wordCount / minWordCount) * 100))}%
                </span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={clsx(
                    'h-full rounded-full transition-all',
                    isMinReached ? 'bg-green-500' : 'bg-blue-500'
                  )}
                  style={{ width: `${Math.min(100, (state.writing.wordCount / minWordCount) * 100)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Feedback Button */}
        {isMinReached && !showFeedback && (
          <div className="text-center">
            <Button
              size="lg"
              variant="outline"
              onClick={handleRequestFeedback}
              className="border-purple-300 text-purple-700 hover:bg-purple-50"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              AI 피드백 받기
            </Button>
          </div>
        )}

        {/* AI Feedback */}
        {showFeedback && (
          <Card variant="outlined">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                🤖 AI 피드백
              </h2>
              <AIFeedback
                essay={{
                  opinion: state.writing.content,
                  reason: '',
                  evidence: '',
                  conclusion: '',
                }}
                storyContext={`아기돼지 삼형제 - ${selectedMaterial.name} 선택, 코딩으로 방어력 ${state.coding.totalDefense}점 달성`}
              />
            </CardContent>
          </Card>
        )}

        {/* Completion */}
        {isMinReached && state.writing.dataReferences.length > 0 && (
          <Card variant="elevated" className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-3xl">🎉</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-green-800 mb-1">
                    학습 완료 조건 충족!
                  </h3>
                  <p className="text-green-700">
                    {state.writing.wordCount}자 작성, {state.writing.dataReferences.length}개 데이터 인용 완료!
                    <br />
                    <span className="text-sm">아래 버튼을 눌러 학습을 마무리하세요.</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary */}
        <Card variant="outlined" className="bg-slate-50">
          <CardContent className="p-5">
            <h3 className="font-bold text-slate-800 mb-3">📊 학습 요약</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <div className="text-2xl mb-1">{difficultyInfo.icon}</div>
                <div className="text-xs text-slate-500">난이도</div>
                <div className="font-bold text-slate-700">{difficultyInfo.name}</div>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <div className="text-2xl mb-1">{selectedMaterial.emoji}</div>
                <div className="text-xs text-slate-500">선택 재료</div>
                <div className="font-bold text-slate-700">{selectedMaterial.name}</div>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <div className="text-2xl mb-1">🛡️</div>
                <div className="text-xs text-slate-500">총 방어력</div>
                <div className="font-bold text-slate-700">{state.coding.totalDefense}점</div>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <div className="text-2xl mb-1">✍️</div>
                <div className="text-xs text-slate-500">글자 수</div>
                <div className="font-bold text-slate-700">{state.writing.wordCount}자</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Link href="/stories/three-pigs/coding">
            <Button variant="outline">
              <ArrowLeft className="w-5 h-5 mr-2" />
              블록 코딩으로 돌아가기
            </Button>
          </Link>
          <Button
            size="lg"
            onClick={handleComplete}
            disabled={!isMinReached || state.writing.dataReferences.length === 0}
            className={clsx(
              (!isMinReached || state.writing.dataReferences.length === 0) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <Home className="w-5 h-5 mr-2" />
            학습 완료하기
          </Button>
        </div>

        {(!isMinReached || state.writing.dataReferences.length === 0) && (
          <p className="text-center text-sm text-slate-500">
            💡 {!isMinReached
              ? `최소 ${minWordCount}자 이상 작성하고`
              : ''}
            {!isMinReached && state.writing.dataReferences.length === 0 ? ', ' : ''}
            {state.writing.dataReferences.length === 0
              ? '데이터를 1개 이상 인용해야 '
              : ''}
            완료할 수 있어요
          </p>
        )}
      </div>
    </StoryLayout>
  );
}
