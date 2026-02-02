// 스프라이트 시뮬레이터 엔진
export interface Sprite {
  id: string;
  name: string;
  emoji: string;
  x: number;
  y: number;
  direction: number; // 0-360도
  visible: boolean;
  saying: string | null;
  sayingTimeout?: NodeJS.Timeout;
  scale: number;
  costume: number;
  costumes: string[];
}

export interface StageState {
  width: number;
  height: number;
  background: string;
  sprites: Sprite[];
}

export interface ExecutionContext {
  variables: Record<string, number | string>;
  running: boolean;
  paused: boolean;
  speed: number; // 1 = normal, 2 = fast, 0.5 = slow
}

export type LogEntry = {
  type: 'info' | 'say' | 'action' | 'event' | 'error';
  message: string;
  sprite?: string;
  timestamp: number;
};

export class SpriteEngine {
  private stage: StageState;
  private context: ExecutionContext;
  private onUpdate: (stage: StageState) => void;
  private onLog: (entry: LogEntry) => void;
  private isExecuting: boolean = false;

  constructor(
    onUpdate: (stage: StageState) => void,
    onLog: (entry: LogEntry) => void
  ) {
    this.onUpdate = onUpdate;
    this.onLog = onLog;
    this.stage = {
      width: 480,
      height: 360,
      background: 'sky',
      sprites: [],
    };
    this.context = {
      variables: {},
      running: false,
      paused: false,
      speed: 1,
    };
  }

  // 스프라이트 추가
  addSprite(sprite: Partial<Sprite> & { id: string; name: string; emoji: string }): void {
    const newSprite: Sprite = {
      x: 0,
      y: 0,
      direction: 90, // 오른쪽 바라봄
      visible: true,
      saying: null,
      scale: 1,
      costume: 0,
      costumes: [sprite.emoji],
      ...sprite,
    };
    this.stage.sprites.push(newSprite);
    this.onUpdate({ ...this.stage });
  }

  // 스프라이트 가져오기
  getSprite(id: string): Sprite | undefined {
    return this.stage.sprites.find(s => s.id === id);
  }

  // 스테이지 초기화
  reset(): void {
    this.stage.sprites.forEach(sprite => {
      sprite.x = 0;
      sprite.y = 0;
      sprite.direction = 90;
      sprite.visible = true;
      sprite.saying = null;
      sprite.scale = 1;
    });
    this.context.variables = {};
    this.context.running = false;
    this.isExecuting = false;
    this.onUpdate({ ...this.stage });
    this.log('info', '스테이지가 초기화되었습니다.');
  }

  // 로그 출력
  private log(type: LogEntry['type'], message: string, sprite?: string): void {
    this.onLog({ type, message, sprite, timestamp: Date.now() });
  }

  // 딜레이
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms / this.context.speed));
  }

  // 블록 실행
  async executeBlocks(blocks: BlockNode[], spriteId: string = 'main'): Promise<void> {
    if (this.isExecuting) {
      this.log('error', '이미 실행 중입니다.');
      return;
    }

    this.isExecuting = true;
    this.context.running = true;
    this.log('event', '🚩 프로그램 시작!');

    try {
      for (const block of blocks) {
        if (!this.context.running) break;
        await this.executeBlock(block, spriteId);
      }
    } catch (error) {
      this.log('error', `오류 발생: ${error}`);
    }

    this.isExecuting = false;
    this.context.running = false;
    this.log('event', '프로그램 종료.');
  }

  // 단일 블록 실행
  private async executeBlock(block: BlockNode, spriteId: string): Promise<void> {
    const sprite = this.getSprite(spriteId);
    if (!sprite) return;

    switch (block.type) {
      // ===== 이벤트 =====
      case 'event_start':
        // 시작 블록은 진입점
        if (block.children) {
          for (const child of block.children) {
            if (!this.context.running) break;
            await this.executeBlock(child, spriteId);
          }
        }
        break;

      // ===== 동작 =====
      case 'motion_move':
        const steps = Number(this.evaluateValue(block.inputs?.STEPS)) || 10;
        const radians = (sprite.direction - 90) * (Math.PI / 180);
        sprite.x += Math.cos(radians) * steps;
        sprite.y += Math.sin(radians) * steps;
        // 경계 체크
        sprite.x = Math.max(-this.stage.width/2, Math.min(this.stage.width/2, sprite.x));
        sprite.y = Math.max(-this.stage.height/2, Math.min(this.stage.height/2, sprite.y));
        this.log('action', `${steps}만큼 이동`, sprite.name);
        this.onUpdate({ ...this.stage });
        await this.delay(100);
        break;

      case 'motion_turn_right':
        const rightDegrees = Number(this.evaluateValue(block.inputs?.DEGREES)) || 15;
        sprite.direction = (sprite.direction + rightDegrees) % 360;
        this.log('action', `오른쪽으로 ${rightDegrees}도 회전`, sprite.name);
        this.onUpdate({ ...this.stage });
        await this.delay(50);
        break;

      case 'motion_turn_left':
        const leftDegrees = Number(this.evaluateValue(block.inputs?.DEGREES)) || 15;
        sprite.direction = (sprite.direction - leftDegrees + 360) % 360;
        this.log('action', `왼쪽으로 ${leftDegrees}도 회전`, sprite.name);
        this.onUpdate({ ...this.stage });
        await this.delay(50);
        break;

      case 'motion_goto_xy':
        sprite.x = Number(this.evaluateValue(block.inputs?.X)) || 0;
        sprite.y = Number(this.evaluateValue(block.inputs?.Y)) || 0;
        this.log('action', `(${sprite.x}, ${sprite.y})로 이동`, sprite.name);
        this.onUpdate({ ...this.stage });
        await this.delay(100);
        break;

      // ===== 형태 =====
      case 'looks_say':
        const message = this.evaluateValue(block.inputs?.MESSAGE) || '';
        sprite.saying = String(message);
        this.log('say', `"${message}"`, sprite.name);
        this.onUpdate({ ...this.stage });
        await this.delay(500);
        break;

      case 'looks_say_for_seconds':
        const sayMessage = this.evaluateValue(block.inputs?.MESSAGE) || '';
        const seconds = Number(this.evaluateValue(block.inputs?.SECONDS)) || 2;
        sprite.saying = String(sayMessage);
        this.log('say', `"${sayMessage}" (${seconds}초)`, sprite.name);
        this.onUpdate({ ...this.stage });
        await this.delay(seconds * 1000);
        sprite.saying = null;
        this.onUpdate({ ...this.stage });
        break;

      case 'looks_show':
        sprite.visible = true;
        this.log('action', '보이기', sprite.name);
        this.onUpdate({ ...this.stage });
        break;

      case 'looks_hide':
        sprite.visible = false;
        this.log('action', '숨기기', sprite.name);
        this.onUpdate({ ...this.stage });
        break;

      // ===== 소리 =====
      case 'sound_play':
        const sound = block.inputs?.SOUND || 'ding';
        this.log('action', `🔊 ${sound} 소리 재생`, sprite.name);
        // 실제 소리는 브라우저에서 재생
        await this.delay(300);
        break;

      // ===== 제어 =====
      case 'control_wait':
        const waitSeconds = Number(this.evaluateValue(block.inputs?.SECONDS)) || 1;
        this.log('action', `${waitSeconds}초 기다리기`, sprite.name);
        await this.delay(waitSeconds * 1000);
        break;

      case 'control_repeat':
        const times = Number(this.evaluateValue(block.inputs?.TIMES)) || 10;
        this.log('action', `${times}번 반복 시작`, sprite.name);
        for (let i = 0; i < times && this.context.running; i++) {
          if (block.children) {
            for (const child of block.children) {
              if (!this.context.running) break;
              await this.executeBlock(child, spriteId);
            }
          }
        }
        break;

      case 'control_forever':
        this.log('action', '무한 반복 시작', sprite.name);
        let foreverCount = 0;
        const maxIterations = 100; // 무한 루프 방지
        while (this.context.running && foreverCount < maxIterations) {
          if (block.children) {
            for (const child of block.children) {
              if (!this.context.running) break;
              await this.executeBlock(child, spriteId);
            }
          }
          foreverCount++;
          await this.delay(10);
        }
        if (foreverCount >= maxIterations) {
          this.log('info', '무한 반복이 100회에서 중단되었습니다.');
        }
        break;

      case 'control_if':
        const condition = this.evaluateCondition(block.inputs?.CONDITION);
        if (condition && block.children) {
          for (const child of block.children) {
            if (!this.context.running) break;
            await this.executeBlock(child, spriteId);
          }
        }
        break;

      case 'control_if_else':
        const ifCondition = this.evaluateCondition(block.inputs?.CONDITION);
        if (ifCondition && block.children) {
          for (const child of block.children) {
            if (!this.context.running) break;
            await this.executeBlock(child, spriteId);
          }
        } else if (block.elseChildren) {
          for (const child of block.elseChildren) {
            if (!this.context.running) break;
            await this.executeBlock(child, spriteId);
          }
        }
        break;

      // ===== 변수 =====
      case 'variables_set':
        const varName = String(block.inputs?.VAR || 'var');
        const varValue = this.evaluateValue(block.inputs?.VALUE) || 0;
        this.context.variables[varName] = varValue;
        this.log('action', `변수 ${varName} = ${varValue}`, sprite.name);
        break;

      case 'variables_change':
        const changeVarName = block.inputs?.VAR || 'var';
        const changeAmount = Number(this.evaluateValue(block.inputs?.VALUE)) || 1;
        const currentVal = Number(this.context.variables[changeVarName as string]) || 0;
        this.context.variables[changeVarName as string] = currentVal + changeAmount;
        this.log('action', `변수 ${changeVarName} += ${changeAmount}`, sprite.name);
        break;

      default:
        // 알 수 없는 블록은 무시
        break;
    }
  }

  // 값 평가
  private evaluateValue(input: unknown): number | string {
    if (input === undefined || input === null) return 0;

    if (typeof input === 'number' || typeof input === 'string') {
      return input;
    }

    if (typeof input === 'object' && input !== null) {
      const block = input as BlockNode;

      switch (block.type) {
        case 'value_number':
          return Number(block.inputs?.NUM) || 0;
        case 'value_text':
          return String(block.inputs?.TEXT) || '';
        case 'operator_add':
          return Number(this.evaluateValue(block.inputs?.A)) + Number(this.evaluateValue(block.inputs?.B));
        case 'operator_subtract':
          return Number(this.evaluateValue(block.inputs?.A)) - Number(this.evaluateValue(block.inputs?.B));
        case 'operator_multiply':
          return Number(this.evaluateValue(block.inputs?.A)) * Number(this.evaluateValue(block.inputs?.B));
        case 'operator_divide':
          const divisor = Number(this.evaluateValue(block.inputs?.B));
          return divisor !== 0 ? Number(this.evaluateValue(block.inputs?.A)) / divisor : 0;
        case 'operator_random':
          const from = Number(this.evaluateValue(block.inputs?.FROM)) || 1;
          const to = Number(this.evaluateValue(block.inputs?.TO)) || 10;
          return Math.floor(Math.random() * (to - from + 1)) + from;
        case 'variables_get':
          return this.context.variables[block.inputs?.VAR as string] || 0;
        case 'operator_join':
          return String(this.evaluateValue(block.inputs?.A)) + String(this.evaluateValue(block.inputs?.B));
        default:
          return 0;
      }
    }

    return 0;
  }

  // 조건 평가
  private evaluateCondition(input: unknown): boolean {
    if (input === undefined || input === null) return false;
    if (typeof input === 'boolean') return input;

    if (typeof input === 'object' && input !== null) {
      const block = input as BlockNode;

      switch (block.type) {
        case 'operator_gt':
          return Number(this.evaluateValue(block.inputs?.A)) > Number(this.evaluateValue(block.inputs?.B));
        case 'operator_lt':
          return Number(this.evaluateValue(block.inputs?.A)) < Number(this.evaluateValue(block.inputs?.B));
        case 'operator_equals':
          return this.evaluateValue(block.inputs?.A) === this.evaluateValue(block.inputs?.B);
        case 'operator_and':
          return this.evaluateCondition(block.inputs?.A) && this.evaluateCondition(block.inputs?.B);
        case 'operator_or':
          return this.evaluateCondition(block.inputs?.A) || this.evaluateCondition(block.inputs?.B);
        case 'operator_not':
          return !this.evaluateCondition(block.inputs?.OPERAND);
        case 'sensing_touching':
          // 간단한 충돌 감지 시뮬레이션
          return false;
        default:
          return false;
      }
    }

    return false;
  }

  // 실행 중지
  stop(): void {
    this.context.running = false;
    this.log('event', '⏹️ 프로그램 중지됨');
  }

  // 스테이지 상태 가져오기
  getStage(): StageState {
    return { ...this.stage };
  }

  // 변수 가져오기
  getVariables(): Record<string, number | string> {
    return { ...this.context.variables };
  }

  // 배경 설정
  setBackground(bg: string): void {
    this.stage.background = bg;
    this.onUpdate({ ...this.stage });
  }
}

// 블록 노드 타입
export interface BlockNode {
  type: string;
  fields?: Record<string, string | number>;
  inputs?: Record<string, BlockNode | unknown>;
  children?: BlockNode[];
  elseChildren?: BlockNode[];
  next?: BlockNode;
}
