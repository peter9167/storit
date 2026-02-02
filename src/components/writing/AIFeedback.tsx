'use client';

import { useState } from 'react';
import { Sparkles, CheckCircle2, AlertCircle, Lightbulb } from 'lucide-react';
import { Button, Card, CardContent } from '@/components/ui';
import { OREOEssay } from '@/types';

interface AIFeedbackProps {
  essay: OREOEssay;
  storyContext?: string;
}

interface FeedbackResult {
  feedback: string;
  suggestions: string[];
  score: number;
}

export function AIFeedback({ essay, storyContext = '아기돼지 삼형제' }: AIFeedbackProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FeedbackResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetFeedback = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'essay',
          storyId: 'three-pigs',
          content: JSON.stringify(essay),
          context: storyContext,
        }),
      });

      if (!response.ok) {
        throw new Error('피드백을 가져오는데 실패했습니다.');
      }

      const data = await response.json();
      setResult(data);
    } catch {
      // API가 없을 경우 로컬 피드백 생성
      const localFeedback = generateLocalFeedback(essay);
      setResult(localFeedback);
    } finally {
      setLoading(false);
    }
  };

  // API 없이 로컬에서 간단한 피드백 생성
  const generateLocalFeedback = (essay: OREOEssay): FeedbackResult => {
    const suggestions: string[] = [];
    let score = 0;

    // 주장 체크
    if (essay.opinion.length >= 20) {
      score += 25;
    } else {
      suggestions.push('주장을 좀 더 구체적으로 써보세요.');
    }

    // 이유 체크
    if (essay.reason.length >= 30 && essay.reason.includes('왜냐하면')) {
      score += 25;
    } else if (essay.reason.length >= 20) {
      score += 15;
      suggestions.push("이유를 쓸 때 '왜냐하면'으로 시작하면 더 명확해져요.");
    } else {
      suggestions.push('이유를 좀 더 자세히 설명해보세요.');
    }

    // 근거 체크
    if (
      essay.evidence.length >= 30 &&
      (essay.evidence.includes('데이터') ||
        essay.evidence.includes('%') ||
        essay.evidence.includes('예를 들어'))
    ) {
      score += 25;
    } else if (essay.evidence.length >= 20) {
      score += 15;
      suggestions.push('근거에 구체적인 숫자나 데이터를 추가하면 더 좋아요.');
    } else {
      suggestions.push('데이터 분석에서 배운 내용을 근거로 사용해보세요.');
    }

    // 결론 체크
    if (essay.conclusion.length >= 15) {
      score += 25;
    } else {
      suggestions.push('결론에서 주장을 다시 한번 강조해보세요.');
    }

    const feedbackMessages = [
      score >= 80
        ? '훌륭해요! OREO 구조를 잘 이해하고 있네요!'
        : score >= 60
        ? '잘하고 있어요! 조금만 더 보완하면 완벽해질 거예요.'
        : '좋은 시작이에요! 아래 제안을 참고해서 글을 발전시켜보세요.',
    ];

    return {
      feedback: feedbackMessages[0],
      suggestions: suggestions.length > 0 ? suggestions : ['완벽해요! 수정할 부분이 없어요.'],
      score,
    };
  };

  const isEssayEmpty =
    !essay.opinion && !essay.reason && !essay.evidence && !essay.conclusion;

  return (
    <div className="space-y-4">
      <Button
        onClick={handleGetFeedback}
        disabled={loading || isEssayEmpty}
        className="w-full"
      >
        {loading ? (
          <>
            <span className="animate-spin mr-2">🔄</span>
            AI가 분석 중입니다...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            AI 피드백 받기
          </>
        )}
      </Button>

      {isEssayEmpty && (
        <p className="text-sm text-gray-500 text-center">
          먼저 글을 작성해주세요.
        </p>
      )}

      {error && (
        <Card variant="outlined" className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card variant="elevated" className="bg-gradient-to-br from-blue-50 to-purple-50">
          <CardContent className="p-6">
            {/* Score */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-bold text-gray-800">AI 피드백</span>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-blue-600">
                  {result.score}점
                </div>
                <div className="text-sm text-gray-500">/ 100</div>
              </div>
            </div>

            {/* Score bar */}
            <div className="w-full h-3 bg-gray-200 rounded-full mb-4 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-400 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${result.score}%` }}
              />
            </div>

            {/* Feedback */}
            <div className="flex items-start gap-3 mb-4">
              <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-gray-700">{result.feedback}</p>
            </div>

            {/* Suggestions */}
            {result.suggestions.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                  <Lightbulb className="w-4 h-4" />
                  개선 제안
                </div>
                <ul className="space-y-1">
                  {result.suggestions.map((suggestion, index) => (
                    <li
                      key={index}
                      className="text-sm text-gray-600 pl-6 relative before:content-['•'] before:absolute before:left-2 before:text-purple-400"
                    >
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
