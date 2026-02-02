'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  Play,
  Square,
  Save,
  Code2,
  Upload,
  RotateCcw,
  X,
  Plus,
  Target,
  ChevronRight,
  Lightbulb,
  HelpCircle,
  Cpu,
  Usb,
  Wifi,
  WifiOff,
  Download,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { SpriteStage } from '@/components/coding/SpriteStage';
import { SpriteEngine, StageState, LogEntry, BlockNode } from '@/lib/blockly/SpriteEngine';
import { StoryScenario, getScenariosByStory, AVAILABLE_SPRITES } from '@/lib/blockly/storyScenarios';
import { SerialManager, SerialLog } from '@/lib/hardware/serialManager';
import type { BlocklyEditorRef } from '@/components/coding/BlocklyEditor';
import { clsx } from 'clsx';

const BlocklyEditor = dynamic(
  () => import('@/components/coding/BlocklyEditor'),
  {
    ssr: false,
    loading: () => (
      <div className="h-full flex items-center justify-center bg-slate-100 rounded-lg">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-slate-500">블록 에디터 로딩 중...</p>
        </div>
      </div>
    ),
  }
);

type RightTab = 'stage' | 'hardware' | 'mission';
type BottomTab = 'console' | 'serial' | 'hints';

export default function CodingStudioPage() {
  // 시나리오
  const [selectedScenario, setSelectedScenario] = useState<StoryScenario | null>(null);
  const [showScenarioModal, setShowScenarioModal] = useState(false);
  const [showSpriteModal, setShowSpriteModal] = useState(false);

  // 블록 에디터
  const [blockCount, setBlockCount] = useState(0);
  const [workspaceXml, setWorkspaceXml] = useState('');
  const [workspaceBlocks, setWorkspaceBlocks] = useState<BlockNode[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  // 스테이지
  const [stageState, setStageState] = useState<StageState>({
    width: 480,
    height: 360,
    background: 'sky',
    sprites: [{ id: 'main', name: '스프라이트', emoji: '🐱', x: 0, y: 0, direction: 90, visible: true, saying: null, scale: 1, costume: 0, costumes: ['🐱'] }],
  });
  const [selectedSpriteId, setSelectedSpriteId] = useState('main');

  // 패널 상태
  const [rightTab, setRightTab] = useState<RightTab>('stage');
  const [bottomTab, setBottomTab] = useState<BottomTab>('console');

  // 로그
  const [logs, setLogs] = useState<LogEntry[]>([
    { type: 'info', message: '스토릿 블록 코딩 스튜디오에 오신 것을 환영합니다!', timestamp: Date.now() },
  ]);

  // 하드웨어
  const [isHwConnected, setIsHwConnected] = useState(false);
  const [serialLogs, setSerialLogs] = useState<SerialLog[]>([]);
  const [hwSupported, setHwSupported] = useState(false);

  const engineRef = useRef<SpriteEngine | null>(null);
  const blocklyRef = useRef<BlocklyEditorRef | null>(null);
  const serialRef = useRef<SerialManager | null>(null);

  // 엔진 초기화
  useEffect(() => {
    engineRef.current = new SpriteEngine(
      (newStage) => setStageState(newStage),
      (entry) => setLogs(prev => [...prev.slice(-100), entry])
    );
    engineRef.current.addSprite({ id: 'main', name: '스프라이트', emoji: '🐱' });

    // Web Serial 지원 확인
    setHwSupported(SerialManager.isSupported());

    // SerialManager 초기화
    serialRef.current = new SerialManager(
      (log) => setSerialLogs(prev => [...prev.slice(-100), log]),
      (data) => {
        setLogs(prev => [...prev.slice(-100), { type: 'info', message: `[HW] ${data}`, timestamp: Date.now() }]);
      },
      (connected) => setIsHwConnected(connected)
    );

    return () => {
      engineRef.current?.stop();
      serialRef.current?.disconnect();
    };
  }, []);

  // 하드웨어 연결/해제
  const handleHwConnect = useCallback(async () => {
    if (!serialRef.current) return;
    if (isHwConnected) {
      await serialRef.current.disconnect();
    } else {
      await serialRef.current.connect(9600);
    }
  }, [isHwConnected]);

  // 블록 실행
  const handleRun = useCallback(async () => {
    if (!engineRef.current) return;

    if (isRunning) {
      engineRef.current.stop();
      setIsRunning(false);
      return;
    }

    setIsRunning(true);

    // 스프라이트 초기화
    engineRef.current.reset();
    if (selectedScenario) {
      engineRef.current.setBackground(selectedScenario.background);
      selectedScenario.sprites.forEach(sprite => {
        engineRef.current?.addSprite({ id: sprite.id, name: sprite.name, emoji: sprite.emoji, x: sprite.x, y: sprite.y });
      });
    } else {
      stageState.sprites.forEach(sprite => {
        engineRef.current?.addSprite({ id: sprite.id, name: sprite.name, emoji: sprite.emoji });
      });
    }

    const blocksToRun = blocklyRef.current?.getBlocks() || workspaceBlocks;

    if (blocksToRun.length > 0) {
      setLogs(prev => [...prev, { type: 'info', message: `▶ ${blocksToRun.length}개 블록 실행 중...`, timestamp: Date.now() }]);

      // 하드웨어 블록 실행
      for (const block of blocksToRun) {
        await executeBlockWithHardware(block);
      }

      // 스프라이트 블록 실행
      const spriteId = selectedSpriteId || 'main';
      await engineRef.current.executeBlocks(blocksToRun, spriteId);
    } else {
      setLogs(prev => [...prev, { type: 'info', message: '블록을 추가하고 실행하세요!', timestamp: Date.now() }]);
    }

    setIsRunning(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, selectedScenario, workspaceBlocks, selectedSpriteId, stageState.sprites]);

  // 하드웨어 블록 실행
  const executeBlockWithHardware = useCallback(async (block: BlockNode) => {
    if (!serialRef.current?.getIsConnected()) return;

    const serial = serialRef.current;
    const f = block.fields || {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inp = (block.inputs || {}) as Record<string, any>;

    switch (block.type) {
      case 'hw_pin_mode':
        await serial.pinMode(
          Number(f.PIN || 13),
          (String(f.MODE || 'OUTPUT')) as 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP'
        );
        break;
      case 'hw_digital_write':
        await serial.digitalWrite(
          Number(f.PIN || 13),
          Number(f.VALUE || 0) as 0 | 1
        );
        break;
      case 'hw_analog_write':
        await serial.analogWrite(
          Number(f.PIN || 9),
          Number(inp.VALUE?.fields?.NUM ?? inp.VALUE ?? 128)
        );
        break;
      case 'hw_servo':
        await serial.setServo(
          Number(f.PIN || 9),
          Number(inp.ANGLE?.fields?.NUM ?? inp.ANGLE ?? 90)
        );
        break;
      case 'hw_tone':
        await serial.playTone(
          Number(f.PIN || 8),
          Number(inp.FREQ?.fields?.NUM ?? inp.FREQ ?? 440),
          Number(inp.DURATION?.fields?.NUM ?? inp.DURATION ?? 500)
        );
        break;
      case 'hw_no_tone':
        await serial.stopTone(Number(f.PIN || 8));
        break;
      case 'hw_led_blink': {
        const pin = Number(f.PIN || 13);
        const times = Number(inp.TIMES?.fields?.NUM ?? inp.TIMES ?? 5);
        const interval = Number(inp.INTERVAL?.fields?.NUM ?? inp.INTERVAL ?? 500);
        for (let i = 0; i < times; i++) {
          await serial.digitalWrite(pin, 1);
          await new Promise(r => setTimeout(r, interval));
          await serial.digitalWrite(pin, 0);
          await new Promise(r => setTimeout(r, interval));
        }
        break;
      }
    }

    if (block.next) {
      await executeBlockWithHardware(block.next);
    }
  }, []);

  const handleReset = useCallback(() => {
    engineRef.current?.reset();
    engineRef.current?.addSprite({ id: 'main', name: '스프라이트', emoji: '🐱' });
    setSelectedSpriteId('main');
    setLogs([{ type: 'info', message: '초기화되었습니다.', timestamp: Date.now() }]);
  }, []);

  const handleSave = useCallback(() => {
    if (workspaceXml) {
      localStorage.setItem('storit-workspace', workspaceXml);
      setLogs(prev => [...prev, { type: 'info', message: '저장 완료!', timestamp: Date.now() }]);
    }
  }, [workspaceXml]);

  const handleLoad = useCallback(() => {
    const saved = localStorage.getItem('storit-workspace');
    if (saved) {
      setLogs(prev => [...prev, { type: 'info', message: '불러오기 완료!', timestamp: Date.now() }]);
    } else {
      setLogs(prev => [...prev, { type: 'info', message: '저장된 프로젝트가 없습니다.', timestamp: Date.now() }]);
    }
  }, []);

  const handleWorkspaceChange = useCallback((xml: string, count: number) => {
    setWorkspaceXml(xml);
    setBlockCount(count);
  }, []);

  const handleBlocksChange = useCallback((blocks: BlockNode[]) => {
    setWorkspaceBlocks(blocks);
  }, []);

  const handleSelectScenario = useCallback((scenario: StoryScenario) => {
    setSelectedScenario(scenario);
    setShowScenarioModal(false);
    setRightTab('mission');
    if (engineRef.current) {
      engineRef.current.reset();
      engineRef.current.setBackground(scenario.background);
      scenario.sprites.forEach(sprite => {
        engineRef.current?.addSprite({ id: sprite.id, name: sprite.name, emoji: sprite.emoji, x: sprite.x, y: sprite.y });
      });
      if (scenario.sprites.length > 0) setSelectedSpriteId(scenario.sprites[0].id);
    }
    setLogs([
      { type: 'event', message: `📖 ${scenario.title}`, timestamp: Date.now() },
      { type: 'info', message: scenario.description, timestamp: Date.now() },
    ]);
  }, []);

  const handleCloseScenario = useCallback(() => {
    setSelectedScenario(null);
    setRightTab('stage');
    handleReset();
  }, [handleReset]);

  const handleAddSprite = useCallback((emoji: string, name: string) => {
    if (!engineRef.current) return;
    const id = `sprite_${Date.now()}`;
    engineRef.current.addSprite({ id, name, emoji, x: Math.random() * 100 - 50, y: Math.random() * 100 - 50 });
    setSelectedSpriteId(id);
    setShowSpriteModal(false);
  }, []);

  const handleDeleteSprite = useCallback((id: string) => {
    if (stageState.sprites.length <= 1) return;
    setStageState(prev => ({ ...prev, sprites: prev.sprites.filter(s => s.id !== id) }));
    if (selectedSpriteId === id) {
      setSelectedSpriteId(stageState.sprites.find(s => s.id !== id)?.id || 'main');
    }
  }, [stageState.sprites, selectedSpriteId]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col px-4 py-3 max-w-[1800px] mx-auto w-full">
        {/* 상단 툴바 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800">블록 코딩 스튜디오</h1>
              {selectedScenario && (
                <p className="text-xs text-purple-600 flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  {selectedScenario.title}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 하드웨어 연결 */}
            <Button
              variant={isHwConnected ? 'primary' : 'outline'}
              size="sm"
              onClick={handleHwConnect}
              disabled={!hwSupported}
              className={clsx(isHwConnected && 'bg-teal-600 hover:bg-teal-700')}
            >
              {isHwConnected ? <Wifi className="w-4 h-4 mr-1" /> : <WifiOff className="w-4 h-4 mr-1" />}
              {isHwConnected ? '연결됨' : hwSupported ? '아두이노 연결' : '미지원 브라우저'}
            </Button>

            <div className="w-px h-6 bg-slate-300" />

            <Button variant="outline" size="sm" onClick={() => setShowScenarioModal(true)}>
              <Target className="w-4 h-4 mr-1 text-purple-500" />
              코딩 미션
            </Button>

            {selectedScenario && (
              <Button variant="ghost" size="sm" onClick={handleCloseScenario}>
                <X className="w-4 h-4 mr-1" />
                미션 종료
              </Button>
            )}

            <div className="w-px h-6 bg-slate-300" />

            <Button variant="ghost" size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-1" />저장</Button>
            <Button variant="ghost" size="sm" onClick={handleLoad}><Upload className="w-4 h-4 mr-1" />불러오기</Button>
            <Button variant="ghost" size="sm" onClick={handleReset}><RotateCcw className="w-4 h-4 mr-1" />초기화</Button>

            <Button
              size="sm"
              variant={isRunning ? 'outline' : 'primary'}
              onClick={handleRun}
              className={clsx(isRunning && 'border-red-400 text-red-500 hover:bg-red-50')}
            >
              {isRunning ? <><Square className="w-4 h-4 mr-1" />중지</> : <><Play className="w-4 h-4 mr-1" />실행</>}
            </Button>
          </div>
        </div>

        {/* 메인 레이아웃 */}
        <div className="flex-1 flex gap-3 min-h-0">
          {/* 왼쪽: 블록 에디터 */}
          <div className="flex-1 min-w-0">
            <Card variant="elevated" className="h-full overflow-hidden">
              <div className="h-full">
                <BlocklyEditor
                  ref={blocklyRef}
                  className="w-full h-full"
                  onWorkspaceChange={handleWorkspaceChange}
                  onBlocksChange={handleBlocksChange}
                />
              </div>
            </Card>
          </div>

          {/* 오른쪽: 스테이지 + 하드웨어 + 미션 */}
          <div className="w-[380px] flex-shrink-0 flex flex-col gap-3">
            {/* 탭 */}
            <div className="flex bg-slate-200 rounded-lg p-1">
              <button
                onClick={() => setRightTab('stage')}
                className={clsx('flex-1 px-3 py-1.5 text-sm rounded-md transition-all', rightTab === 'stage' ? 'bg-white shadow font-medium text-blue-600' : 'text-slate-600')}
              >
                스테이지
              </button>
              <button
                onClick={() => setRightTab('hardware')}
                className={clsx('flex-1 px-3 py-1.5 text-sm rounded-md transition-all flex items-center justify-center gap-1',
                  rightTab === 'hardware' ? 'bg-white shadow font-medium text-teal-600' : 'text-slate-600'
                )}
              >
                <Cpu className="w-3 h-3" />
                하드웨어
                {isHwConnected && <span className="w-2 h-2 bg-green-500 rounded-full" />}
              </button>
              {selectedScenario && (
                <button
                  onClick={() => setRightTab('mission')}
                  className={clsx('flex-1 px-3 py-1.5 text-sm rounded-md transition-all', rightTab === 'mission' ? 'bg-white shadow font-medium text-purple-600' : 'text-slate-600')}
                >
                  미션
                </button>
              )}
            </div>

            {/* 스테이지 탭 */}
            {rightTab === 'stage' && (
              <Card variant="outlined" className="flex-1 overflow-hidden flex flex-col">
                <CardContent className="p-0 flex-1 flex flex-col">
                  <div className="px-3 py-2 border-b bg-slate-50 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">{blockCount}개 블록</span>
                    <button onClick={() => setShowSpriteModal(true)} className="p-1 hover:bg-slate-200 rounded text-slate-500">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-3 flex-1">
                    <SpriteStage stage={stageState} className="w-full" />
                  </div>
                  <div className="px-3 pb-3 flex gap-2 overflow-x-auto">
                    {stageState.sprites.map(sprite => (
                      <button
                        key={sprite.id}
                        onClick={() => setSelectedSpriteId(sprite.id)}
                        className={clsx(
                          'flex items-center gap-1.5 px-2 py-1 rounded-lg border-2 text-sm transition-all whitespace-nowrap',
                          selectedSpriteId === sprite.id ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-slate-200'
                        )}
                      >
                        <span>{sprite.emoji}</span>
                        <span className="text-xs">{sprite.name}</span>
                        {stageState.sprites.length > 1 && (
                          <button onClick={(e) => { e.stopPropagation(); handleDeleteSprite(sprite.id); }} className="p-0.5 hover:bg-red-100 rounded text-slate-400 hover:text-red-500">
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 하드웨어 탭 */}
            {rightTab === 'hardware' && (
              <Card variant="outlined" className="flex-1 overflow-hidden flex flex-col">
                <CardContent className="p-0 flex-1 flex flex-col">
                  <div className="px-3 py-2 border-b bg-teal-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Usb className="w-4 h-4 text-teal-600" />
                      <span className="text-sm font-medium text-teal-700">아두이노</span>
                      <span className={clsx('w-2 h-2 rounded-full', isHwConnected ? 'bg-green-500' : 'bg-slate-300')} />
                    </div>
                    <Button size="sm" variant={isHwConnected ? 'outline' : 'primary'} onClick={handleHwConnect} disabled={!hwSupported}
                      className={clsx('text-xs', isHwConnected ? 'border-red-300 text-red-500' : 'bg-teal-600')}
                    >
                      {isHwConnected ? '연결 해제' : '연결하기'}
                    </Button>
                  </div>

                  <div className="flex-1 p-4 overflow-y-auto">
                    {!hwSupported ? (
                      <div className="text-center py-8">
                        <WifiOff className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                        <p className="text-sm text-slate-500 mb-2">Web Serial API를 지원하지 않는 브라우저입니다.</p>
                        <p className="text-xs text-slate-400">Chrome 또는 Edge 브라우저를 사용해주세요.</p>
                      </div>
                    ) : !isHwConnected ? (
                      <div className="space-y-4">
                        <div className="text-center py-6">
                          <Usb className="w-10 h-10 text-teal-300 mx-auto mb-3" />
                          <p className="text-sm text-slate-600 mb-1">아두이노를 USB로 연결하세요</p>
                          <p className="text-xs text-slate-400">연결 후 &quot;연결하기&quot; 버튼을 클릭하세요</p>
                        </div>

                        <div className="bg-teal-50 p-3 rounded-lg border border-teal-200">
                          <h5 className="font-medium text-teal-800 mb-2 text-sm">준비 사항</h5>
                          <ol className="text-xs text-teal-700 space-y-1 list-decimal list-inside">
                            <li>아두이노에 스토릿 펌웨어 업로드</li>
                            <li>USB 케이블로 컴퓨터에 연결</li>
                            <li>위 &quot;연결하기&quot; 버튼 클릭</li>
                            <li>시리얼 포트 선택</li>
                          </ol>
                        </div>

                        <a
                          href="/arduino/storit_firmware.ino"
                          download
                          className="flex items-center gap-2 px-3 py-2 bg-teal-600 text-white rounded-lg text-sm hover:bg-teal-700 justify-center"
                        >
                          <Download className="w-4 h-4" />
                          펌웨어 다운로드 (.ino)
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="bg-green-50 p-3 rounded-lg border border-green-200 flex items-center gap-2">
                          <Wifi className="w-5 h-5 text-green-500" />
                          <div>
                            <p className="text-sm font-medium text-green-700">연결됨</p>
                            <p className="text-xs text-green-600">블록의 하드웨어 카테고리를 사용하세요</p>
                          </div>
                        </div>

                        <div className="bg-white p-3 rounded-lg border">
                          <h5 className="font-medium text-slate-700 mb-2 text-sm">사용 가능한 블록</h5>
                          <div className="grid grid-cols-2 gap-1.5 text-xs">
                            <div className="p-1.5 bg-teal-50 rounded text-teal-700">디지털 쓰기/읽기</div>
                            <div className="p-1.5 bg-teal-50 rounded text-teal-700">아날로그 쓰기/읽기</div>
                            <div className="p-1.5 bg-teal-50 rounded text-teal-700">LED 깜빡이기</div>
                            <div className="p-1.5 bg-teal-50 rounded text-teal-700">서보모터 제어</div>
                            <div className="p-1.5 bg-teal-50 rounded text-teal-700">부저 소리</div>
                            <div className="p-1.5 bg-teal-50 rounded text-teal-700">핀 모드 설정</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 미션 탭 */}
            {rightTab === 'mission' && selectedScenario && (
              <Card variant="outlined" className="flex-1 overflow-hidden flex flex-col">
                <CardContent className="p-0 flex-1 flex flex-col">
                  <div className="px-3 py-2 border-b bg-purple-50">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{selectedScenario.emoji}</span>
                      <div>
                        <h4 className="font-bold text-purple-800 text-sm">{selectedScenario.title}</h4>
                        <Badge variant={selectedScenario.difficulty === 1 ? 'success' : selectedScenario.difficulty === 2 ? 'warning' : 'danger'}>
                          {selectedScenario.difficulty === 1 ? '쉬움' : selectedScenario.difficulty === 2 ? '보통' : '어려움'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    <div className="bg-white p-3 rounded-lg border border-blue-200">
                      <h5 className="font-bold text-blue-800 mb-1 text-sm flex items-center gap-1">
                        <Target className="w-4 h-4" />
                        {selectedScenario.mission.title}
                      </h5>
                      <p className="text-xs text-blue-600">{selectedScenario.mission.description}</p>
                    </div>

                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                      <h5 className="font-medium text-yellow-800 mb-1 text-xs flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" />
                        힌트
                      </h5>
                      <p className="text-xs text-yellow-700">{selectedScenario.mission.hint}</p>
                    </div>

                    <div>
                      <h5 className="font-medium text-slate-700 mb-2 text-xs">변수</h5>
                      <div className="space-y-1">
                        {selectedScenario.variables.map(v => (
                          <div key={v.name} className="flex justify-between text-xs bg-slate-50 p-1.5 rounded">
                            <span className="text-slate-700">{v.displayName}</span>
                            <span className="text-slate-400">{v.defaultValue}{v.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h5 className="font-medium text-green-700 mb-2 text-xs flex items-center gap-1">
                        <HelpCircle className="w-3 h-3" />
                        토론 질문
                      </h5>
                      <ul className="space-y-1">
                        {selectedScenario.discussionQuestions.map((q, i) => (
                          <li key={i} className="text-xs text-green-600 bg-green-50 p-2 rounded">{q}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 하단: 콘솔/시리얼 */}
            <Card variant="outlined" className="h-[180px]">
              <CardContent className="p-0 h-full flex flex-col">
                <div className="px-3 py-1.5 border-b bg-slate-800 flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setBottomTab('console')}
                      className={clsx('text-xs px-2 py-0.5 rounded', bottomTab === 'console' ? 'bg-slate-600 text-white' : 'text-slate-400')}
                    >
                      콘솔
                    </button>
                    <button
                      onClick={() => setBottomTab('serial')}
                      className={clsx('text-xs px-2 py-0.5 rounded flex items-center gap-1',
                        bottomTab === 'serial' ? 'bg-teal-600 text-white' : 'text-slate-400'
                      )}
                    >
                      <Cpu className="w-3 h-3" />
                      시리얼
                      {isHwConnected && <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />}
                    </button>
                  </div>
                  <button
                    onClick={() => bottomTab === 'console' ? setLogs([]) : setSerialLogs([])}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    지우기
                  </button>
                </div>

                <div className="flex-1 bg-slate-900 p-2 overflow-y-auto font-mono text-xs">
                  {bottomTab === 'console' ? (
                    logs.map((log, i) => (
                      <div key={i} className={clsx('mb-0.5',
                        log.type === 'info' && 'text-slate-400',
                        log.type === 'event' && 'text-yellow-300',
                        log.type === 'action' && 'text-green-400',
                        log.type === 'say' && 'text-cyan-300',
                        log.type === 'error' && 'text-red-400'
                      )}>
                        {log.sprite && <span className="text-purple-400">[{log.sprite}] </span>}
                        {log.message}
                      </div>
                    ))
                  ) : (
                    serialLogs.map((log, i) => (
                      <div key={i} className={clsx('mb-0.5',
                        log.type === 'info' && 'text-slate-400',
                        log.type === 'send' && 'text-blue-300',
                        log.type === 'receive' && 'text-green-300',
                        log.type === 'error' && 'text-red-400',
                        log.type === 'connection' && 'text-yellow-300'
                      )}>
                        {log.type === 'send' && '→ '}
                        {log.type === 'receive' && '← '}
                        {log.message}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* 시나리오 모달 */}
      {showScenarioModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card variant="elevated" className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b bg-gradient-to-r from-purple-500 to-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                <h2 className="font-bold text-lg">코딩 미션 선택</h2>
              </div>
              <button onClick={() => setShowScenarioModal(false)} className="p-1 hover:bg-white/20 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-60px)]">
              {['three-pigs', 'heungbu'].map(storyId => {
                const scenarios = getScenariosByStory(storyId);
                const storyLabel = storyId === 'three-pigs' ? { emoji: '🐷', name: '아기돼지 삼형제', color: 'blue' } : { emoji: '🐦', name: '흥부놀부', color: 'green' };
                return (
                  <div key={storyId} className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-2xl">{storyLabel.emoji}</span>
                      <h3 className="font-bold text-lg text-slate-800">{storyLabel.name}</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {scenarios.map(scenario => (
                        <button key={scenario.id} onClick={() => handleSelectScenario(scenario)}
                          className={`text-left p-4 rounded-xl border-2 border-slate-200 hover:border-${storyLabel.color}-400 hover:bg-${storyLabel.color}-50 transition-all group`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl">{scenario.emoji}</span>
                            <Badge variant={scenario.difficulty === 1 ? 'success' : scenario.difficulty === 2 ? 'warning' : 'danger'}>
                              {scenario.difficulty === 1 ? '쉬움' : scenario.difficulty === 2 ? '보통' : '어려움'}
                            </Badge>
                          </div>
                          <h4 className="font-bold text-slate-800 mb-1">{scenario.title}</h4>
                          <p className="text-sm text-slate-500 line-clamp-2">{scenario.description}</p>
                          <div className="mt-3 flex items-center text-xs text-blue-500">
                            <span>미션 시작</span>
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* 스프라이트 추가 모달 */}
      {showSpriteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card variant="elevated" className="w-full max-w-md max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b bg-gradient-to-r from-blue-500 to-cyan-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                <h2 className="font-bold">스프라이트 추가</h2>
              </div>
              <button onClick={() => setShowSpriteModal(false)} className="p-1 hover:bg-white/20 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-60px)]">
              {['동물', '사람', '물건', '음식'].map(category => (
                <div key={category} className="mb-4">
                  <h3 className="text-sm font-medium text-slate-600 mb-2">{category}</h3>
                  <div className="grid grid-cols-5 gap-2">
                    {AVAILABLE_SPRITES.filter(s => s.category === category).map(sprite => (
                      <button key={sprite.emoji} onClick={() => handleAddSprite(sprite.emoji, sprite.name)}
                        className="p-2 text-2xl rounded-lg border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition-all" title={sprite.name}
                      >{sprite.emoji}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
