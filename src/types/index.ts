// 학습 시스템 타입 export
export * from './learning';

// 재료 타입 (레거시 - learning.ts의 Material 사용 권장)
export interface Material {
  id: 'straw' | 'wood' | 'brick';
  name: string;
  cost: number;
  buildTime: number;
  resistance: number;
  destroyRate: number;
}

// 캐릭터 프로파일 타입
export interface CharacterProfile {
  id: 'heungbu' | 'nolbu';
  name: string;
  wealth: number;
  morality: number;
  empathy: number;
  riskTaking: number;
}

// OREO 에세이 타입
export interface OREOEssay {
  opinion: string;
  reason: string;
  evidence: string;
  conclusion: string;
}

// 스토리 타입
export interface Story {
  id: string;
  title: string;
  description: string;
  image: string;
  mission: string;
  steps: StoryStep[];
}

export interface StoryStep {
  id: string;
  title: string;
  path: string;
  completed?: boolean;
}

// 학습 진도 타입
export interface Progress {
  id: string;
  userId: string;
  storyId: string;
  step: string;
  completed: boolean;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// AI 피드백 요청/응답 타입
export interface FeedbackRequest {
  type: 'essay' | 'code' | 'analysis';
  storyId: string;
  content: string;
  context?: string;
}

export interface FeedbackResponse {
  feedback: string;
  suggestions: string[];
  score?: number;
}

// 블록 코딩 타입
export interface Block {
  id: string;
  type: 'event' | 'condition' | 'action' | 'sensor';
  name: string;
  color: string;
  children?: Block[];
}

export interface SimulatorState {
  isRunning: boolean;
  wolfDetected: boolean;
  doorLocked: boolean;
  alarmOn: boolean;
  hidden: boolean;
  result: 'pending' | 'success' | 'failure';
}
