'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Code2, Lightbulb, RefreshCw, Heart } from 'lucide-react';
import { StoryLayout } from '@/components/layout';
import { Button, Card, CardContent } from '@/components/ui';
import { HeungbuBlockEditor, HeungbuSimulator } from '@/components/coding';
import { getStoryById } from '@/constants/stories';

interface Block {
  id: string;
  type: string;
}

export default function HeungbuCodingPage() {
  const story = getStoryById('heungbu');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lastResult, setLastResult] = useState<'success' | 'failure' | null>(null);

  if (!story) return null;

  const handleBlocksChange = (newBlocks: Block[]) => {
    setBlocks(newBlocks);
  };

  const handleRun = () => {
    setIsRunning(true);
    setAttempts(attempts + 1);
    setLastResult(null);

    // 6초 후 시뮬레이션 종료
    setTimeout(() => {
      setIsRunning(false);
    }, 6000);
  };

  const handleSimulatorComplete = (success: boolean) => {
    setLastResult(success ? 'success' : 'failure');
  };

  const handleReset = () => {
    setBlocks([]);
    setIsRunning(false);
    setLastResult(null);
  };

  return (
    <StoryLayout story={story}>
      <div className="space-y-8">
        {/* Title */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Code2 className="w-4 h-4" />
            블록 코딩
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            박 열기 시스템 만들기
          </h1>
          <p className="text-gray-600">
            제비를 도와주고 보물 박을 얻는 프로그램을 만들어보세요
          </p>
        </div>

        {/* Mission Card */}
        <Card variant="elevated">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">미션</h3>
                <p className="text-gray-600 text-sm">
                  다친 제비가 도착했어요! 제비를 도와주면 어떤 일이 일어날까요?
                  <br />
                  <span className="text-green-600 font-medium">
                    힌트: &quot;제비 치료하기&quot;와 &quot;착한 행동&quot; 조건을 사용해보세요!
                  </span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Story Context */}
        <Card variant="outlined" className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🐦</span>
              <div>
                <h3 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  이야기 배경
                </h3>
                <ul className="text-sm text-amber-700 space-y-1">
                  <li>• 흥부는 다친 제비를 치료해주었어요</li>
                  <li>• 제비가 가져다 준 박씨에서 보물이 쏟아졌어요</li>
                  <li>• 놀부는 일부러 제비 다리를 부러뜨렸어요</li>
                  <li>• 놀부의 박에서는 도깨비가 나왔어요</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Simulator */}
        <Card variant="outlined">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">시뮬레이터</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">시도: {attempts}회</span>
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  초기화
                </Button>
              </div>
            </div>
            <HeungbuSimulator
              isRunning={isRunning}
              blocks={blocks}
              onComplete={handleSimulatorComplete}
            />
          </CardContent>
        </Card>

        {/* Block Editor */}
        <Card variant="elevated">
          <CardContent className="p-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">블록 에디터</h2>
            <HeungbuBlockEditor
              onBlocksChange={handleBlocksChange}
              onRun={handleRun}
            />
          </CardContent>
        </Card>

        {/* Result & Tips */}
        {lastResult && (
          <Card
            variant="outlined"
            className={
              lastResult === 'success'
                ? 'border-green-300 bg-green-50'
                : 'border-red-300 bg-red-50'
            }
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <span className="text-3xl">
                  {lastResult === 'success' ? '🎉' : '💡'}
                </span>
                <div>
                  <h3
                    className={`font-bold mb-1 ${
                      lastResult === 'success' ? 'text-green-800' : 'text-red-800'
                    }`}
                  >
                    {lastResult === 'success' ? '축하해요! 보물을 얻었어요!' : '다시 생각해보세요!'}
                  </h3>
                  <p
                    className={`text-sm ${
                      lastResult === 'success' ? 'text-green-700' : 'text-red-700'
                    }`}
                  >
                    {lastResult === 'success'
                      ? '착한 마음으로 제비를 도와주면 좋은 일이 생기네요! 이제 논술 단계로 이동하세요.'
                      : '제비를 도와주는 것을 잊지 마세요! "제비 치료하기"와 "착한 행동" 블록을 추가해보세요.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Thinking Questions */}
        <Card variant="outlined">
          <CardContent className="p-4">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              💭 생각해보기
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">Q1.</span>
                <span>흥부는 왜 보물을 받았고, 놀부는 왜 벌을 받았을까요?</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">Q2.</span>
                <span>코딩에서 &quot;조건&quot;이 왜 중요할까요? (만약 ~라면)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">Q3.</span>
                <span>실제 컴퓨터 프로그램도 이런 조건문을 사용할까요?</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-end">
          <Link href="/stories/heungbu/writing">
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              논술 스튜디오로 이동
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </StoryLayout>
  );
}
