// 난이도 레벨
export type DifficultyLevel = 1 | 2 | 3;

export interface DifficultyInfo {
  level: DifficultyLevel;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export const DIFFICULTY_LEVELS: Record<DifficultyLevel, DifficultyInfo> = {
  1: {
    level: 1,
    name: '탐험가',
    icon: '🌱',
    description: '쉬운 퀴즈로 시작해요',
    color: 'emerald',
  },
  2: {
    level: 2,
    name: '연구원',
    icon: '🌿',
    description: '생각을 정리해봐요',
    color: 'blue',
  },
  3: {
    level: 3,
    name: '설계자',
    icon: '🌳',
    description: '나만의 해결책 만들기',
    color: 'purple',
  },
};

// 재료 타입
export type MaterialType = 'straw' | 'wood' | 'brick';

export interface Material {
  id: MaterialType;
  name: string;
  emoji: string;
  cost: number;
  buildTime: number;
  strength: number;
  survivalRate: number;
}

export const MATERIALS: Record<MaterialType, Material> = {
  straw: {
    id: 'straw',
    name: '짚',
    emoji: '🌾',
    cost: 10,
    buildTime: 5,
    strength: 2,
    survivalRate: 10,
  },
  wood: {
    id: 'wood',
    name: '나무',
    emoji: '🪵',
    cost: 50,
    buildTime: 15,
    strength: 6,
    survivalRate: 60,
  },
  brick: {
    id: 'brick',
    name: '벽돌',
    emoji: '🧱',
    cost: 100,
    buildTime: 45,
    strength: 10,
    survivalRate: 95,
  },
};

// 퀴즈 타입
export interface QuizOption {
  id: string;
  text: string;
  isCorrect?: boolean;
}

export interface Quiz {
  id: string;
  question: string;
  type: 'single' | 'multiple' | 'ox' | 'short';
  options?: QuizOption[];
  correctAnswer?: string;
  explanation?: string;
  hint?: string;
}

// 분석 결과
export interface AnalysisResult {
  selectedMaterial: MaterialType | null;
  quizAnswers: Record<string, string>;
  quizScore: number;
  customWeights?: {
    cost: number;
    time: number;
    strength: number;
  };
  reasoning?: string; // 2단계 이상에서 이유 작성
}

// 코딩 블록
export interface CodingBlock {
  type: string;
  defense: number;
}

// 코딩 결과
export interface CodingResult {
  attempts: number;
  success: boolean;
  blocksUsed: CodingBlock[];
  totalDefense: number;
  wolfStrength: number;
  houseStrength: number;
}

// 논술 결과
export interface WritingResult {
  content: string;
  dataReferences: string[]; // 인용한 데이터들
  wordCount: number;
  aiFeedback?: string;
}

// 전체 학습 상태
export interface LearningState {
  storyId: string;
  level: DifficultyLevel;
  currentStep: 'analysis' | 'coding' | 'writing' | 'complete';

  analysis: AnalysisResult;
  coding: CodingResult;
  writing: WritingResult;

  startedAt: Date;
  completedAt?: Date;
}

// 초기 상태
export const initialLearningState: LearningState = {
  storyId: '',
  level: 1,
  currentStep: 'analysis',

  analysis: {
    selectedMaterial: null,
    quizAnswers: {},
    quizScore: 0,
  },

  coding: {
    attempts: 0,
    success: false,
    blocksUsed: [],
    totalDefense: 0,
    wolfStrength: 8,
    houseStrength: 0,
  },

  writing: {
    content: '',
    dataReferences: [],
    wordCount: 0,
  },

  startedAt: new Date(),
};

// 데이터 카드 (논술에서 인용용)
export interface DataCard {
  id: string;
  label: string;
  value: string;
  source: 'analysis' | 'coding';
  emoji: string;
}
