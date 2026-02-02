'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Maximize2,
  Minimize2,
  ExternalLink,
  Target,
  X,
  ChevronRight,
  Lightbulb,
  HelpCircle,
  MessageSquare,
  Cpu,
  Code2,
  BookOpen,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Card, Badge } from '@/components/ui';
import { StoryScenario, getScenariosByStory } from '@/lib/blockly/storyScenarios';
import { clsx } from 'clsx';

// 에디터 임베드 URL 옵션들
const EDITOR_URLS = {
  // Scratch Foundation GitHub Pages 데모 (iframe 임베드 가능)
  'scratch-gui': 'https://scratchfoundation.github.io/scratch-gui/',
};

// 외부 링크 (iframe 임베드 불가, 새 창으로 열기)
const EXTERNAL_EDITORS = {
  entry: { name: '엔트리', url: 'https://playentry.org/ws/new', color: 'green' },
  scratch: { name: 'Scratch 공식', url: 'https://scratch.mit.edu/projects/editor/', color: 'orange' },
};

type EditorType = 'scratch-gui';

export default function CodingStudioPage() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showScenarioModal, setShowScenarioModal] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<StoryScenario | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [editorType, setEditorType] = useState<EditorType>('scratch-gui');
  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const [infoPanelTab, setInfoPanelTab] = useState<'mission' | 'hints' | 'discussion' | 'guide'>('guide');

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 전체화면 토글
  const handleFullscreen = useCallback(() => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }, [isFullscreen]);

  // 전체화면 상태 감지
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // 시나리오 선택 처리
  const handleSelectScenario = useCallback((scenario: StoryScenario) => {
    setSelectedScenario(scenario);
    setShowScenarioModal(false);
    setInfoPanelTab('mission');
    setShowInfoPanel(true);
  }, []);

  // 시나리오 닫기
  const handleCloseScenario = useCallback(() => {
    setSelectedScenario(null);
    setInfoPanelTab('guide');
  }, []);

  // 에디터 URL 가져오기
  const getEditorUrl = useCallback(() => {
    return EDITOR_URLS[editorType];
  }, [editorType]);

  // 새 창에서 열기
  const openInNewWindow = useCallback(() => {
    window.open(getEditorUrl(), '_blank');
  }, [getEditorUrl]);

  // 시나리오 선택 모달
  const renderScenarioModal = () => {
    const pigScenarios = getScenariosByStory('three-pigs');
    const heungbuScenarios = getScenariosByStory('heungbu');

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <Card variant="elevated" className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <div className="p-4 border-b bg-gradient-to-r from-purple-500 to-indigo-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              <h2 className="font-bold text-lg">코딩 미션 선택</h2>
            </div>
            <button onClick={() => setShowScenarioModal(false)} className="p-1 hover:bg-white/20 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-60px)]">
            <p className="text-slate-600 mb-6">
              이야기 속 상황을 코딩으로 해결해보세요! Scratch에서 블록을 조합하여 미션을 완료하세요.
            </p>

            {/* 아기돼지 삼형제 */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🐷</span>
                <h3 className="font-bold text-lg text-slate-800">아기돼지 삼형제</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {pigScenarios.map(scenario => (
                  <button
                    key={scenario.id}
                    onClick={() => handleSelectScenario(scenario)}
                    className="text-left p-4 rounded-xl border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{scenario.emoji}</span>
                      <Badge variant={scenario.difficulty === 1 ? 'success' : scenario.difficulty === 2 ? 'warning' : 'danger'}>
                        {scenario.difficulty === 1 ? '쉬움' : scenario.difficulty === 2 ? '보통' : '어려움'}
                      </Badge>
                    </div>
                    <h4 className="font-bold text-slate-800 mb-1 group-hover:text-blue-600">
                      {scenario.title}
                    </h4>
                    <p className="text-sm text-slate-500 line-clamp-2">
                      {scenario.description}
                    </p>
                    <div className="mt-3 flex items-center text-xs text-blue-500">
                      <span>미션 시작</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 흥부놀부 */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🐦</span>
                <h3 className="font-bold text-lg text-slate-800">흥부놀부</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {heungbuScenarios.map(scenario => (
                  <button
                    key={scenario.id}
                    onClick={() => handleSelectScenario(scenario)}
                    className="text-left p-4 rounded-xl border-2 border-slate-200 hover:border-green-400 hover:bg-green-50 transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{scenario.emoji}</span>
                      <Badge variant={scenario.difficulty === 1 ? 'success' : scenario.difficulty === 2 ? 'warning' : 'danger'}>
                        {scenario.difficulty === 1 ? '쉬움' : scenario.difficulty === 2 ? '보통' : '어려움'}
                      </Badge>
                    </div>
                    <h4 className="font-bold text-slate-800 mb-1 group-hover:text-green-600">
                      {scenario.title}
                    </h4>
                    <p className="text-sm text-slate-500 line-clamp-2">
                      {scenario.description}
                    </p>
                    <div className="mt-3 flex items-center text-xs text-green-500">
                      <span>미션 시작</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  };

  // 정보 패널 (미션, 힌트, 토론, 가이드)
  const renderInfoPanel = () => {
    return (
      <Card variant="outlined" className="h-full overflow-hidden flex flex-col">
        {/* 탭 헤더 */}
        <div className="px-3 py-2 border-b bg-slate-800 flex items-center justify-between">
          <div className="flex gap-2">
            {selectedScenario && (
              <>
                <button
                  onClick={() => setInfoPanelTab('mission')}
                  className={clsx(
                    'text-xs px-2 py-1 rounded flex items-center gap-1',
                    infoPanelTab === 'mission' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  )}
                >
                  <Target className="w-3 h-3" />
                  미션
                </button>
                <button
                  onClick={() => setInfoPanelTab('hints')}
                  className={clsx(
                    'text-xs px-2 py-1 rounded flex items-center gap-1',
                    infoPanelTab === 'hints' ? 'bg-yellow-600 text-white' : 'text-slate-400 hover:text-white'
                  )}
                >
                  <Lightbulb className="w-3 h-3" />
                  힌트
                </button>
                <button
                  onClick={() => setInfoPanelTab('discussion')}
                  className={clsx(
                    'text-xs px-2 py-1 rounded flex items-center gap-1',
                    infoPanelTab === 'discussion' ? 'bg-green-600 text-white' : 'text-slate-400 hover:text-white'
                  )}
                >
                  <MessageSquare className="w-3 h-3" />
                  토론
                </button>
              </>
            )}
            <button
              onClick={() => setInfoPanelTab('guide')}
              className={clsx(
                'text-xs px-2 py-1 rounded flex items-center gap-1',
                infoPanelTab === 'guide' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              )}
            >
              <BookOpen className="w-3 h-3" />
              가이드
            </button>
          </div>
          <button
            onClick={() => setShowInfoPanel(false)}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 컨텐츠 */}
        <div className="flex-1 overflow-y-auto">
          {/* 미션 */}
          {infoPanelTab === 'mission' && selectedScenario && (
            <div className="p-4 bg-blue-50">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-3xl">{selectedScenario.emoji}</span>
                <div>
                  <h3 className="font-bold text-blue-800">{selectedScenario.title}</h3>
                  <Badge variant={selectedScenario.difficulty === 1 ? 'success' : selectedScenario.difficulty === 2 ? 'warning' : 'danger'}>
                    {selectedScenario.difficulty === 1 ? '쉬움' : selectedScenario.difficulty === 2 ? '보통' : '어려움'}
                  </Badge>
                </div>
              </div>

              <p className="text-sm text-blue-700 mb-4">{selectedScenario.description}</p>

              <div className="bg-white p-3 rounded-lg border border-blue-200 mb-4">
                <h4 className="font-bold text-blue-800 mb-2 flex items-center gap-1">
                  <Target className="w-4 h-4" />
                  {selectedScenario.mission.title}
                </h4>
                <p className="text-sm text-blue-600">{selectedScenario.mission.description}</p>
              </div>

              <div className="bg-blue-100 p-3 rounded-lg mb-4">
                <p className="text-xs text-blue-600">
                  <span className="font-medium">💡 힌트:</span> {selectedScenario.mission.hint}
                </p>
              </div>

              <div className="border-t border-blue-200 pt-3">
                <h5 className="font-medium text-blue-800 mb-2 text-sm">사용할 변수</h5>
                <div className="space-y-2">
                  {selectedScenario.variables.map(v => (
                    <div key={v.name} className="bg-white p-2 rounded border border-blue-100">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-blue-700 text-sm">{v.displayName}</span>
                        <span className="text-blue-500 text-xs">{v.defaultValue}{v.unit}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{v.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 힌트 */}
          {infoPanelTab === 'hints' && selectedScenario && (
            <div className="p-4 bg-yellow-50">
              <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                단계별 힌트
              </h4>
              <ul className="space-y-3">
                {selectedScenario.hints.map((hint, i) => (
                  <li key={i} className="flex gap-2 text-sm text-yellow-700 bg-white p-3 rounded-lg border border-yellow-200">
                    <span className="font-bold text-yellow-600">{i + 1}.</span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 pt-4 border-t border-yellow-200">
                <h5 className="font-medium text-yellow-800 mb-2">학습 목표</h5>
                <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
                  {selectedScenario.learningGoals.map((goal, i) => (
                    <li key={i}>{goal}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 토론 */}
          {infoPanelTab === 'discussion' && selectedScenario && (
            <div className="p-4 bg-green-50">
              <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                토론 질문
              </h4>
              <p className="text-sm text-green-600 mb-4">
                코딩을 마친 후, 다음 질문들에 대해 친구들과 이야기해보세요:
              </p>
              <ul className="space-y-3">
                {selectedScenario.discussionQuestions.map((q, i) => (
                  <li key={i} className="bg-white p-3 rounded-lg border border-green-200">
                    <span className="text-sm text-green-700">{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 가이드 */}
          {infoPanelTab === 'guide' && (
            <div className="p-4">
              <h4 className="font-bold text-slate-800 mb-3">스크래치 시작하기</h4>

              <div className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <h5 className="font-medium text-blue-800 mb-2">1. 스프라이트 선택</h5>
                  <p className="text-sm text-blue-600">
                    오른쪽 하단의 고양이 아이콘을 클릭해서 새로운 캐릭터(스프라이트)를 추가하세요.
                  </p>
                </div>

                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <h5 className="font-medium text-green-800 mb-2">2. 블록 조합하기</h5>
                  <p className="text-sm text-green-600">
                    왼쪽에서 블록을 드래그해서 스크립트 영역에 놓으세요. 블록들을 연결하면 프로그램이 됩니다.
                  </p>
                </div>

                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                  <h5 className="font-medium text-yellow-800 mb-2">3. 실행하기</h5>
                  <p className="text-sm text-yellow-600">
                    초록색 깃발을 클릭하면 프로그램이 실행됩니다. 빨간색 정지 버튼으로 멈출 수 있어요.
                  </p>
                </div>

                <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                  <h5 className="font-medium text-purple-800 mb-2">4. 저장하기</h5>
                  <p className="text-sm text-purple-600">
                    파일 &gt; 컴퓨터에 저장하기로 프로젝트를 저장할 수 있습니다.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t">
                <h5 className="font-medium text-slate-800 mb-3">주요 블록 카테고리</h5>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="p-2 rounded bg-blue-100 text-blue-800">동작 - 이동, 회전</div>
                  <div className="p-2 rounded bg-purple-100 text-purple-800">형태 - 말하기, 모양</div>
                  <div className="p-2 rounded bg-yellow-100 text-yellow-800">이벤트 - 시작점</div>
                  <div className="p-2 rounded bg-orange-100 text-orange-800">제어 - 반복, 조건</div>
                  <div className="p-2 rounded bg-cyan-100 text-cyan-800">감지 - 충돌, 질문</div>
                  <div className="p-2 rounded bg-green-100 text-green-800">연산 - 계산, 비교</div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <Cpu className="w-5 h-5 text-amber-600" />
                  <h5 className="font-medium text-amber-800">하드웨어 연결하려면?</h5>
                </div>
                <div className="text-sm text-amber-700 space-y-2">
                  <p>아두이노/하드웨어 연결은 외부 에디터를 사용하세요:</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => window.open(EXTERNAL_EDITORS.entry.url, '_blank')}
                      className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-medium hover:bg-green-600"
                    >
                      엔트리 열기 (아두이노 지원)
                    </button>
                    <button
                      onClick={() => window.open(EXTERNAL_EDITORS.scratch.url, '_blank')}
                      className="px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-medium hover:bg-orange-600"
                    >
                      Scratch 공식
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col" ref={containerRef}>
      {!isFullscreen && <Header />}

      <main className="flex-1 flex flex-col px-4 py-4">
        {/* Title & Controls */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">스크래치 코딩 스튜디오</h1>
              {selectedScenario && (
                <p className="text-sm text-purple-600 flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  {selectedScenario.title}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 외부 에디터 바로가기 */}
            <div className="flex items-center gap-1 bg-slate-200 rounded-lg p-1">
              <span className="px-2 text-xs text-slate-500">외부 에디터:</span>
              <button
                onClick={() => window.open(EXTERNAL_EDITORS.entry.url, '_blank')}
                className="px-3 py-1.5 text-sm rounded-md text-green-600 hover:bg-white hover:shadow transition-all"
              >
                엔트리
              </button>
              <button
                onClick={() => window.open(EXTERNAL_EDITORS.scratch.url, '_blank')}
                className="px-3 py-1.5 text-sm rounded-md text-orange-600 hover:bg-white hover:shadow transition-all"
              >
                Scratch
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowScenarioModal(true)}
              className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200 hover:border-purple-400"
            >
              <Target className="w-4 h-4 mr-1 text-purple-500" />
              코딩 미션
            </Button>

            {selectedScenario && (
              <Button variant="ghost" size="sm" onClick={handleCloseScenario}>
                <X className="w-4 h-4 mr-1" />
                미션 종료
              </Button>
            )}

            {!showInfoPanel && (
              <Button variant="ghost" size="sm" onClick={() => setShowInfoPanel(true)}>
                <BookOpen className="w-4 h-4 mr-1" />
                정보 패널
              </Button>
            )}

            <Button variant="ghost" size="sm" onClick={openInNewWindow}>
              <ExternalLink className="w-4 h-4 mr-1" />
              새 창
            </Button>

            <Button variant="ghost" size="sm" onClick={handleFullscreen}>
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex gap-4 min-h-0">
          {/* Scratch Editor iframe */}
          <div className={clsx(
            'flex-1 min-w-0',
            showInfoPanel ? 'w-3/4' : 'w-full'
          )}>
            <Card variant="elevated" className="h-full overflow-hidden">
              <div className="w-full h-full relative bg-white">
                <iframe
                  ref={iframeRef}
                  src={getEditorUrl()}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
                  allowFullScreen
                  title="Scratch Editor"
                />

                {/* 로딩 오버레이 */}
                <div className="absolute inset-0 flex items-center justify-center bg-slate-100 pointer-events-none opacity-0 transition-opacity" id="loading-overlay">
                  <div className="text-center">
                    <div className="animate-spin w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-3" />
                    <p className="text-slate-600">에디터 로딩 중...</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Info Panel */}
          {showInfoPanel && (
            <div className="w-80 flex-shrink-0">
              {renderInfoPanel()}
            </div>
          )}
        </div>

        {/* Bottom Info Bar */}
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <div className="flex items-center gap-4">
            <span>Scratch GUI 에디터 (임베드)</span>
            <span className="text-slate-300">|</span>
            <span>프로젝트 저장: 파일 → 컴퓨터에 저장하기</span>
          </div>
          <div className="flex items-center gap-2 text-amber-600">
            <Cpu className="w-4 h-4" />
            <span>하드웨어 연결: 엔트리 또는 Scratch Link 사용 (새 창)</span>
          </div>
        </div>
      </main>

      {/* Scenario Modal */}
      {showScenarioModal && renderScenarioModal()}
    </div>
  );
}
