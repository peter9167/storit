'use client';

import { useState } from 'react';
import { clsx } from 'clsx';
import { OREOEssay } from '@/types';

interface OREOEditorProps {
  initialData?: OREOEssay;
  onSave?: (essay: OREOEssay) => void;
  onChange?: (essay: OREOEssay) => void;
}

const OREO_SECTIONS = [
  {
    key: 'opinion' as const,
    label: 'O - 주장 (Opinion)',
    description: '나의 주장을 명확하게 써보세요',
    placeholder: '나는 ~라고 생각합니다.',
    color: 'border-l-orange-400',
    bgColor: 'bg-orange-50',
  },
  {
    key: 'reason' as const,
    label: 'R - 이유 (Reason)',
    description: '왜 그렇게 생각하는지 이유를 써보세요',
    placeholder: '왜냐하면 ~이기 때문입니다.',
    color: 'border-l-yellow-400',
    bgColor: 'bg-yellow-50',
  },
  {
    key: 'evidence' as const,
    label: 'E - 근거 (Evidence)',
    description: '데이터나 사실로 뒷받침해보세요',
    placeholder: '예를 들어, 데이터에 따르면 ~입니다.',
    color: 'border-l-green-400',
    bgColor: 'bg-green-50',
  },
  {
    key: 'conclusion' as const,
    label: 'O - 결론 (Opinion)',
    description: '다시 한번 주장을 정리해보세요',
    placeholder: '따라서 ~라고 결론지을 수 있습니다.',
    color: 'border-l-blue-400',
    bgColor: 'bg-blue-50',
  },
];

export function OREOEditor({ initialData, onChange }: OREOEditorProps) {
  const [essay, setEssay] = useState<OREOEssay>(
    initialData || {
      opinion: '',
      reason: '',
      evidence: '',
      conclusion: '',
    }
  );

  const handleChange = (key: keyof OREOEssay, value: string) => {
    const newEssay = { ...essay, [key]: value };
    setEssay(newEssay);
    onChange?.(newEssay);
  };

  const getCharCount = (key: keyof OREOEssay) => essay[key].length;
  const getTotalCharCount = () =>
    essay.opinion.length +
    essay.reason.length +
    essay.evidence.length +
    essay.conclusion.length;

  const isComplete = () =>
    essay.opinion.length >= 10 &&
    essay.reason.length >= 10 &&
    essay.evidence.length >= 10 &&
    essay.conclusion.length >= 10;

  return (
    <div className="space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>전체 글자 수: {getTotalCharCount()}자</span>
        <span
          className={clsx(
            'px-2 py-1 rounded-full text-xs font-medium',
            isComplete()
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-600'
          )}
        >
          {isComplete() ? '✓ 작성 완료' : '작성 중...'}
        </span>
      </div>

      {/* OREO Sections */}
      {OREO_SECTIONS.map((section) => (
        <div
          key={section.key}
          className={clsx(
            'border-l-4 rounded-r-lg p-4',
            section.color,
            section.bgColor
          )}
        >
          <label className="block">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-gray-800">{section.label}</span>
              <span className="text-xs text-gray-500">
                {getCharCount(section.key)}자
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">{section.description}</p>
            <textarea
              value={essay[section.key]}
              onChange={(e) => handleChange(section.key, e.target.value)}
              placeholder={section.placeholder}
              rows={3}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white"
            />
          </label>
        </div>
      ))}
    </div>
  );
}
