'use client';

import { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import {
  LearningState,
  initialLearningState,
  DifficultyLevel,
  MaterialType,
  CodingBlock,
  DataCard,
  MATERIALS,
} from '@/types/learning';

// Actions
type LearningAction =
  | { type: 'SET_STORY'; storyId: string }
  | { type: 'SET_LEVEL'; level: DifficultyLevel }
  | { type: 'SET_STEP'; step: LearningState['currentStep'] }
  | { type: 'SET_MATERIAL'; material: MaterialType }
  | { type: 'SET_QUIZ_ANSWER'; quizId: string; answer: string }
  | { type: 'SET_QUIZ_SCORE'; score: number }
  | { type: 'SET_REASONING'; reasoning: string }
  | { type: 'SET_CUSTOM_WEIGHTS'; weights: { cost: number; time: number; strength: number } }
  | { type: 'ADD_CODING_ATTEMPT' }
  | { type: 'SET_CODING_RESULT'; success: boolean; blocks: CodingBlock[]; defense: number }
  | { type: 'SET_WRITING_CONTENT'; content: string }
  | { type: 'ADD_DATA_REFERENCE'; reference: string }
  | { type: 'SET_AI_FEEDBACK'; feedback: string }
  | { type: 'COMPLETE_LEARNING' }
  | { type: 'RESET' };

// Reducer
function learningReducer(state: LearningState, action: LearningAction): LearningState {
  switch (action.type) {
    case 'SET_STORY':
      return { ...initialLearningState, storyId: action.storyId, startedAt: new Date() };

    case 'SET_LEVEL':
      return { ...state, level: action.level };

    case 'SET_STEP':
      return { ...state, currentStep: action.step };

    case 'SET_MATERIAL':
      return {
        ...state,
        analysis: { ...state.analysis, selectedMaterial: action.material },
        coding: {
          ...state.coding,
          houseStrength: MATERIALS[action.material].strength,
        },
      };

    case 'SET_QUIZ_ANSWER':
      return {
        ...state,
        analysis: {
          ...state.analysis,
          quizAnswers: { ...state.analysis.quizAnswers, [action.quizId]: action.answer },
        },
      };

    case 'SET_QUIZ_SCORE':
      return {
        ...state,
        analysis: { ...state.analysis, quizScore: action.score },
      };

    case 'SET_REASONING':
      return {
        ...state,
        analysis: { ...state.analysis, reasoning: action.reasoning },
      };

    case 'SET_CUSTOM_WEIGHTS':
      return {
        ...state,
        analysis: { ...state.analysis, customWeights: action.weights },
      };

    case 'ADD_CODING_ATTEMPT':
      return {
        ...state,
        coding: { ...state.coding, attempts: state.coding.attempts + 1 },
      };

    case 'SET_CODING_RESULT':
      return {
        ...state,
        coding: {
          ...state.coding,
          success: action.success,
          blocksUsed: action.blocks,
          totalDefense: action.defense,
        },
      };

    case 'SET_WRITING_CONTENT':
      return {
        ...state,
        writing: {
          ...state.writing,
          content: action.content,
          wordCount: action.content.replace(/\s/g, '').length,
        },
      };

    case 'ADD_DATA_REFERENCE':
      return {
        ...state,
        writing: {
          ...state.writing,
          dataReferences: [...state.writing.dataReferences, action.reference],
        },
      };

    case 'SET_AI_FEEDBACK':
      return {
        ...state,
        writing: { ...state.writing, aiFeedback: action.feedback },
      };

    case 'COMPLETE_LEARNING':
      return {
        ...state,
        currentStep: 'complete',
        completedAt: new Date(),
      };

    case 'RESET':
      return initialLearningState;

    default:
      return state;
  }
}

// Context 타입
interface LearningContextType {
  state: LearningState;
  // 기본 액션
  setStory: (storyId: string) => void;
  setLevel: (level: DifficultyLevel) => void;
  setStep: (step: LearningState['currentStep']) => void;
  reset: () => void;
  // 분석 액션
  setMaterial: (material: MaterialType) => void;
  setQuizAnswer: (quizId: string, answer: string) => void;
  setQuizScore: (score: number) => void;
  setReasoning: (reasoning: string) => void;
  setCustomWeights: (weights: { cost: number; time: number; strength: number }) => void;
  // 코딩 액션
  addCodingAttempt: () => void;
  setCodingResult: (success: boolean, blocks: CodingBlock[], defense: number) => void;
  // 논술 액션
  setWritingContent: (content: string) => void;
  addDataReference: (reference: string) => void;
  setAiFeedback: (feedback: string) => void;
  completeLearning: () => void;
  // 유틸리티
  getDataCards: () => DataCard[];
}

const LearningContext = createContext<LearningContextType | null>(null);

// Provider
export function LearningProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(learningReducer, initialLearningState);

  const setStory = useCallback((storyId: string) => {
    dispatch({ type: 'SET_STORY', storyId });
  }, []);

  const setLevel = useCallback((level: DifficultyLevel) => {
    dispatch({ type: 'SET_LEVEL', level });
  }, []);

  const setStep = useCallback((step: LearningState['currentStep']) => {
    dispatch({ type: 'SET_STEP', step });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const setMaterial = useCallback((material: MaterialType) => {
    dispatch({ type: 'SET_MATERIAL', material });
  }, []);

  const setQuizAnswer = useCallback((quizId: string, answer: string) => {
    dispatch({ type: 'SET_QUIZ_ANSWER', quizId, answer });
  }, []);

  const setQuizScore = useCallback((score: number) => {
    dispatch({ type: 'SET_QUIZ_SCORE', score });
  }, []);

  const setReasoning = useCallback((reasoning: string) => {
    dispatch({ type: 'SET_REASONING', reasoning });
  }, []);

  const setCustomWeights = useCallback(
    (weights: { cost: number; time: number; strength: number }) => {
      dispatch({ type: 'SET_CUSTOM_WEIGHTS', weights });
    },
    []
  );

  const addCodingAttempt = useCallback(() => {
    dispatch({ type: 'ADD_CODING_ATTEMPT' });
  }, []);

  const setCodingResult = useCallback(
    (success: boolean, blocks: CodingBlock[], defense: number) => {
      dispatch({ type: 'SET_CODING_RESULT', success, blocks, defense });
    },
    []
  );

  const setWritingContent = useCallback((content: string) => {
    dispatch({ type: 'SET_WRITING_CONTENT', content });
  }, []);

  const addDataReference = useCallback((reference: string) => {
    dispatch({ type: 'ADD_DATA_REFERENCE', reference });
  }, []);

  const setAiFeedback = useCallback((feedback: string) => {
    dispatch({ type: 'SET_AI_FEEDBACK', feedback });
  }, []);

  const completeLearning = useCallback(() => {
    dispatch({ type: 'COMPLETE_LEARNING' });
  }, []);

  // 논술에서 인용할 데이터 카드 생성
  const getDataCards = useCallback((): DataCard[] => {
    const cards: DataCard[] = [];

    // 분석 데이터
    if (state.analysis.selectedMaterial) {
      const material = MATERIALS[state.analysis.selectedMaterial];
      cards.push({
        id: 'material',
        label: '선택한 재료',
        value: `${material.emoji} ${material.name}`,
        source: 'analysis',
        emoji: material.emoji,
      });
      cards.push({
        id: 'cost',
        label: '비용',
        value: `${material.cost}원`,
        source: 'analysis',
        emoji: '💰',
      });
      cards.push({
        id: 'strength',
        label: '강도',
        value: `${material.strength}점`,
        source: 'analysis',
        emoji: '💪',
      });
      cards.push({
        id: 'survival',
        label: '생존 확률',
        value: `${material.survivalRate}%`,
        source: 'analysis',
        emoji: '📊',
      });
      cards.push({
        id: 'buildTime',
        label: '건축 시간',
        value: `${material.buildTime}분`,
        source: 'analysis',
        emoji: '⏱️',
      });
    }

    if (state.analysis.quizScore > 0) {
      cards.push({
        id: 'quizScore',
        label: '퀴즈 점수',
        value: `${state.analysis.quizScore}점`,
        source: 'analysis',
        emoji: '✅',
      });
    }

    // 코딩 데이터
    if (state.coding.attempts > 0) {
      cards.push({
        id: 'attempts',
        label: '시도 횟수',
        value: `${state.coding.attempts}번`,
        source: 'coding',
        emoji: '🔄',
      });
      cards.push({
        id: 'defense',
        label: '총 방어력',
        value: `${state.coding.totalDefense}점`,
        source: 'coding',
        emoji: '🛡️',
      });
      cards.push({
        id: 'codingResult',
        label: '코딩 결과',
        value: state.coding.success ? '성공' : '실패',
        source: 'coding',
        emoji: state.coding.success ? '🎉' : '💨',
      });
    }

    return cards;
  }, [state.analysis, state.coding]);

  return (
    <LearningContext.Provider
      value={{
        state,
        setStory,
        setLevel,
        setStep,
        reset,
        setMaterial,
        setQuizAnswer,
        setQuizScore,
        setReasoning,
        setCustomWeights,
        addCodingAttempt,
        setCodingResult,
        setWritingContent,
        addDataReference,
        setAiFeedback,
        completeLearning,
        getDataCards,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

// Hook
export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error('useLearning must be used within a LearningProvider');
  }
  return context;
}
