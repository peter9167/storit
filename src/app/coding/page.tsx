'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  Code2,
  Cpu,
  Usb,
  Wifi,
  WifiOff,
  Download,
  ChevronLeft,
  ChevronRight,
  Send,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ExternalLink,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Button } from '@/components/ui';
import { SerialManager, SerialLog } from '@/lib/hardware/serialManager';
import { clsx } from 'clsx';

type HwTab = 'monitor' | 'control' | 'info';

export default function CodingStudioPage() {
  // 하드웨어 상태
  const [isHwConnected, setIsHwConnected] = useState(false);
  const [serialLogs, setSerialLogs] = useState<SerialLog[]>([]);
  const [hwSupported, setHwSupported] = useState(false);
  const [hwPanelOpen, setHwPanelOpen] = useState(false);
  const [hwTab, setHwTab] = useState<HwTab>('monitor');

  // 시리얼 모니터 입력
  const [serialInput, setSerialInput] = useState('');

  // 빠른 제어
  const [digitalPins, setDigitalPins] = useState<Record<number, boolean>>({});
  const [pwmValues, setPwmValues] = useState<Record<number, number>>({});
  const [servoAngle, setServoAngle] = useState(90);
  const [servoPin, setServoPin] = useState(9);

  const serialRef = useRef<SerialManager | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  // SerialManager 초기화
  useEffect(() => {
    setHwSupported(SerialManager.isSupported());

    serialRef.current = new SerialManager(
      (log) => setSerialLogs(prev => [...prev.slice(-200), log]),
      () => {},
      (connected) => setIsHwConnected(connected)
    );

    return () => {
      serialRef.current?.disconnect();
    };
  }, []);

  // 로그 자동 스크롤
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [serialLogs]);

  // 하드웨어 연결/해제
  const handleHwConnect = useCallback(async () => {
    if (!serialRef.current) return;
    if (isHwConnected) {
      await serialRef.current.disconnect();
    } else {
      await serialRef.current.connect(9600);
    }
  }, [isHwConnected]);

  // 시리얼 메시지 전송
  const handleSerialSend = useCallback(async () => {
    if (!serialRef.current || !serialInput.trim()) return;
    await serialRef.current.send(serialInput.trim());
    setSerialInput('');
  }, [serialInput]);

  // 디지털 핀 토글
  const handleDigitalToggle = useCallback(async (pin: number) => {
    if (!serialRef.current?.getIsConnected()) return;
    const newVal = !digitalPins[pin];
    setDigitalPins(prev => ({ ...prev, [pin]: newVal }));
    await serialRef.current.pinMode(pin, 'OUTPUT');
    await serialRef.current.digitalWrite(pin, newVal ? 1 : 0);
  }, [digitalPins]);

  // PWM 값 변경
  const handlePwmChange = useCallback(async (pin: number, value: number) => {
    if (!serialRef.current?.getIsConnected()) return;
    setPwmValues(prev => ({ ...prev, [pin]: value }));
    await serialRef.current.analogWrite(pin, value);
  }, []);

  // 서보 제어
  const handleServoChange = useCallback(async (angle: number) => {
    if (!serialRef.current?.getIsConnected()) return;
    setServoAngle(angle);
    await serialRef.current.setServo(servoPin, angle);
  }, [servoPin]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col">
        {/* 상단 툴바 */}
        <div className="flex items-center justify-between px-4 py-2 bg-white border-b shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-bold text-slate-800">코딩 스튜디오</h1>
          </div>

          <div className="flex items-center gap-2">
            {/* 하드웨어 연결 버튼 */}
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

            {/* 하드웨어 패널 토글 */}
            <Button
              variant={hwPanelOpen ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setHwPanelOpen(!hwPanelOpen)}
              className={clsx(hwPanelOpen && 'bg-teal-600 hover:bg-teal-700')}
            >
              <Cpu className="w-4 h-4 mr-1" />
              하드웨어
              {isHwConnected && <span className="ml-1 w-2 h-2 bg-green-400 rounded-full" />}
            </Button>

            <div className="w-px h-6 bg-slate-300" />

            {/* Blockly 버전 링크 */}
            <a
              href="/coding/blockly"
              className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-slate-100"
            >
              <ExternalLink className="w-3 h-3" />
              Blockly 버전
            </a>
          </div>
        </div>

        {/* 메인 영역 */}
        <div className="flex-1 flex min-h-0">
          {/* TurboWarp 에디터 iframe */}
          <div className="flex-1 relative">
            <iframe
              src="/turbowarp/editor.html"
              className="w-full h-full border-0"
              allow="clipboard-read; clipboard-write"
              title="TurboWarp 코딩 에디터"
            />
          </div>

          {/* 하드웨어 사이드 패널 */}
          {hwPanelOpen && (
            <div className="w-[340px] flex-shrink-0 border-l bg-white flex flex-col">
              {/* 패널 헤더 */}
              <div className="px-3 py-2 border-b bg-teal-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Usb className="w-4 h-4 text-teal-600" />
                  <span className="text-sm font-bold text-teal-800">하드웨어 제어</span>
                  <span className={clsx('w-2 h-2 rounded-full', isHwConnected ? 'bg-green-500' : 'bg-slate-300')} />
                </div>
                <button onClick={() => setHwPanelOpen(false)} className="p-1 hover:bg-teal-100 rounded">
                  <ChevronRight className="w-4 h-4 text-teal-600" />
                </button>
              </div>

              {/* 연결 버튼 */}
              {hwSupported && (
                <div className="px-3 py-2 border-b">
                  <Button
                    size="sm"
                    variant={isHwConnected ? 'outline' : 'primary'}
                    onClick={handleHwConnect}
                    className={clsx('w-full text-xs', isHwConnected ? 'border-red-300 text-red-500' : 'bg-teal-600')}
                  >
                    {isHwConnected ? '연결 해제' : '아두이노 연결하기'}
                  </Button>
                </div>
              )}

              {/* 탭 */}
              <div className="flex border-b">
                {(['monitor', 'control', 'info'] as HwTab[]).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setHwTab(tab)}
                    className={clsx(
                      'flex-1 px-2 py-2 text-xs font-medium transition-colors',
                      hwTab === tab
                        ? 'text-teal-700 border-b-2 border-teal-500 bg-teal-50'
                        : 'text-slate-500 hover:text-slate-700'
                    )}
                  >
                    {tab === 'monitor' ? '시리얼 모니터' : tab === 'control' ? '핀 제어' : '안내'}
                  </button>
                ))}
              </div>

              {/* 탭 콘텐츠 */}
              <div className="flex-1 overflow-hidden flex flex-col">
                {/* 시리얼 모니터 */}
                {hwTab === 'monitor' && (
                  <div className="flex-1 flex flex-col">
                    <div className="flex-1 bg-slate-900 p-2 overflow-y-auto font-mono text-xs">
                      {serialLogs.length === 0 ? (
                        <div className="text-slate-500 text-center py-8">
                          {isHwConnected ? '데이터 대기 중...' : '아두이노를 연결해주세요'}
                        </div>
                      ) : (
                        serialLogs.map((log, i) => (
                          <div key={i} className={clsx('mb-0.5 leading-relaxed',
                            log.type === 'info' && 'text-slate-400',
                            log.type === 'send' && 'text-blue-300',
                            log.type === 'receive' && 'text-green-300',
                            log.type === 'error' && 'text-red-400',
                            log.type === 'connection' && 'text-yellow-300'
                          )}>
                            <span className="text-slate-600 mr-1">
                              {new Date(log.timestamp).toLocaleTimeString('ko-KR', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                            {log.type === 'send' && <span className="text-blue-500">TX </span>}
                            {log.type === 'receive' && <span className="text-green-500">RX </span>}
                            {log.message}
                          </div>
                        ))
                      )}
                      <div ref={logEndRef} />
                    </div>

                    {/* 입력 & 전송 */}
                    <div className="p-2 border-t bg-slate-800 flex gap-1">
                      <input
                        value={serialInput}
                        onChange={e => setSerialInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSerialSend()}
                        placeholder={isHwConnected ? '명령어 입력...' : '연결 필요'}
                        disabled={!isHwConnected}
                        className="flex-1 bg-slate-700 text-white text-xs px-2 py-1.5 rounded border border-slate-600 focus:outline-none focus:border-teal-400 placeholder-slate-500 disabled:opacity-50"
                      />
                      <button
                        onClick={handleSerialSend}
                        disabled={!isHwConnected || !serialInput.trim()}
                        className="px-2 py-1.5 bg-teal-600 text-white rounded text-xs hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setSerialLogs([])}
                        className="px-2 py-1.5 bg-slate-700 text-slate-400 rounded text-xs hover:bg-slate-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 핀 제어 */}
                {hwTab === 'control' && (
                  <div className="flex-1 overflow-y-auto p-3 space-y-4">
                    {!isHwConnected ? (
                      <div className="text-center py-8">
                        <Usb className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">아두이노를 먼저 연결하세요</p>
                      </div>
                    ) : (
                      <>
                        {/* 디지털 핀 토글 */}
                        <div>
                          <h4 className="text-xs font-bold text-slate-700 mb-2">디지털 출력 (ON/OFF)</h4>
                          <div className="grid grid-cols-3 gap-2">
                            {[2, 3, 4, 5, 6, 7, 8, 12, 13].map(pin => (
                              <button
                                key={pin}
                                onClick={() => handleDigitalToggle(pin)}
                                className={clsx(
                                  'flex items-center justify-between px-2 py-1.5 rounded-lg border text-xs transition-all',
                                  digitalPins[pin]
                                    ? 'bg-teal-50 border-teal-400 text-teal-700'
                                    : 'bg-white border-slate-200 text-slate-600'
                                )}
                              >
                                <span>D{pin}</span>
                                {digitalPins[pin]
                                  ? <ToggleRight className="w-4 h-4 text-teal-500" />
                                  : <ToggleLeft className="w-4 h-4 text-slate-400" />
                                }
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* PWM 슬라이더 */}
                        <div>
                          <h4 className="text-xs font-bold text-slate-700 mb-2">PWM 출력 (0~255)</h4>
                          <div className="space-y-2">
                            {[3, 5, 6, 9, 10, 11].map(pin => (
                              <div key={pin} className="flex items-center gap-2">
                                <span className="text-xs text-slate-600 w-8">D{pin}</span>
                                <input
                                  type="range"
                                  min={0}
                                  max={255}
                                  value={pwmValues[pin] || 0}
                                  onChange={e => handlePwmChange(pin, parseInt(e.target.value))}
                                  className="flex-1 h-1.5 accent-teal-500"
                                />
                                <span className="text-xs text-slate-500 w-8 text-right">{pwmValues[pin] || 0}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 서보 모터 */}
                        <div>
                          <h4 className="text-xs font-bold text-slate-700 mb-2">서보모터</h4>
                          <div className="bg-slate-50 p-3 rounded-lg border">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs text-slate-600">핀:</span>
                              <select
                                value={servoPin}
                                onChange={e => setServoPin(parseInt(e.target.value))}
                                className="text-xs border rounded px-1.5 py-1"
                              >
                                {[3, 5, 6, 9, 10, 11].map(p => (
                                  <option key={p} value={p}>D{p}</option>
                                ))}
                              </select>
                              <span className="text-xs text-teal-600 font-bold ml-auto">{servoAngle}°</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={180}
                              value={servoAngle}
                              onChange={e => handleServoChange(parseInt(e.target.value))}
                              className="w-full h-2 accent-teal-500"
                            />
                            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                              <span>0°</span>
                              <span>90°</span>
                              <span>180°</span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* 안내 */}
                {hwTab === 'info' && (
                  <div className="flex-1 overflow-y-auto p-3 space-y-4">
                    <div className="bg-teal-50 p-3 rounded-lg border border-teal-200">
                      <h4 className="font-bold text-teal-800 mb-2 text-sm">사용 방법</h4>
                      <ol className="text-xs text-teal-700 space-y-1.5 list-decimal list-inside">
                        <li>아래 버튼으로 펌웨어(.ino) 다운로드</li>
                        <li>Arduino IDE에서 펌웨어를 보드에 업로드</li>
                        <li>USB로 아두이노를 컴퓨터에 연결</li>
                        <li>상단 &quot;아두이노 연결&quot; 버튼 클릭</li>
                        <li>시리얼 포트 선택</li>
                        <li>&quot;핀 제어&quot; 탭에서 직접 하드웨어 제어</li>
                      </ol>
                    </div>

                    <a
                      href="/arduino/storit_firmware.ino"
                      download
                      className="flex items-center gap-2 px-3 py-2.5 bg-teal-600 text-white rounded-lg text-sm hover:bg-teal-700 justify-center font-medium"
                    >
                      <Download className="w-4 h-4" />
                      펌웨어 다운로드 (.ino)
                    </a>

                    <div className="bg-slate-50 p-3 rounded-lg border">
                      <h4 className="font-bold text-slate-700 mb-2 text-sm">시리얼 프로토콜</h4>
                      <div className="space-y-1 text-xs font-mono">
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">PM:핀:모드</span>
                          <span className="text-slate-500">핀 모드 설정</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">DW:핀:값</span>
                          <span className="text-slate-500">디지털 쓰기 (0/1)</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">AW:핀:값</span>
                          <span className="text-slate-500">아날로그 쓰기 (0~255)</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">DR:핀</span>
                          <span className="text-slate-500">디지털 읽기</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">AR:핀</span>
                          <span className="text-slate-500">아날로그 읽기</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">SV:핀:각도</span>
                          <span className="text-slate-500">서보 제어 (0~180)</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">TN:핀:주파수</span>
                          <span className="text-slate-500">부저 소리</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-blue-600 w-28">NT:핀</span>
                          <span className="text-slate-500">부저 멈춤</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                      <h4 className="font-medium text-amber-800 mb-1 text-xs">브라우저 요구사항</h4>
                      <p className="text-xs text-amber-700">
                        Web Serial API는 Chrome 또는 Edge 브라우저에서만 지원됩니다.
                        Firefox, Safari에서는 하드웨어 연결이 불가합니다.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 패널 닫혀있을 때 열기 버튼 */}
          {!hwPanelOpen && (
            <button
              onClick={() => setHwPanelOpen(true)}
              className="w-8 flex-shrink-0 bg-teal-50 border-l flex items-center justify-center hover:bg-teal-100 transition-colors group"
              title="하드웨어 패널 열기"
            >
              <div className="flex flex-col items-center gap-1">
                <ChevronLeft className="w-4 h-4 text-teal-500 group-hover:text-teal-700" />
                <Cpu className="w-4 h-4 text-teal-400 group-hover:text-teal-600" />
                {isHwConnected && <span className="w-2 h-2 bg-green-500 rounded-full" />}
              </div>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
