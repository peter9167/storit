'use client';

import { useState } from 'react';
import { clsx } from 'clsx';
import {
  Play,
  Flag,
  Volume2,
  EyeOff,
  Lock,
  Bell,
  Trash2,
  Plus,
  AlertTriangle,
  Timer,
  Zap,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { DifficultyLevel } from '@/types/learning';

// 블록 타입 정의
type BlockType =
  | 'event_start'
  | 'event_wolf_detect'
  | 'event_loud_sound'
  | 'condition_if'
  | 'condition_if_else'
  | 'condition_while'
  | 'action_lock_door'
  | 'action_alarm'
  | 'action_hide'
  | 'action_reinforce'
  | 'action_call_help'
  | 'action_delay';

interface Block {
  id: string;
  type: BlockType;
  children?: Block[];
}

interface BlockDefinition {
  label: string;
  icon: React.ElementType;
  color: string;
  category: string;
  description?: string;
  points?: number;
}

const BLOCK_DEFINITIONS: Record<BlockType, BlockDefinition> = {
  event_start: {
    label: '시작 버튼을 클릭하면',
    icon: Flag,
    color: 'bg-yellow-400 border-yellow-500',
    category: '이벤트',
    description: '프로그램이 시작됩니다',
  },
  event_wolf_detect: {
    label: '늑대가 감지되면',
    icon: AlertTriangle,
    color: 'bg-yellow-400 border-yellow-500',
    category: '이벤트',
    description: '늑대가 가까이 오면 실행',
  },
  event_loud_sound: {
    label: '큰 소리가 나면',
    icon: Volume2,
    color: 'bg-yellow-400 border-yellow-500',
    category: '이벤트',
    description: '늑대의 훅 소리 감지',
  },
  condition_if: {
    label: '만약 ~라면',
    icon: Zap,
    color: 'bg-orange-400 border-orange-500',
    category: '조건',
    description: '조건이 맞으면 실행',
  },
  condition_if_else: {
    label: '만약 ~라면, 아니면',
    icon: Zap,
    color: 'bg-orange-400 border-orange-500',
    category: '조건',
    description: '조건에 따라 다르게 실행',
  },
  condition_while: {
    label: '~하는 동안 반복',
    icon: Timer,
    color: 'bg-orange-400 border-orange-500',
    category: '조건',
    description: '조건이 맞는 동안 반복',
  },
  action_lock_door: {
    label: '문 잠그기',
    icon: Lock,
    color: 'bg-blue-400 border-blue-500',
    category: '동작',
    description: '문을 단단히 잠급니다',
    points: 30,
  },
  action_alarm: {
    label: '경보 울리기',
    icon: Bell,
    color: 'bg-blue-400 border-blue-500',
    category: '동작',
    description: '도움을 요청합니다',
    points: 15,
  },
  action_hide: {
    label: '숨기',
    icon: EyeOff,
    color: 'bg-purple-400 border-purple-500',
    category: '동작',
    description: '안전한 곳에 숨습니다',
    points: 25,
  },
  action_reinforce: {
    label: '문 보강하기',
    icon: Shield,
    color: 'bg-purple-400 border-purple-500',
    category: '동작',
    description: '문을 더 튼튼하게',
    points: 20,
  },
  action_call_help: {
    label: '이웃에게 연락',
    icon: Bell,
    color: 'bg-purple-400 border-purple-500',
    category: '동작',
    description: '다른 돼지에게 알림',
    points: 10,
  },
  action_delay: {
    label: '1초 기다리기',
    icon: Timer,
    color: 'bg-gray-400 border-gray-500',
    category: '동작',
    description: '잠시 대기합니다',
  },
};

// 난이도별 사용 가능한 블록
const BLOCKS_BY_LEVEL: Record<DifficultyLevel, BlockType[]> = {
  1: [
    'event_start',
    'action_lock_door',
    'action_alarm',
    'action_hide',
  ],
  2: [
    'event_start',
    'event_wolf_detect',
    'condition_if',
    'action_lock_door',
    'action_alarm',
    'action_hide',
    'action_reinforce',
  ],
  3: [
    'event_start',
    'event_wolf_detect',
    'event_loud_sound',
    'condition_if',
    'condition_if_else',
    'condition_while',
    'action_lock_door',
    'action_alarm',
    'action_hide',
    'action_reinforce',
    'action_call_help',
    'action_delay',
  ],
};

interface SimpleBlockEditorProps {
  level?: DifficultyLevel;
  onBlocksChange?: (blocks: Block[]) => void;
  onRun?: (blocks: Block[]) => void;
}

export function SimpleBlockEditor({ level = 1, onBlocksChange, onRun }: SimpleBlockEditorProps) {
  const [workspaceBlocks, setWorkspaceBlocks] = useState<Block[]>([]);
  const [draggedBlock, setDraggedBlock] = useState<BlockType | null>(null);

  // 난이도에 맞는 블록만 필터링
  const availableBlocks = BLOCKS_BY_LEVEL[level];
  const paletteBlocks = getPaletteByLevel(availableBlocks);

  const addBlock = (type: BlockType) => {
    const newBlock: Block = {
      id: `block-${Date.now()}`,
      type,
    };
    const newBlocks = [...workspaceBlocks, newBlock];
    setWorkspaceBlocks(newBlocks);
    onBlocksChange?.(newBlocks);
  };

  const removeBlock = (id: string) => {
    const newBlocks = workspaceBlocks.filter((block) => block.id !== id);
    setWorkspaceBlocks(newBlocks);
    onBlocksChange?.(newBlocks);
  };

  const handleDragStart = (type: BlockType) => {
    setDraggedBlock(type);
  };

  const handleDrop = () => {
    if (draggedBlock) {
      addBlock(draggedBlock);
      setDraggedBlock(null);
    }
  };

  const handleRun = () => {
    onRun?.(workspaceBlocks);
  };

  const handleClear = () => {
    setWorkspaceBlocks([]);
    onBlocksChange?.([]);
  };

  return (
    <div className="flex gap-4 h-[500px]">
      {/* Palette */}
      <div className="w-56 bg-gray-100 rounded-lg p-4 overflow-y-auto">
        <h3 className="text-sm font-bold text-gray-700 mb-3">블록 팔레트</h3>
        <div className="text-xs text-gray-500 mb-3">
          {level === 1 && '🌱 기본 블록만 사용할 수 있어요'}
          {level === 2 && '🌿 조건 블록이 추가되었어요'}
          {level === 3 && '🌳 모든 블록을 사용할 수 있어요'}
        </div>
        {paletteBlocks.map((category) => (
          <div key={category.category} className="mb-4">
            <div className="text-xs font-medium text-gray-500 mb-2">
              {category.category}
            </div>
            <div className="space-y-2">
              {category.blocks.map((blockType) => {
                const def = BLOCK_DEFINITIONS[blockType];
                const Icon = def.icon;
                return (
                  <div
                    key={blockType}
                    draggable
                    onDragStart={() => handleDragStart(blockType)}
                    onClick={() => addBlock(blockType)}
                    className={clsx(
                      'flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-grab active:cursor-grabbing text-white text-sm font-medium shadow-sm hover:shadow-md transition-shadow',
                      def.color
                    )}
                    title={def.description}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="truncate block">{def.label}</span>
                      {def.points && (
                        <span className="text-xs opacity-75">+{def.points}점</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Workspace */}
      <div
        className="flex-1 bg-white rounded-lg border-2 border-dashed border-gray-300 p-4 overflow-y-auto"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-gray-700">작업 공간</h3>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleClear} disabled={workspaceBlocks.length === 0}>
              <Trash2 className="w-4 h-4 mr-1" />
              전체 삭제
            </Button>
            <Button size="sm" onClick={handleRun} disabled={workspaceBlocks.length === 0}>
              <Play className="w-4 h-4 mr-1" />
              실행
            </Button>
          </div>
        </div>

        {workspaceBlocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[380px] text-gray-400">
            <Plus className="w-12 h-12 mb-2" />
            <p className="text-sm text-center">
              블록을 여기에 끌어다 놓으세요
              <br />
              <span className="text-xs">또는 클릭해서 추가</span>
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {workspaceBlocks.map((block, index) => {
              const def = BLOCK_DEFINITIONS[block.type];
              const Icon = def.icon;
              return (
                <div
                  key={block.id}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-3 rounded-lg border-2 text-white font-medium relative group',
                    def.color
                  )}
                >
                  <span className="text-xs opacity-60 mr-1 w-4">{index + 1}</span>
                  <Icon className="w-5 h-5" />
                  <span className="flex-1">{def.label}</span>
                  {def.points && (
                    <span className="text-xs bg-white/20 px-2 py-0.5 rounded">
                      +{def.points}
                    </span>
                  )}
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/20 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* 예상 방어력 표시 */}
        {workspaceBlocks.length > 0 && (
          <div className="mt-4 p-3 bg-slate-100 rounded-lg">
            <div className="text-sm font-medium text-slate-700">
              예상 추가 방어력: +
              {workspaceBlocks.reduce((sum, block) => {
                const def = BLOCK_DEFINITIONS[block.type];
                return sum + (def.points || 0);
              }, 0)}점
            </div>
            <div className="text-xs text-slate-500 mt-1">
              집의 기본 강도 + 블록 방어력 = 총 방어력
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 난이도별 팔레트 구성
function getPaletteByLevel(availableBlocks: BlockType[]): { category: string; blocks: BlockType[] }[] {
  const categories = ['이벤트', '조건', '동작'];
  return categories
    .map((category) => ({
      category,
      blocks: availableBlocks.filter((bt) => BLOCK_DEFINITIONS[bt].category === category),
    }))
    .filter((cat) => cat.blocks.length > 0);
}
