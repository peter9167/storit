'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, Users, Lightbulb, Award } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent } from '@/components/ui';
import { CharacterRadar, CharacterCard } from '@/components/analysis';
import { getStoryById } from '@/constants/stories';
import {
  DEFAULT_HEUNGBU,
  DEFAULT_NOLBU,
  CHARACTER_ACTIONS,
  calculateCreditScore,
  getCreditGrade,
} from '@/constants/characters';
import { CharacterProfile } from '@/types';

export default function HeungbuAnalysisPage() {
  const story = getStoryById('heungbu');
  const [heungbu, setHeungbu] = useState<CharacterProfile>(DEFAULT_HEUNGBU);
  const [nolbu, setNolbu] = useState<CharacterProfile>(DEFAULT_NOLBU);
  const [selectedCharacter, setSelectedCharacter] = useState<string>('heungbu');

  if (!story) return null;

  const handleAttributeChange = (
    characterId: string,
    key: keyof CharacterProfile,
    value: number
  ) => {
    if (characterId === 'heungbu') {
      setHeungbu({ ...heungbu, [key]: value });
    } else {
      setNolbu({ ...nolbu, [key]: value });
    }
  };

  const heungbuScore = calculateCreditScore(heungbu);
  const nolbuScore = calculateCreditScore(nolbu);
  const heungbuGrade = getCreditGrade(heungbuScore);
  const nolbuGrade = getCreditGrade(nolbuScore);

  return (
    <StoryLayout story={story}>
      <div className="space-y-8">
        {/* Title */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <BarChart3 className="w-4 h-4" />
            캐릭터 분석 랩
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            흥부와 놀부 프로파일링
          </h1>
          <p className="text-gray-600">
            두 형제의 특성을 분석하고 신용 점수를 비교해보세요
          </p>
        </div>

        {/* Radar Chart */}
        <Card variant="elevated">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" />
              캐릭터 비교 차트
            </h2>
            <CharacterRadar heungbu={heungbu} nolbu={nolbu} />
          </CardContent>
        </Card>

        {/* Character Cards */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            캐릭터 선택 및 분석
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            캐릭터를 선택하고 슬라이더로 속성값을 조절해보세요. 신용 점수가 실시간으로 변합니다!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CharacterCard
              character={heungbu}
              isSelected={selectedCharacter === 'heungbu'}
              onSelect={setSelectedCharacter}
              onAttributeChange={(key, value) =>
                handleAttributeChange('heungbu', key, value)
              }
            />
            <CharacterCard
              character={nolbu}
              isSelected={selectedCharacter === 'nolbu'}
              onSelect={setSelectedCharacter}
              onAttributeChange={(key, value) =>
                handleAttributeChange('nolbu', key, value)
              }
            />
          </div>
        </div>

        {/* Actions Evidence */}
        <Card variant="outlined">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              행동 근거
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-bold text-green-700 mb-3 flex items-center gap-2">
                  <span className="text-xl">😊</span> 흥부의 행동
                </h3>
                <ul className="space-y-2">
                  {CHARACTER_ACTIONS.heungbu.map((item, index) => (
                    <li
                      key={index}
                      className="text-sm text-gray-600 bg-green-50 p-3 rounded-lg"
                    >
                      {item.action}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-amber-700 mb-3 flex items-center gap-2">
                  <span className="text-xl">😠</span> 놀부의 행동
                </h3>
                <ul className="space-y-2">
                  {CHARACTER_ACTIONS.nolbu.map((item, index) => (
                    <li
                      key={index}
                      className="text-sm text-gray-600 bg-amber-50 p-3 rounded-lg"
                    >
                      {item.action}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Score Comparison */}
        <Card variant="elevated" className="bg-gradient-to-r from-green-50 to-amber-50">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" />
              신용 점수 비교 결과
            </h2>
            <div className="grid grid-cols-2 gap-6 text-center">
              <div className="p-4 bg-white rounded-xl shadow-sm">
                <div className="text-lg font-bold text-green-600 mb-1">흥부</div>
                <div
                  className="text-4xl font-bold mb-1"
                  style={{ color: heungbuGrade.color }}
                >
                  {heungbuScore}점
                </div>
                <div
                  className="inline-block px-3 py-1 rounded-full text-white font-bold"
                  style={{ backgroundColor: heungbuGrade.color }}
                >
                  {heungbuGrade.grade} ({heungbuGrade.label})
                </div>
              </div>
              <div className="p-4 bg-white rounded-xl shadow-sm">
                <div className="text-lg font-bold text-amber-600 mb-1">놀부</div>
                <div
                  className="text-4xl font-bold mb-1"
                  style={{ color: nolbuGrade.color }}
                >
                  {nolbuScore}점
                </div>
                <div
                  className="inline-block px-3 py-1 rounded-full text-white font-bold"
                  style={{ backgroundColor: nolbuGrade.color }}
                >
                  {nolbuGrade.grade} ({nolbuGrade.label})
                </div>
              </div>
            </div>
            <div className="mt-4 text-center text-gray-600">
              {heungbuScore > nolbuScore ? (
                <p>
                  흥부의 신용 점수가 <strong>{heungbuScore - nolbuScore}점</strong> 더 높습니다!
                </p>
              ) : heungbuScore < nolbuScore ? (
                <p>
                  놀부의 신용 점수가 <strong>{nolbuScore - heungbuScore}점</strong> 더 높습니다!
                </p>
              ) : (
                <p>두 형제의 신용 점수가 동일합니다!</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Thinking Questions */}
        <Card variant="outlined">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              💡 생각해보기
            </h2>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">Q1.</span>
                <span>재산이 많으면 신용 점수도 높아야 할까요? 왜 그렇게 생각하나요?</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">Q2.</span>
                <span>도덕성과 공감능력 중 더 중요한 것은 무엇일까요?</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">Q3.</span>
                <span>제비가 흥부에게 복을 주고 놀부에게 벌을 준 것은 공정한 판결이었을까요?</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-end">
          <Link href="/stories/heungbu/coding">
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              블록 코딩으로 이동
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </StoryLayout>
  );
}
