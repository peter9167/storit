import { CharacterProfile } from '@/types';

// 흥부와 놀부 기본 프로파일 데이터
export const DEFAULT_HEUNGBU: CharacterProfile = {
  id: 'heungbu',
  name: '흥부',
  wealth: 10,
  morality: 90,
  empathy: 95,
  riskTaking: 70,
};

export const DEFAULT_NOLBU: CharacterProfile = {
  id: 'nolbu',
  name: '놀부',
  wealth: 95,
  morality: 20,
  empathy: 15,
  riskTaking: 40,
};

// 속성 정보
export const PROFILE_ATTRIBUTES = [
  {
    key: 'wealth' as const,
    label: '재산',
    description: '현재 보유한 재산의 정도',
    color: '#FFD700',
  },
  {
    key: 'morality' as const,
    label: '도덕성',
    description: '옳고 그름을 판단하는 능력',
    color: '#4CAF50',
  },
  {
    key: 'empathy' as const,
    label: '공감능력',
    description: '다른 사람의 감정을 이해하는 능력',
    color: '#2196F3',
  },
  {
    key: 'riskTaking' as const,
    label: '위험감수',
    description: '불확실한 상황에서 도전하는 성향',
    color: '#FF5722',
  },
];

// 캐릭터별 행동 데이터 (근거로 사용)
export const CHARACTER_ACTIONS = {
  heungbu: [
    { action: '다친 제비를 치료해줌', impact: { morality: +10, empathy: +15 } },
    { action: '가난해도 이웃과 나눔', impact: { empathy: +10, wealth: -5 } },
    { action: '박을 타서 보물을 얻음', impact: { wealth: +50, riskTaking: +10 } },
    { action: '형에게 배척당해도 원망하지 않음', impact: { morality: +15 } },
  ],
  nolbu: [
    { action: '동생 가족을 내쫓음', impact: { morality: -20, empathy: -15 } },
    { action: '일부러 제비 다리를 부러뜨림', impact: { morality: -30, empathy: -20 } },
    { action: '박에서 도깨비가 나와 벌을 받음', impact: { wealth: -80 } },
    { action: '재산을 늘리려 거짓 행동', impact: { morality: -10, riskTaking: +20 } },
  ],
};

// 신용 점수 계산 함수
export function calculateCreditScore(profile: CharacterProfile): number {
  // 가중치: 도덕성 40%, 공감능력 30%, 재산 20%, 위험감수 10%
  const score =
    profile.morality * 0.4 +
    profile.empathy * 0.3 +
    profile.wealth * 0.2 +
    (100 - profile.riskTaking) * 0.1;

  return Math.round(score);
}

// 신용 등급 계산
export function getCreditGrade(score: number): { grade: string; label: string; color: string } {
  if (score >= 90) return { grade: 'A+', label: '최우수', color: '#4CAF50' };
  if (score >= 80) return { grade: 'A', label: '우수', color: '#8BC34A' };
  if (score >= 70) return { grade: 'B+', label: '양호', color: '#CDDC39' };
  if (score >= 60) return { grade: 'B', label: '보통', color: '#FFEB3B' };
  if (score >= 50) return { grade: 'C', label: '주의', color: '#FF9800' };
  if (score >= 40) return { grade: 'D', label: '위험', color: '#FF5722' };
  return { grade: 'F', label: '불량', color: '#F44336' };
}
