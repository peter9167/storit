'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PenTool, Save, CheckCircle2, Home, Scale } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent } from '@/components/ui';
import { OREOEditor, AIFeedback } from '@/components/writing';
import { getStoryById } from '@/constants/stories';
import { OREOEssay } from '@/types';

export default function HeungbuWritingPage() {
  const story = getStoryById('heungbu');
  const [essay, setEssay] = useState<OREOEssay>({
    opinion: '',
    reason: '',
    evidence: '',
    conclusion: '',
  });
  const [saved, setSaved] = useState(false);

  if (!story) return null;

  const handleEssayChange = (newEssay: OREOEssay) => {
    setEssay(newEssay);
    setSaved(false);
  };

  const handleSave = () => {
    // 로컬 스토리지에 저장
    localStorage.setItem('heungbu-essay', JSON.stringify(essay));
    setSaved(true);

    // 3초 후 저장 표시 해제
    setTimeout(() => setSaved(false), 3000);
  };

  const isComplete =
    essay.opinion.length >= 10 &&
    essay.reason.length >= 10 &&
    essay.evidence.length >= 10 &&
    essay.conclusion.length >= 10;

  return (
    <StoryLayout story={story}>
      <div className="space-y-8">
        {/* Title */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <PenTool className="w-4 h-4" />
            논술 스튜디오
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            OREO 구조로 글쓰기
          </h1>
          <p className="text-gray-600">
            흥부와 놀부 이야기를 바탕으로 논리적인 글을 써보세요
          </p>
        </div>

        {/* Prompt */}
        <Card variant="elevated" className="bg-gradient-to-r from-green-50 to-teal-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Scale className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3">
                  📝 글쓰기 주제
                </h2>
                <p className="text-gray-700 text-lg leading-relaxed">
                  &quot;<span className="font-bold text-green-600">제비의 판결</span>은 공정했을까요?
                  <br />
                  <span className="text-blue-600 font-medium">
                    흥부에게는 보물을, 놀부에게는 도깨비를 보낸 것이
                    정당한 결과였는지 여러분의 의견을 써보세요.
                  </span>
                  &quot;
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Debate Points */}
        <Card variant="outlined" className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <h3 className="font-bold text-amber-800 mb-3 flex items-center gap-2">
              ⚖️ 생각해볼 점
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-lg">
                <div className="font-bold text-green-700 mb-2">공정하다는 의견</div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• 착한 일에는 보상이 있어야 한다</li>
                  <li>• 나쁜 일에는 벌이 있어야 한다</li>
                  <li>• 흥부는 진심으로 제비를 도왔다</li>
                </ul>
              </div>
              <div className="bg-white p-3 rounded-lg">
                <div className="font-bold text-red-700 mb-2">불공정하다는 의견</div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• 놀부도 반성할 기회가 필요했다</li>
                  <li>• 재산을 모두 잃는 것은 너무 가혹하다</li>
                  <li>• 사람은 변할 수 있다</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* OREO Guide */}
        <Card variant="outlined">
          <CardContent className="p-4">
            <h3 className="font-bold text-gray-900 mb-3">💡 OREO 구조란?</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-orange-100 p-3 rounded-lg text-center">
                <div className="font-bold text-orange-700">O</div>
                <div className="text-orange-600">Opinion</div>
                <div className="text-gray-600 text-xs mt-1">주장</div>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg text-center">
                <div className="font-bold text-yellow-700">R</div>
                <div className="text-yellow-600">Reason</div>
                <div className="text-gray-600 text-xs mt-1">이유</div>
              </div>
              <div className="bg-green-100 p-3 rounded-lg text-center">
                <div className="font-bold text-green-700">E</div>
                <div className="text-green-600">Evidence</div>
                <div className="text-gray-600 text-xs mt-1">근거</div>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg text-center">
                <div className="font-bold text-blue-700">O</div>
                <div className="text-blue-600">Opinion</div>
                <div className="text-gray-600 text-xs mt-1">결론</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Editor */}
        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">글쓰기</h2>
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
            <OREOEditor onChange={handleEssayChange} />
          </CardContent>
        </Card>

        {/* AI Feedback */}
        <Card variant="outlined">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              🤖 AI 피드백
            </h2>
            <AIFeedback essay={essay} storyContext="흥부와 놀부 - 제비의 판결" />
          </CardContent>
        </Card>

        {/* Completion */}
        {isComplete && (
          <Card variant="elevated" className="bg-gradient-to-r from-green-50 to-teal-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-3xl">🎉</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-green-800 mb-1">
                    축하합니다!
                  </h3>
                  <p className="text-green-700">
                    흥부와 놀부 스토리의 모든 학습을 완료했습니다!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Learning Summary */}
        <Card variant="outlined">
          <CardContent className="p-4">
            <h3 className="font-bold text-gray-900 mb-3">📚 이번 학습에서 배운 것</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span><strong>캐릭터 분석</strong>: 레이더 차트로 캐릭터 속성 비교하기</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span><strong>신용 점수</strong>: 여러 요소를 종합하여 점수 계산하기</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span><strong>조건문</strong>: &quot;만약 ~라면&quot; 구조로 프로그래밍하기</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span><strong>논술</strong>: OREO 구조로 논리적인 글쓰기</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Link href="/stories/heungbu/coding">
            <Button variant="outline">
              ← 블록 코딩으로 돌아가기
            </Button>
          </Link>
          <Link href="/stories">
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              <Home className="w-5 h-5 mr-2" />
              스토리 목록으로
            </Button>
          </Link>
        </div>
      </div>
    </StoryLayout>
  );
}
