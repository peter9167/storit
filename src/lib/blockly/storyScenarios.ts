// 스토리 시나리오 정의
import { BlockNode, Sprite } from './SpriteEngine';

export interface ScenarioVariable {
  name: string;
  displayName: string;
  defaultValue: number;
  min: number;
  max: number;
  unit: string;
  description: string;
}

export interface ScenarioMission {
  id: string;
  title: string;
  description: string;
  hint: string;
  successCondition: string;
}

export interface StoryScenario {
  id: string;
  storyId: string;
  title: string;
  description: string;
  emoji: string;
  difficulty: 1 | 2 | 3;
  learningGoals: string[];
  sprites: (Partial<Sprite> & { id: string; name: string; emoji: string })[];
  background: string;
  variables: ScenarioVariable[];
  initialBlocks: BlockNode[];
  mission: ScenarioMission;
  hints: string[];
  discussionQuestions: string[];
}

// 아기돼지 삼형제 시나리오들
export const THREE_PIGS_SCENARIOS: StoryScenario[] = [
  {
    id: 'pigs-wolf-chase',
    storyId: 'three-pigs',
    title: '늑대를 피해 도망쳐요!',
    description: '늑대가 다가오고 있어요! 돼지가 집으로 안전하게 도망갈 수 있도록 코딩해주세요.',
    emoji: '🏃',
    difficulty: 1,
    learningGoals: [
      '순차 실행의 개념 이해',
      '이동 블록 사용법 학습',
      '반복문의 기초 개념',
    ],
    sprites: [
      { id: 'pig', name: '첫째돼지', emoji: '🐷', x: -150, y: 0 },
      { id: 'house', name: '벽돌집', emoji: '🏠', x: 150, y: 0 },
      { id: 'wolf', name: '늑대', emoji: '🐺', x: -200, y: 50 },
    ],
    background: 'meadow',
    variables: [
      { name: '돼지속도', displayName: '돼지 속도', defaultValue: 10, min: 5, max: 30, unit: '걸음', description: '돼지가 한 번에 이동하는 거리' },
      { name: '목표거리', displayName: '집까지 거리', defaultValue: 300, min: 200, max: 400, unit: 'px', description: '돼지와 집 사이의 거리' },
    ],
    initialBlocks: [
      {
        type: 'event_start',
        children: [
          { type: 'looks_say_for_seconds', inputs: { MESSAGE: '늑대다! 도망가자!', SECONDS: 1 } },
          { type: 'control_repeat', inputs: { TIMES: 10 }, children: [
            { type: 'motion_move', inputs: { STEPS: 10 } },
          ]},
          { type: 'looks_say', inputs: { MESSAGE: '휴~ 살았다!' } },
        ],
      },
    ],
    mission: {
      id: 'reach-house',
      title: '집에 도착하기',
      description: '돼지가 벽돌집(x: 150)에 도착하도록 코드를 수정하세요.',
      hint: '반복 횟수나 이동 거리를 조절해보세요. 현재 10번 × 10걸음 = 100px 이동합니다.',
      successCondition: '돼지의 x좌표가 140 이상이면 성공!',
    },
    hints: [
      '💡 현재 코드: 10번 반복 × 10걸음 = 100px 이동',
      '💡 집까지 거리는 300px입니다 (x: -150 → x: 150)',
      '💡 반복 횟수를 늘리거나, 이동 거리를 늘려보세요!',
    ],
    discussionQuestions: [
      '첫째 돼지가 더 빨리 도망치려면 어떻게 해야 할까요?',
      '같은 거리를 이동하는 여러 가지 방법이 있을까요?',
      '늑대보다 돼지가 빨라야 하는 이유는 무엇일까요?',
    ],
  },
  {
    id: 'pigs-house-strength',
    storyId: 'three-pigs',
    title: '집의 강도 테스트',
    description: '늑대의 바람 공격을 막을 수 있는 집을 만들어보세요! 재료에 따라 방어력이 달라집니다.',
    emoji: '🏠',
    difficulty: 2,
    learningGoals: [
      '변수의 개념과 사용법',
      '조건문(if-else) 활용',
      '비교 연산자 이해',
    ],
    sprites: [
      { id: 'house', name: '집', emoji: '🏠', x: 50, y: 0 },
      { id: 'wolf', name: '늑대', emoji: '🐺', x: -100, y: 0 },
    ],
    background: 'village',
    variables: [
      { name: '집방어력', displayName: '집 방어력', defaultValue: 30, min: 10, max: 100, unit: '점', description: '지푸라기=20, 나무=50, 벽돌=100' },
      { name: '바람세기', displayName: '늑대 바람 세기', defaultValue: 0, min: 0, max: 100, unit: '점', description: '늑대가 부는 바람의 세기' },
      { name: '바람증가량', displayName: '바람 증가량', defaultValue: 25, min: 10, max: 40, unit: '점', description: '늑대가 한 번 불 때마다 증가하는 세기' },
    ],
    initialBlocks: [
      {
        type: 'event_start',
        children: [
          { type: 'variables_set', inputs: { VAR: '집방어력', VALUE: 30 } },
          { type: 'variables_set', inputs: { VAR: '바람세기', VALUE: 0 } },
          { type: 'looks_say_for_seconds', inputs: { MESSAGE: '후~ 후~ 불어라!', SECONDS: 1 } },
          { type: 'control_repeat', inputs: { TIMES: 3 }, children: [
            { type: 'variables_change', inputs: { VAR: '바람세기', VALUE: 25 } },
            { type: 'looks_say_for_seconds', inputs: { MESSAGE: '후~~~!', SECONDS: 1 } },
          ]},
          { type: 'control_if_else',
            inputs: {
              CONDITION: { type: 'operator_gt', inputs: { A: { type: 'variables_get', inputs: { VAR: '바람세기' } }, B: { type: 'variables_get', inputs: { VAR: '집방어력' } } } }
            },
            children: [
              { type: 'looks_say', inputs: { MESSAGE: '집이 무너졌어요! 😱' } },
            ],
            elseChildren: [
              { type: 'looks_say', inputs: { MESSAGE: '집이 버텼어요! 💪' } },
            ],
          },
        ],
      },
    ],
    mission: {
      id: 'protect-house',
      title: '집을 지켜라!',
      description: '집방어력을 조절하여 늑대의 바람을 막아보세요. 바람세기(25×3=75)보다 높아야 합니다!',
      hint: '집방어력 변수의 초기값을 바꿔보세요. 지푸라기(20), 나무(50), 벽돌(100)',
      successCondition: '집방어력 > 바람세기 이면 성공!',
    },
    hints: [
      '💡 현재 설정: 집방어력=30, 바람=25×3회=75',
      '💡 지푸라기 집(20)은 무너지고, 벽돌 집(100)은 버팁니다',
      '💡 "집방어력을 __ (으)로 정하기" 블록의 숫자를 바꿔보세요',
    ],
    discussionQuestions: [
      '어떤 재료로 집을 지어야 가장 안전할까요?',
      '첫째 돼지는 왜 지푸라기로 집을 지었을까요?',
      '튼튼한 집을 짓는 것과 빨리 짓는 것 중 무엇이 더 중요할까요?',
    ],
  },
  {
    id: 'pigs-cooperation',
    storyId: 'three-pigs',
    title: '삼형제의 협동 작전',
    description: '세 마리 돼지가 힘을 합쳐 늑대를 물리치는 작전을 세워보세요!',
    emoji: '🤝',
    difficulty: 3,
    learningGoals: [
      '여러 스프라이트 제어',
      '순차적 이벤트 설계',
      '협동의 가치 이해',
    ],
    sprites: [
      { id: 'pig1', name: '첫째돼지', emoji: '🐷', x: -100, y: 50 },
      { id: 'pig2', name: '둘째돼지', emoji: '🐷', x: -100, y: 0 },
      { id: 'pig3', name: '셋째돼지', emoji: '🐷', x: -100, y: -50 },
      { id: 'wolf', name: '늑대', emoji: '🐺', x: 100, y: 0 },
      { id: 'pot', name: '냄비', emoji: '🍲', x: 0, y: -80 },
    ],
    background: 'home',
    variables: [
      { name: '냄비온도', displayName: '냄비 온도', defaultValue: 0, min: 0, max: 100, unit: '°C', description: '냄비의 현재 온도' },
      { name: '목표온도', displayName: '필요 온도', defaultValue: 100, min: 50, max: 100, unit: '°C', description: '늑대를 물리치는데 필요한 온도' },
      { name: '온도증가', displayName: '온도 증가량', defaultValue: 35, min: 20, max: 50, unit: '°C', description: '돼지 한 마리가 올리는 온도' },
    ],
    initialBlocks: [
      {
        type: 'event_start',
        children: [
          { type: 'variables_set', inputs: { VAR: '냄비온도', VALUE: 0 } },
          { type: 'looks_say_for_seconds', inputs: { MESSAGE: '힘을 합치자!', SECONDS: 1 } },
          { type: 'control_repeat', inputs: { TIMES: 3 }, children: [
            { type: 'variables_change', inputs: { VAR: '냄비온도', VALUE: 35 } },
            { type: 'looks_say_for_seconds', inputs: { MESSAGE: '불을 지펴!', SECONDS: 1 } },
          ]},
          { type: 'control_if_else',
            inputs: {
              CONDITION: { type: 'operator_gt', inputs: { A: { type: 'variables_get', inputs: { VAR: '냄비온도' } }, B: 99 } }
            },
            children: [
              { type: 'looks_say', inputs: { MESSAGE: '늑대가 도망갔어요! 🎉' } },
            ],
            elseChildren: [
              { type: 'looks_say', inputs: { MESSAGE: '온도가 부족해요...' } },
            ],
          },
        ],
      },
    ],
    mission: {
      id: 'heat-pot',
      title: '냄비를 끓여라!',
      description: '세 마리 돼지가 힘을 합쳐 냄비 온도를 100°C 이상으로 올려 늑대를 물리치세요!',
      hint: '현재 35°C × 3회 = 105°C. 반복 횟수나 온도 증가량을 조절해보세요.',
      successCondition: '냄비온도 >= 100 이면 성공!',
    },
    hints: [
      '💡 현재: 35°C × 3회 반복 = 105°C',
      '💡 혼자서는 안 돼요! 세 마리가 힘을 합쳐야 해요',
      '💡 반복 횟수가 3이면 세 마리가 각각 한 번씩 도와주는 거예요',
    ],
    discussionQuestions: [
      '왜 세 마리 돼지가 힘을 합쳐야 했을까요?',
      '혼자서는 할 수 없지만 함께하면 할 수 있는 일에는 무엇이 있을까요?',
      '협동할 때 중요한 것은 무엇일까요?',
    ],
  },
];

// 흥부놀부 시나리오들
export const HEUNGBU_SCENARIOS: StoryScenario[] = [
  {
    id: 'heungbu-swallow-heal',
    storyId: 'heungbu',
    title: '다친 제비 치료하기',
    description: '다친 제비를 발견한 흥부! 제비에게 다가가서 다리를 치료해주세요.',
    emoji: '🐦',
    difficulty: 1,
    learningGoals: [
      '좌표 이동의 개념',
      '순차 실행 이해',
      '선행의 가치 탐구',
    ],
    sprites: [
      { id: 'heungbu', name: '흥부', emoji: '👨‍🌾', x: -120, y: 0 },
      { id: 'swallow', name: '제비', emoji: '🐦', x: 100, y: -30 },
    ],
    background: 'countryside',
    variables: [
      { name: '이동거리', displayName: '이동 거리', defaultValue: 20, min: 10, max: 50, unit: '걸음', description: '흥부가 한 번에 이동하는 거리' },
      { name: '제비위치X', displayName: '제비 X좌표', defaultValue: 100, min: 50, max: 150, unit: 'px', description: '제비가 있는 X 위치' },
      { name: '제비위치Y', displayName: '제비 Y좌표', defaultValue: -30, min: -50, max: 0, unit: 'px', description: '제비가 있는 Y 위치' },
    ],
    initialBlocks: [
      {
        type: 'event_start',
        children: [
          { type: 'looks_say_for_seconds', inputs: { MESSAGE: '어머, 다친 제비가!', SECONDS: 2 } },
          { type: 'motion_goto_xy', inputs: { X: 100, Y: -30 } },
          { type: 'looks_say_for_seconds', inputs: { MESSAGE: '다리를 치료해줄게 🩹', SECONDS: 2 } },
          { type: 'control_wait', inputs: { SECONDS: 1 } },
          { type: 'looks_say', inputs: { MESSAGE: '다 나았어! 잘 날아가렴 🕊️' } },
        ],
      },
    ],
    mission: {
      id: 'reach-swallow',
      title: '제비에게 다가가기',
      description: '흥부가 제비의 위치(x:100, y:-30)로 이동하도록 코드를 확인하고 실행해보세요.',
      hint: '"x: __ y: __ 으로 이동하기" 블록의 좌표를 확인하세요.',
      successCondition: '흥부가 제비 위치에 도착하면 성공!',
    },
    hints: [
      '💡 제비는 x:100, y:-30에 있어요',
      '💡 "x: __ y: __ 으로 이동하기" 블록을 사용하세요',
      '💡 좌표를 직접 입력하면 바로 그 위치로 이동해요',
    ],
    discussionQuestions: [
      '흥부는 왜 다친 제비를 도와주었을까요?',
      '보상을 바라지 않고 선행을 하는 것은 어려울까요?',
      '여러분이 흥부라면 어떻게 했을까요?',
    ],
  },
  {
    id: 'heungbu-gourd-fortune',
    storyId: 'heungbu',
    title: '박을 타면 무엇이?',
    description: '제비가 가져다 준 박씨를 심어 박이 열렸어요! 박을 타면 무엇이 나올까요?',
    emoji: '🎃',
    difficulty: 2,
    learningGoals: [
      '난수(랜덤)의 개념',
      '조건문 활용',
      '확률과 운의 개념',
    ],
    sprites: [
      { id: 'heungbu', name: '흥부', emoji: '👨‍🌾', x: -50, y: 0 },
      { id: 'gourd', name: '박', emoji: '🎃', x: 50, y: 0 },
    ],
    background: 'home',
    variables: [
      { name: '선행점수', displayName: '선행 점수', defaultValue: 80, min: 0, max: 100, unit: '점', description: '그동안 쌓은 선행의 점수' },
      { name: '행운점수', displayName: '행운 점수', defaultValue: 0, min: 0, max: 100, unit: '점', description: '박에서 나올 결과를 결정하는 점수' },
      { name: '기준점수', displayName: '보물 기준', defaultValue: 50, min: 30, max: 70, unit: '점', description: '이 점수 이상이면 보물이 나와요' },
    ],
    initialBlocks: [
      {
        type: 'event_start',
        children: [
          { type: 'variables_set', inputs: { VAR: '선행점수', VALUE: 80 } },
          { type: 'looks_say_for_seconds', inputs: { MESSAGE: '박을 타 봅시다! 🪚', SECONDS: 2 } },
          { type: 'variables_set', inputs: { VAR: '행운점수', VALUE: { type: 'operator_random', inputs: { FROM: 1, TO: 100 } } } },
          { type: 'control_if_else',
            inputs: {
              CONDITION: { type: 'operator_gt', inputs: { A: { type: 'variables_get', inputs: { VAR: '행운점수' } }, B: 50 } }
            },
            children: [
              { type: 'looks_say', inputs: { MESSAGE: '금은보화가 쏟아져요! 💎💰' } },
            ],
            elseChildren: [
              { type: 'looks_say', inputs: { MESSAGE: '엇! 도깨비가 나타났어요! 👹' } },
            ],
          },
        ],
      },
    ],
    mission: {
      id: 'good-result',
      title: '좋은 결과 얻기',
      description: '박에서 보물이 나오도록 해보세요! 난수 범위나 기준 점수를 조절할 수 있어요.',
      hint: '난수 블록의 범위를 바꾸거나, 조건의 기준 숫자를 바꿔보세요.',
      successCondition: '행운점수 > 기준점수 이면 보물이 나와요!',
    },
    hints: [
      '💡 난수는 실행할 때마다 다른 값이 나와요',
      '💡 현재 1~100 사이의 난수가 50보다 크면 보물!',
      '💡 여러 번 실행해보면 결과가 달라져요',
    ],
    discussionQuestions: [
      '흥부의 박에서는 왜 보물이 나왔을까요?',
      '운과 노력 중 무엇이 더 중요할까요?',
      '선행을 하면 반드시 보상이 따라올까요?',
    ],
  },
  {
    id: 'heungbu-nolbu-choice',
    storyId: 'heungbu',
    title: '놀부의 선택',
    description: '놀부는 동생 흥부에게 재산을 나눠줄까요? 나눔선택 변수를 바꿔서 결과를 확인해보세요.',
    emoji: '💰',
    difficulty: 3,
    learningGoals: [
      '조건문과 변수 활용',
      '다양한 관점에서 사고',
      '도덕적 딜레마 탐구',
    ],
    sprites: [
      { id: 'nolbu', name: '놀부', emoji: '🧔', x: -80, y: 0 },
      { id: 'heungbu', name: '흥부', emoji: '👨‍🌾', x: 80, y: 0 },
    ],
    background: 'mansion',
    variables: [
      { name: '놀부재산', displayName: '놀부 재산', defaultValue: 1000, min: 500, max: 2000, unit: '냥', description: '놀부가 가진 재산' },
      { name: '나눔선택', displayName: '나눔 선택', defaultValue: 0, min: 0, max: 1, unit: '', description: '0=거부, 1=나눔' },
      { name: '나눔금액', displayName: '나눌 금액', defaultValue: 300, min: 100, max: 500, unit: '냥', description: '나눠줄 재산의 양' },
    ],
    initialBlocks: [
      {
        type: 'event_start',
        children: [
          { type: 'variables_set', inputs: { VAR: '놀부재산', VALUE: 1000 } },
          { type: 'variables_set', inputs: { VAR: '나눔선택', VALUE: 0 } },
          { type: 'looks_say_for_seconds', inputs: { MESSAGE: '형님, 저희 가족이 굶고 있어요...', SECONDS: 2 } },
          { type: 'control_if_else',
            inputs: {
              CONDITION: { type: 'operator_equals', inputs: { A: { type: 'variables_get', inputs: { VAR: '나눔선택' } }, B: 1 } }
            },
            children: [
              { type: 'variables_change', inputs: { VAR: '놀부재산', VALUE: -300 } },
              { type: 'looks_say', inputs: { MESSAGE: '동생아, 이걸로 살림을 꾸려라.' } },
            ],
            elseChildren: [
              { type: 'looks_say', inputs: { MESSAGE: '내 것은 내 것이다! 나가라!' } },
            ],
          },
        ],
      },
    ],
    mission: {
      id: 'change-choice',
      title: '놀부의 마음 바꾸기',
      description: '나눔선택 변수를 1로 바꿔서 놀부가 재산을 나누도록 해보세요.',
      hint: '"나눔선택을 __ (으)로 정하기" 블록에서 0을 1로 바꿔보세요.',
      successCondition: '나눔선택 = 1 이면 나눔 성공!',
    },
    hints: [
      '💡 나눔선택이 0이면 거부, 1이면 나눔',
      '💡 변수 블록의 숫자를 직접 바꿀 수 있어요',
      '💡 결과가 어떻게 달라지는지 비교해보세요',
    ],
    discussionQuestions: [
      '놀부가 재산을 나누지 않은 것은 정말 잘못일까요?',
      '형제 사이에 재산을 어떻게 나누는 것이 공정할까요?',
      '놀부에게도 동정할 부분이 있을까요?',
      '만약 여러분이 놀부라면 어떤 선택을 했을까요?',
    ],
  },
];

// 모든 시나리오
export const ALL_SCENARIOS: StoryScenario[] = [
  ...THREE_PIGS_SCENARIOS,
  ...HEUNGBU_SCENARIOS,
];

// 스토리별 시나리오 가져오기
export function getScenariosByStory(storyId: string): StoryScenario[] {
  return ALL_SCENARIOS.filter(s => s.storyId === storyId);
}

// 시나리오 ID로 가져오기
export function getScenarioById(scenarioId: string): StoryScenario | undefined {
  return ALL_SCENARIOS.find(s => s.id === scenarioId);
}

// 사용 가능한 스프라이트 목록 (사용자가 추가할 수 있는)
export const AVAILABLE_SPRITES = [
  // 동물
  { emoji: '🐱', name: '고양이', category: '동물' },
  { emoji: '🐶', name: '강아지', category: '동물' },
  { emoji: '🐷', name: '돼지', category: '동물' },
  { emoji: '🐺', name: '늑대', category: '동물' },
  { emoji: '🐦', name: '새', category: '동물' },
  { emoji: '🐸', name: '개구리', category: '동물' },
  { emoji: '🐰', name: '토끼', category: '동물' },
  { emoji: '🦊', name: '여우', category: '동물' },
  { emoji: '🐻', name: '곰', category: '동물' },
  { emoji: '🐢', name: '거북이', category: '동물' },
  // 사람
  { emoji: '👦', name: '소년', category: '사람' },
  { emoji: '👧', name: '소녀', category: '사람' },
  { emoji: '👨‍🌾', name: '농부', category: '사람' },
  { emoji: '🧔', name: '어른', category: '사람' },
  { emoji: '👸', name: '공주', category: '사람' },
  { emoji: '🤴', name: '왕자', category: '사람' },
  { emoji: '🧙', name: '마법사', category: '사람' },
  // 물건
  { emoji: '🏠', name: '집', category: '물건' },
  { emoji: '🏰', name: '성', category: '물건' },
  { emoji: '🌳', name: '나무', category: '물건' },
  { emoji: '🎃', name: '박', category: '물건' },
  { emoji: '💎', name: '보석', category: '물건' },
  { emoji: '🍲', name: '냄비', category: '물건' },
  { emoji: '⭐', name: '별', category: '물건' },
  { emoji: '❤️', name: '하트', category: '물건' },
  // 음식
  { emoji: '🍎', name: '사과', category: '음식' },
  { emoji: '🍕', name: '피자', category: '음식' },
  { emoji: '🍰', name: '케이크', category: '음식' },
];
