/**
 * Web Serial API를 이용한 아두이노 시리얼 통신 매니저
 * Firmata 프로토콜 기반으로 브라우저에서 아두이노를 직접 제어
 */

export type PinMode = 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP' | 'PWM' | 'SERVO';
export type PinValue = number; // 0~255 (analog) 또는 0/1 (digital)

export interface SerialLog {
  type: 'info' | 'send' | 'receive' | 'error' | 'connection';
  message: string;
  timestamp: number;
}

// 간단한 프로토콜 정의 (커스텀 시리얼 프로토콜)
// 아두이노에 간단한 스케치를 업로드하면 아래 명령어로 통신
// 형식: COMMAND:PIN:VALUE\n
export type SerialCommand =
  | { type: 'pinMode'; pin: number; mode: PinMode }
  | { type: 'digitalWrite'; pin: number; value: 0 | 1 }
  | { type: 'analogWrite'; pin: number; value: number }
  | { type: 'digitalRead'; pin: number }
  | { type: 'analogRead'; pin: number }
  | { type: 'servo'; pin: number; angle: number }
  | { type: 'tone'; pin: number; frequency: number; duration?: number }
  | { type: 'noTone'; pin: number };

export class SerialManager {
  private port: SerialPort | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private isConnected = false;
  private readBuffer = '';
  private onLog: (log: SerialLog) => void;
  private onData: (data: string) => void;
  private onConnectionChange: (connected: boolean) => void;
  private pinValues: Map<number, number> = new Map();
  private readingLoop = false;

  constructor(
    onLog: (log: SerialLog) => void,
    onData: (data: string) => void,
    onConnectionChange: (connected: boolean) => void
  ) {
    this.onLog = onLog;
    this.onData = onData;
    this.onConnectionChange = onConnectionChange;
  }

  /** Web Serial API 지원 여부 확인 */
  static isSupported(): boolean {
    return 'serial' in navigator;
  }

  /** 시리얼 포트 연결 */
  async connect(baudRate: number = 9600): Promise<boolean> {
    if (!SerialManager.isSupported()) {
      this.onLog({
        type: 'error',
        message: '이 브라우저는 Web Serial API를 지원하지 않습니다. Chrome 또는 Edge를 사용해주세요.',
        timestamp: Date.now(),
      });
      return false;
    }

    try {
      // 사용자에게 포트 선택 대화상자 표시
      this.port = await navigator.serial.requestPort();

      await this.port.open({ baudRate });

      this.writer = this.port.writable?.getWriter() ?? null;
      this.isConnected = true;
      this.onConnectionChange(true);

      this.onLog({
        type: 'connection',
        message: `아두이노가 연결되었습니다 (${baudRate} baud)`,
        timestamp: Date.now(),
      });

      // 읽기 루프 시작
      this.startReading();

      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : '알 수 없는 오류';
      this.onLog({
        type: 'error',
        message: `연결 실패: ${msg}`,
        timestamp: Date.now(),
      });
      return false;
    }
  }

  /** 연결 해제 */
  async disconnect(): Promise<void> {
    this.readingLoop = false;

    try {
      if (this.reader) {
        await this.reader.cancel();
        this.reader.releaseLock();
        this.reader = null;
      }

      if (this.writer) {
        this.writer.releaseLock();
        this.writer = null;
      }

      if (this.port) {
        await this.port.close();
        this.port = null;
      }
    } catch {
      // 이미 닫혔을 수 있음
    }

    this.isConnected = false;
    this.onConnectionChange(false);
    this.pinValues.clear();

    this.onLog({
      type: 'connection',
      message: '아두이노 연결이 해제되었습니다',
      timestamp: Date.now(),
    });
  }

  /** 연결 상태 확인 */
  getIsConnected(): boolean {
    return this.isConnected;
  }

  /** 핀 값 가져오기 */
  getPinValue(pin: number): number | undefined {
    return this.pinValues.get(pin);
  }

  /** 시리얼 데이터 읽기 루프 */
  private async startReading(): Promise<void> {
    if (!this.port?.readable) return;

    this.readingLoop = true;

    while (this.readingLoop && this.port?.readable) {
      try {
        this.reader = this.port.readable.getReader();

        while (this.readingLoop) {
          const { value, done } = await this.reader.read();
          if (done) break;

          const text = new TextDecoder().decode(value);
          this.readBuffer += text;

          // 줄바꿈 기준으로 메시지 파싱
          let newlineIdx: number;
          while ((newlineIdx = this.readBuffer.indexOf('\n')) >= 0) {
            const line = this.readBuffer.substring(0, newlineIdx).trim();
            this.readBuffer = this.readBuffer.substring(newlineIdx + 1);

            if (line) {
              this.handleReceivedData(line);
            }
          }
        }
      } catch (error) {
        if (this.readingLoop) {
          const msg = error instanceof Error ? error.message : '읽기 오류';
          this.onLog({ type: 'error', message: `수신 오류: ${msg}`, timestamp: Date.now() });
        }
      } finally {
        if (this.reader) {
          this.reader.releaseLock();
          this.reader = null;
        }
      }
    }
  }

  /** 수신 데이터 처리 */
  private handleReceivedData(data: string): void {
    this.onLog({
      type: 'receive',
      message: data,
      timestamp: Date.now(),
    });

    // 핀 값 응답 파싱: "READ:PIN:VALUE"
    if (data.startsWith('READ:')) {
      const parts = data.split(':');
      if (parts.length >= 3) {
        const pin = parseInt(parts[1]);
        const value = parseInt(parts[2]);
        if (!isNaN(pin) && !isNaN(value)) {
          this.pinValues.set(pin, value);
        }
      }
    }

    this.onData(data);
  }

  /** 시리얼 데이터 전송 */
  async send(data: string): Promise<void> {
    if (!this.writer || !this.isConnected) {
      this.onLog({ type: 'error', message: '아두이노가 연결되지 않았습니다', timestamp: Date.now() });
      return;
    }

    try {
      const encoded = new TextEncoder().encode(data + '\n');
      await this.writer.write(encoded);

      this.onLog({
        type: 'send',
        message: data,
        timestamp: Date.now(),
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '전송 오류';
      this.onLog({ type: 'error', message: `전송 실패: ${msg}`, timestamp: Date.now() });
    }
  }

  /** 명령어 실행 */
  async executeCommand(cmd: SerialCommand): Promise<void> {
    switch (cmd.type) {
      case 'pinMode':
        await this.send(`PM:${cmd.pin}:${cmd.mode}`);
        break;
      case 'digitalWrite':
        await this.send(`DW:${cmd.pin}:${cmd.value}`);
        break;
      case 'analogWrite':
        await this.send(`AW:${cmd.pin}:${Math.max(0, Math.min(255, cmd.value))}`);
        break;
      case 'digitalRead':
        await this.send(`DR:${cmd.pin}`);
        break;
      case 'analogRead':
        await this.send(`AR:${cmd.pin}`);
        break;
      case 'servo':
        await this.send(`SV:${cmd.pin}:${Math.max(0, Math.min(180, cmd.angle))}`);
        break;
      case 'tone':
        if (cmd.duration) {
          await this.send(`TN:${cmd.pin}:${cmd.frequency}:${cmd.duration}`);
        } else {
          await this.send(`TN:${cmd.pin}:${cmd.frequency}`);
        }
        break;
      case 'noTone':
        await this.send(`NT:${cmd.pin}`);
        break;
    }
  }

  // ============ 편의 메서드 ============

  async pinMode(pin: number, mode: PinMode): Promise<void> {
    await this.executeCommand({ type: 'pinMode', pin, mode });
  }

  async digitalWrite(pin: number, value: 0 | 1): Promise<void> {
    await this.executeCommand({ type: 'digitalWrite', pin, value });
  }

  async analogWrite(pin: number, value: number): Promise<void> {
    await this.executeCommand({ type: 'analogWrite', pin, value });
  }

  async digitalRead(pin: number): Promise<number | undefined> {
    await this.executeCommand({ type: 'digitalRead', pin });
    // 잠시 대기 후 값 반환
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.pinValues.get(pin);
  }

  async analogRead(pin: number): Promise<number | undefined> {
    await this.executeCommand({ type: 'analogRead', pin });
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.pinValues.get(pin);
  }

  async setServo(pin: number, angle: number): Promise<void> {
    await this.executeCommand({ type: 'servo', pin, angle });
  }

  async playTone(pin: number, frequency: number, duration?: number): Promise<void> {
    await this.executeCommand({ type: 'tone', pin, frequency, duration });
  }

  async stopTone(pin: number): Promise<void> {
    await this.executeCommand({ type: 'noTone', pin });
  }
}
