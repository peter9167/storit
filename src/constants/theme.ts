// 스토리별 테마 색상
export const STORY_THEMES = {
  'three-pigs': {
    id: 'three-pigs',
    name: '아기돼지 삼형제',
    primary: '#3B82F6',
    secondary: '#8B5CF6',
    gradient: 'from-blue-500 to-violet-500',
    gradientHover: 'from-blue-600 to-violet-600',
    light: '#EFF6FF',
    dark: '#1E40AF',
    emoji: '🐷',
  },
  'heungbu': {
    id: 'heungbu',
    name: '흥부와 놀부',
    primary: '#10B981',
    secondary: '#14B8A6',
    gradient: 'from-emerald-500 to-teal-500',
    gradientHover: 'from-emerald-600 to-teal-600',
    light: '#ECFDF5',
    dark: '#065F46',
    emoji: '🐦',
  },
} as const;

export type StoryThemeId = keyof typeof STORY_THEMES;

// 공통 디자인 토큰
export const DESIGN_TOKENS = {
  // 그림자
  shadow: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },
  // 둥글기
  radius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.5rem',
    full: '9999px',
  },
  // 트랜지션
  transition: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

// 난이도 설정
export const DIFFICULTY_CONFIG = {
  easy: {
    label: '쉬움',
    color: 'bg-green-100 text-green-700',
    icon: '🌱',
  },
  medium: {
    label: '보통',
    color: 'bg-yellow-100 text-yellow-700',
    icon: '🌿',
  },
  hard: {
    label: '어려움',
    color: 'bg-red-100 text-red-700',
    icon: '🌳',
  },
} as const;

export type Difficulty = keyof typeof DIFFICULTY_CONFIG;
