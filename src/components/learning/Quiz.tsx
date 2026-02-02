'use client';

import { useState } from 'react';
import { clsx } from 'clsx';
import { Card, CardContent, Button } from '@/components/ui';
import { Check, X, HelpCircle, ChevronRight } from 'lucide-react';

interface QuizOption {
  id: string;
  text: string;
  emoji?: string;
}

interface QuizProps {
  question: string;
  options: QuizOption[];
  correctId: string;
  explanation?: string;
  hint?: string;
  onAnswer: (answerId: string, isCorrect: boolean) => void;
  showHint?: boolean;
}

export function Quiz({
  question,
  options,
  correctId,
  explanation,
  hint,
  onAnswer,
  showHint = true,
}: QuizProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showHintState, setShowHintState] = useState(false);

  const isCorrect = selectedId === correctId;

  const handleSelect = (optionId: string) => {
    if (showResult) return;
    setSelectedId(optionId);
  };

  const handleSubmit = () => {
    if (!selectedId) return;
    setShowResult(true);
    onAnswer(selectedId, selectedId === correctId);
  };

  return (
    <Card variant="outlined" className="overflow-hidden">
      <CardContent className="p-5">
        {/* 질문 */}
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{question}</h3>

        {/* 힌트 버튼 */}
        {showHint && hint && !showResult && (
          <button
            onClick={() => setShowHintState(!showHintState)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mb-3"
          >
            <HelpCircle className="w-4 h-4" />
            {showHintState ? '힌트 숨기기' : '힌트 보기'}
          </button>
        )}

        {/* 힌트 내용 */}
        {showHintState && hint && (
          <div className="bg-blue-50 text-blue-700 text-sm p-3 rounded-lg mb-4">
            💡 {hint}
          </div>
        )}

        {/* 선택지 */}
        <div className="space-y-2 mb-4">
          {options.map((option) => {
            const isSelected = selectedId === option.id;
            const isCorrectOption = option.id === correctId;

            return (
              <button
                key={option.id}
                onClick={() => handleSelect(option.id)}
                disabled={showResult}
                className={clsx(
                  'w-full text-left p-4 rounded-lg border-2 transition-all duration-200',
                  'flex items-center gap-3',
                  !showResult && !isSelected && 'border-slate-200 hover:border-slate-300 hover:bg-slate-50',
                  !showResult && isSelected && 'border-blue-500 bg-blue-50',
                  showResult && isCorrectOption && 'border-emerald-500 bg-emerald-50',
                  showResult && isSelected && !isCorrectOption && 'border-red-500 bg-red-50',
                  showResult && 'cursor-default'
                )}
              >
                {/* 이모지 또는 번호 */}
                <span className="text-xl">
                  {option.emoji || `${options.indexOf(option) + 1}.`}
                </span>

                {/* 텍스트 */}
                <span className="flex-1 text-slate-700">{option.text}</span>

                {/* 결과 아이콘 */}
                {showResult && isCorrectOption && (
                  <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
                {showResult && isSelected && !isCorrectOption && (
                  <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* 결과 설명 */}
        {showResult && explanation && (
          <div
            className={clsx(
              'p-4 rounded-lg mb-4',
              isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            )}
          >
            <div className="font-semibold mb-1">
              {isCorrect ? '🎉 정답이에요!' : '💪 다시 생각해봐요!'}
            </div>
            <div className="text-sm">{explanation}</div>
          </div>
        )}

        {/* 제출 버튼 */}
        {!showResult && (
          <Button
            onClick={handleSubmit}
            disabled={!selectedId}
            className="w-full"
          >
            확인하기
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// OX 퀴즈 컴포넌트
interface OXQuizProps {
  question: string;
  correctAnswer: boolean;
  explanation?: string;
  onAnswer: (answer: boolean, isCorrect: boolean) => void;
}

export function OXQuiz({ question, correctAnswer, explanation, onAnswer }: OXQuizProps) {
  const [selected, setSelected] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);

  const isCorrect = selected === correctAnswer;

  const handleSelect = (answer: boolean) => {
    if (showResult) return;
    setSelected(answer);
    setShowResult(true);
    onAnswer(answer, answer === correctAnswer);
  };

  return (
    <Card variant="outlined" className="overflow-hidden">
      <CardContent className="p-5">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{question}</h3>

        <div className="flex gap-4 mb-4">
          {/* O 버튼 */}
          <button
            onClick={() => handleSelect(true)}
            disabled={showResult}
            className={clsx(
              'flex-1 py-6 rounded-xl text-4xl font-bold transition-all duration-200',
              'border-2',
              !showResult && 'border-slate-200 hover:border-blue-400 hover:bg-blue-50',
              showResult && correctAnswer && 'border-emerald-500 bg-emerald-100',
              showResult && selected === true && !correctAnswer && 'border-red-500 bg-red-100',
              showResult && selected !== true && correctAnswer && 'border-emerald-500 bg-emerald-50'
            )}
          >
            ⭕
          </button>

          {/* X 버튼 */}
          <button
            onClick={() => handleSelect(false)}
            disabled={showResult}
            className={clsx(
              'flex-1 py-6 rounded-xl text-4xl font-bold transition-all duration-200',
              'border-2',
              !showResult && 'border-slate-200 hover:border-blue-400 hover:bg-blue-50',
              showResult && !correctAnswer && 'border-emerald-500 bg-emerald-100',
              showResult && selected === false && correctAnswer && 'border-red-500 bg-red-100',
              showResult && selected !== false && !correctAnswer && 'border-emerald-500 bg-emerald-50'
            )}
          >
            ❌
          </button>
        </div>

        {/* 결과 */}
        {showResult && (
          <div
            className={clsx(
              'p-4 rounded-lg',
              isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            )}
          >
            <div className="font-semibold mb-1">
              {isCorrect ? '🎉 정답!' : '💪 틀렸어요'}
            </div>
            {explanation && <div className="text-sm">{explanation}</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// 단답형 퀴즈
interface ShortAnswerQuizProps {
  question: string;
  placeholder?: string;
  minLength?: number;
  onSubmit: (answer: string) => void;
}

export function ShortAnswerQuiz({
  question,
  placeholder = '답을 입력하세요...',
  minLength = 5,
  onSubmit,
}: ShortAnswerQuizProps) {
  const [answer, setAnswer] = useState('');

  const handleSubmit = () => {
    if (answer.length >= minLength) {
      onSubmit(answer);
    }
  };

  return (
    <Card variant="outlined" className="overflow-hidden">
      <CardContent className="p-5">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{question}</h3>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={placeholder}
          className="w-full p-4 border-2 border-slate-200 rounded-lg resize-none h-32 focus:border-blue-500 focus:outline-none"
        />

        <div className="flex items-center justify-between mt-3">
          <span className="text-sm text-slate-500">
            {answer.length}자 / 최소 {minLength}자
          </span>
          <Button onClick={handleSubmit} disabled={answer.length < minLength}>
            제출하기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
