import { Story } from '@/types';

export const STORIES: Story[] = [
  {
    id: 'three-pigs',
    title: '아기돼지 삼형제',
    description: '늑대의 공격에도 견딜 수 있는 안전한 집을 설계하세요! 재료의 비용과 저항력을 분석하고, 스마트 보안 시스템을 프로그래밍하세요.',
    image: '/images/three-pigs/cover.png',
    mission: '늑대의 공격에도 무너지지 않는 안전한 집을 설계하고, 스마트 보안 시스템을 만들어보세요!',
    steps: [
      { id: 'briefing', title: '미션 브리핑', path: '/stories/three-pigs/briefing' },
      { id: 'analysis', title: '데이터 분석', path: '/stories/three-pigs/analysis' },
      { id: 'coding', title: '블록 코딩', path: '/stories/three-pigs/coding' },
      { id: 'writing', title: '논술', path: '/stories/three-pigs/writing' },
    ],
  },
  {
    id: 'heungbu',
    title: '흥부와 놀부',
    description: '흥부와 놀부의 행동을 데이터로 분석하고, 공정한 판결을 내려보세요! 감정 인식 시스템도 만들어봅니다.',
    image: '/images/heungbu/cover.png',
    mission: '제비 판사가 되어 흥부와 놀부에게 공정한 판결을 내려보세요!',
    steps: [
      { id: 'briefing', title: '미션 브리핑', path: '/stories/heungbu/briefing' },
      { id: 'analysis', title: '캐릭터 분석', path: '/stories/heungbu/analysis' },
      { id: 'coding', title: '블록 코딩', path: '/stories/heungbu/coding' },
      { id: 'writing', title: '논술', path: '/stories/heungbu/writing' },
    ],
  },
];

export const getStoryById = (id: string): Story | undefined => {
  return STORIES.find((story) => story.id === id);
};
