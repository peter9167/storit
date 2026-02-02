'use client';

import { useState } from 'react';
import {
  PenTool,
  Lightbulb,
  Users,
  MessageSquare,
  ChevronRight,
  RefreshCw,
  Sparkles,
  BookOpen,
  Scale,
  HelpCircle
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Card, CardContent, Textarea } from '@/components/ui';
import { clsx } from 'clsx';

// 논술 주제 타입
interface WritingTopic {
  id: string;
  title: string;
  story: string;
  question: string;
  perspectives: Perspective[];
  dataPoints?: DataPoint[];
}

interface Perspective {
  id: string;
  character: string;
  emoji: string;
  stance: string;
  argument: string;
  counterArgument?: string;
}

interface DataPoint {
  id: string;
  label: string;
  value: string;
  emoji: string;
}

// 논술 주제들
const WRITING_TOPICS: WritingTopic[] = [
  {
    id: 'three-pigs-material',
    title: '집짓기 재료 선택',
    story: '아기돼지 삼형제',
    question: '첫째 돼지가 짚으로 집을 지은 것은 잘못된 선택일까요?',
    perspectives: [
      {
        id: 'efficiency',
        character: '첫째 돼지',
        emoji: '🐷',
        stance: '찬성 (짚 선택 옹호)',
        argument: '빨리 집을 짓고 다른 일을 할 수 있었어요. 늑대가 오지 않았다면 가장 효율적인 선택이었죠.',
        counterArgument: '하지만 안전을 무시한 것 아닐까요?'
      },
      {
        id: 'safety',
        character: '셋째 돼지',
        emoji: '🐷',
        stance: '반대 (벽돌 선택 옹호)',
        argument: '시간이 오래 걸려도 안전한 집이 중요해요. 예상치 못한 위험에 대비해야 합니다.',
        counterArgument: '하지만 모든 위험을 대비하면 비효율적이지 않나요?'
      },
      {
        id: 'balance',
        character: '둘째 돼지',
        emoji: '🐷',
        stance: '중립 (나무 선택)',
        argument: '적당한 비용과 시간으로 어느 정도의 안전성을 확보할 수 있어요.',
        counterArgument: '결국 늑대에게 무너졌는데, 중간은 의미가 없는 것 아닐까요?'
      }
    ],
    dataPoints: [
      { id: 'straw-cost', label: '짚 비용', value: '10 코인', emoji: '💰' },
      { id: 'straw-time', label: '짚 건설 시간', value: '5분', emoji: '⏱️' },
      { id: 'brick-cost', label: '벽돌 비용', value: '100 코인', emoji: '💰' },
      { id: 'brick-time', label: '벽돌 건설 시간', value: '45분', emoji: '⏱️' },
      { id: 'wolf-probability', label: '늑대 출현 확률', value: '???', emoji: '🐺' },
    ]
  },
  {
    id: 'heungbu-nolbu',
    title: '재산 분배의 정의',
    story: '흥부와 놀부',
    question: '놀부가 동생에게 재산을 나눠주지 않은 것은 잘못일까요?',
    perspectives: [
      {
        id: 'nolbu',
        character: '놀부',
        emoji: '😤',
        stance: '놀부 옹호',
        argument: '부모님이 장남인 나에게 물려주신 재산이에요. 내가 관리할 권리가 있습니다.',
        counterArgument: '형제간의 우애와 도리는 어떻게 되나요?'
      },
      {
        id: 'heungbu',
        character: '흥부',
        emoji: '😊',
        stance: '흥부 옹호',
        argument: '같은 부모님의 자식인데, 형이 조금이라도 나눠줬으면 좋겠어요.',
        counterArgument: '스스로 노력해서 얻어야 하는 것 아닌가요?'
      },
      {
        id: 'modern',
        character: '현대인',
        emoji: '🤔',
        stance: '법적 관점',
        argument: '법적으로는 유언에 따라 상속되지만, 유류분이라는 제도도 있어요.',
        counterArgument: '법과 도덕은 항상 일치하지 않아요.'
      }
    ],
    dataPoints: [
      { id: 'total-wealth', label: '총 재산', value: '금 1000냥', emoji: '💰' },
      { id: 'nolbu-share', label: '놀부 몫', value: '1000냥 (100%)', emoji: '📊' },
      { id: 'heungbu-share', label: '흥부 몫', value: '0냥 (0%)', emoji: '📊' },
      { id: 'swallow-gift', label: '제비 보은', value: '금은보화', emoji: '🎁' },
    ]
  },
];

// AI 반론 생성 (시뮬레이션)
const generateCounterArgument = (content: string, perspective: string): string => {
  const counters: Record<string, string[]> = {
    efficiency: [
      '효율성만 중시하면 예상치 못한 위험에 취약해질 수 있어요.',
      '단기적으로는 이득이지만, 장기적으로는 더 큰 손해가 될 수 있어요.',
      '모든 것이 계획대로 되지 않는다면 어떻게 할까요?'
    ],
    safety: [
      '모든 위험에 대비하려면 무한한 자원이 필요해요. 현실적인가요?',
      '안전에 투자하는 동안 다른 기회를 놓칠 수 있어요.',
      '과도한 안전 추구는 오히려 발전을 막을 수 있어요.'
    ],
    balance: [
      '중간 선택이 항상 최선은 아니에요. 때로는 극단적 선택이 필요해요.',
      '어정쩡한 선택으로 양쪽 모두의 장점을 잃을 수 있어요.',
    ],
    nolbu: [
      '법적 권리와 도덕적 의무는 다를 수 있어요.',
      '가족 간의 유대와 사회적 책임은 어떻게 되나요?',
      '혼자만 잘 살면 행복할까요?'
    ],
    heungbu: [
      '다른 사람에게 의존하는 것이 정당한가요?',
      '스스로 노력해서 성취하는 것의 가치는요?',
    ],
    modern: [
      '법이 항상 정의로운 것은 아니에요.',
      '시대와 문화에 따라 정의의 기준이 달라요.',
    ]
  };

  const counterList = counters[perspective] || ['흥미로운 관점이에요. 하지만 다른 시각에서도 생각해볼까요?'];
  return counterList[Math.floor(Math.random() * counterList.length)];
};

export default function WritingStudioPage() {
  const [selectedTopic, setSelectedTopic] = useState<WritingTopic | null>(null);
  const [selectedPerspective, setSelectedPerspective] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [showAiFeedback, setShowAiFeedback] = useState(false);
  const [aiFeedback, setAiFeedback] = useState('');
  const [insertedData, setInsertedData] = useState<string[]>([]);

  const handleTopicSelect = (topic: WritingTopic) => {
    setSelectedTopic(topic);
    setSelectedPerspective(null);
    setContent('');
    setShowAiFeedback(false);
    setAiFeedback('');
    setInsertedData([]);
  };

  const handleInsertData = (data: DataPoint) => {
    const insertion = `[${data.emoji} ${data.label}: ${data.value}]`;
    setContent(prev => prev + insertion);
    if (!insertedData.includes(data.id)) {
      setInsertedData(prev => [...prev, data.id]);
    }
  };

  const handleGetFeedback = () => {
    if (!selectedPerspective || content.length < 20) return;

    const feedback = generateCounterArgument(content, selectedPerspective);
    setAiFeedback(feedback);
    setShowAiFeedback(true);
  };

  const handleReset = () => {
    setSelectedTopic(null);
    setSelectedPerspective(null);
    setContent('');
    setShowAiFeedback(false);
    setAiFeedback('');
    setInsertedData([]);
  };

  const wordCount = content.replace(/\s/g, '').length;

  return (
    <div className="min-h-screen bg-slate-100">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Title */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <PenTool className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">논술 스튜디오</h1>
              <p className="text-sm text-slate-500">다양한 관점에서 생각하고, 나만의 의견을 써보세요</p>
            </div>
          </div>
        </div>

        {/* Topic Selection */}
        {!selectedTopic ? (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              논술 주제 선택하기
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {WRITING_TOPICS.map(topic => (
                <Card
                  key={topic.id}
                  variant="elevated"
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleTopicSelect(topic)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{topic.perspectives[0].emoji}</div>
                      <div className="flex-1">
                        <div className="text-xs text-slate-500 mb-1">{topic.story}</div>
                        <h3 className="font-bold text-slate-800 mb-2">{topic.title}</h3>
                        <p className="text-sm text-slate-600">{topic.question}</p>
                        <div className="flex items-center gap-1 mt-3 text-xs text-blue-600">
                          <Users className="w-3 h-3" />
                          {topic.perspectives.length}개의 관점
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Philosophy Banner */}
            <Card variant="outlined" className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Scale className="w-8 h-8 text-amber-600 flex-shrink-0" />
                  <div>
                    <h3 className="font-bold text-amber-800 mb-1">논술에는 정답이 없어요</h3>
                    <p className="text-sm text-amber-700">
                      첫째 돼지의 짚 선택이 틀린 것일까요? 늑대가 오지 않았다면 가장 현명한 선택이었을 수도 있어요.
                      <br />
                      놀부가 나쁜 사람일까요? 자신의 재산을 지키는 것은 권리일 수도 있어요.
                      <br />
                      <strong>여러 관점에서 생각하고, 나만의 의견을 만들어보세요!</strong>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Back Button */}
            <Button variant="ghost" size="sm" onClick={handleReset}>
              ← 다른 주제 선택하기
            </Button>

            {/* Topic Header */}
            <Card variant="elevated" className="bg-gradient-to-r from-slate-800 to-slate-900 text-white">
              <CardContent className="p-6">
                <div className="text-sm opacity-70 mb-1">{selectedTopic.story}</div>
                <h2 className="text-xl font-bold mb-2">{selectedTopic.title}</h2>
                <p className="text-lg opacity-90">{selectedTopic.question}</p>
              </CardContent>
            </Card>

            {/* Perspectives */}
            <div>
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Users className="w-5 h-5" />
                다양한 관점
                <span className="text-sm font-normal text-slate-500">(하나를 선택해서 글을 써보세요)</span>
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                {selectedTopic.perspectives.map(perspective => (
                  <Card
                    key={perspective.id}
                    variant={selectedPerspective === perspective.id ? 'elevated' : 'outlined'}
                    className={clsx(
                      'cursor-pointer transition-all',
                      selectedPerspective === perspective.id
                        ? 'ring-2 ring-blue-500 bg-blue-50'
                        : 'hover:shadow-md'
                    )}
                    onClick={() => setSelectedPerspective(perspective.id)}
                  >
                    <CardContent className="p-4">
                      <div className="text-center mb-3">
                        <span className="text-4xl">{perspective.emoji}</span>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-slate-500">{perspective.character}</div>
                        <div className="font-bold text-slate-800 mb-2">{perspective.stance}</div>
                        <p className="text-sm text-slate-600">{perspective.argument}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Data Points */}
            {selectedTopic.dataPoints && (
              <Card variant="outlined">
                <CardContent className="p-4">
                  <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-amber-500" />
                    참고 데이터
                    <span className="text-sm font-normal text-slate-500">(클릭하면 글에 삽입됩니다)</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTopic.dataPoints.map(data => (
                      <button
                        key={data.id}
                        onClick={() => handleInsertData(data)}
                        className={clsx(
                          'px-3 py-2 rounded-lg border text-sm transition-all',
                          'hover:scale-105 hover:shadow-md',
                          insertedData.includes(data.id)
                            ? 'bg-green-100 border-green-300 text-green-700'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        {data.emoji} {data.label}: <strong>{data.value}</strong>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Writing Area */}
            <Card variant="elevated">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <PenTool className="w-5 h-5" />
                    내 의견 쓰기
                  </h3>
                  <div className="text-sm text-slate-500">
                    {wordCount}자 작성됨
                  </div>
                </div>

                {!selectedPerspective ? (
                  <div className="bg-slate-100 rounded-lg p-8 text-center text-slate-500">
                    <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    위에서 관점을 먼저 선택해주세요
                  </div>
                ) : (
                  <>
                    <div className="bg-blue-50 rounded-lg p-3 mb-4 text-sm text-blue-700">
                      <strong>선택한 관점:</strong>{' '}
                      {selectedTopic.perspectives.find(p => p.id === selectedPerspective)?.stance}
                      <br />
                      이 관점에서 자유롭게 의견을 써보세요. 다른 관점도 언급하면 좋아요!
                    </div>
                    <Textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="나의 의견을 자유롭게 써보세요..."
                      className="min-h-[200px]"
                    />
                  </>
                )}
              </CardContent>
            </Card>

            {/* AI Feedback */}
            {selectedPerspective && content.length >= 20 && (
              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={handleGetFeedback}
                  className="border-purple-300 text-purple-700"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  AI에게 반론 받아보기
                </Button>
              </div>
            )}

            {showAiFeedback && aiFeedback && (
              <Card variant="outlined" className="bg-purple-50 border-purple-200">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <div className="font-bold text-purple-800 mb-1">AI의 반론</div>
                      <p className="text-purple-700">{aiFeedback}</p>
                      <p className="text-sm text-purple-500 mt-2">
                        💡 이 반론에 대해서도 생각해보고, 글을 보완해보세요!
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={handleGetFeedback}
                      >
                        <RefreshCw className="w-4 h-4 mr-1" />
                        다른 반론 받기
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Counter Question */}
            {selectedPerspective && (
              <Card variant="outlined" className="bg-amber-50 border-amber-200">
                <CardContent className="p-4">
                  <h4 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4" />
                    생각해볼 질문
                  </h4>
                  <p className="text-amber-700">
                    {selectedTopic.perspectives.find(p => p.id === selectedPerspective)?.counterArgument}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
