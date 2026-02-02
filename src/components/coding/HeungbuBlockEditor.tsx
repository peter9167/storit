'use client';

import { useState } from 'react';
import { clsx } from 'clsx';
import {
  Play,
  Smile,
  Frown,
  Gift,
  Ghost,
  Trash2,
  Plus,
  Eye,
  Heart,
} from 'lucide-react';
import { Button } from '@/components/ui';

// 흥부놀부 블록 타입 정의
type HeungbuBlockType =
  | 'event_swallow_arrive'
  | 'event_gourd_ready'
  | 'condition_happy_face'
  | 'condition_sad_face'
  | 'condition_kind_action'
  | 'action_open_treasure'
  | 'action_open_goblin'
  | 'action_heal_swallow';

interface Block {
  id: string;
  type: HeungbuBlockType;
  children?: Block[];
}

const BLOCK_DEFINITIONS: Record<
  HeungbuBlockType,
  { label: string; icon: React.ElementType; color: string; category: string }
> = {
  event_swallow_arrive: {
    label: '제비가 도착하면',
    icon: Heart,
    color: 'bg-yellow-400 border-yellow-500',
    category: '이벤트',
  },
  event_gourd_ready: {
    label: '박이 자라면',
    icon: Gift,
    color: 'bg-yellow-400 border-yellow-500',
    category: '이벤트',
  },
  condition_happy_face: {
    label: '만약 기쁜 표정이라면',
    icon: Smile,
    color: 'bg-orange-400 border-orange-500',
    category: '조건',
  },
  condition_sad_face: {
    label: '만약 슬픈 표정이라면',
    icon: Frown,
    color: 'bg-orange-400 border-orange-500',
    category: '조건',
  },
  condition_kind_action: {
    label: '만약 착한 행동이라면',
    icon: Heart,
    color: 'bg-orange-400 border-orange-500',
    category: '조건',
  },
  action_open_treasure: {
    label: '보물 박 열기',
    icon: Gift,
    color: 'bg-green-400 border-green-500',
    category: '동작',
  },
  action_open_goblin: {
    label: '도깨비 박 열기',
    icon: Ghost,
    color: 'bg-red-400 border-red-500',
    category: '동작',
  },
  action_heal_swallow: {
    label: '제비 치료하기',
    icon: Eye,
    color: 'bg-blue-400 border-blue-500',
    category: '동작',
  },
};

const PALETTE_BLOCKS: { category: string; blocks: HeungbuBlockType[] }[] = [
  { category: '이벤트', blocks: ['event_swallow_arrive', 'event_gourd_ready'] },
  {
    category: '조건',
    blocks: ['condition_happy_face', 'condition_sad_face', 'condition_kind_action'],
  },
  {
    category: '동작',
    blocks: ['action_heal_swallow', 'action_open_treasure', 'action_open_goblin'],
  },
];

interface HeungbuBlockEditorProps {
  onBlocksChange?: (blocks: Block[]) => void;
  onRun?: (blocks: Block[]) => void;
}

export function HeungbuBlockEditor({ onBlocksChange, onRun }: HeungbuBlockEditorProps) {
  const [workspaceBlocks, setWorkspaceBlocks] = useState<Block[]>([]);
  const [draggedBlock, setDraggedBlock] = useState<HeungbuBlockType | null>(null);

  const addBlock = (type: HeungbuBlockType) => {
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

  const handleDragStart = (type: HeungbuBlockType) => {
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

  return (
    <div className="flex gap-4 h-[500px]">
      {/* Palette */}
      <div className="w-52 bg-gray-100 rounded-lg p-4 overflow-y-auto">
        <h3 className="text-sm font-bold text-gray-700 mb-3">블록 팔레트</h3>
        {PALETTE_BLOCKS.map((category) => (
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
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate">{def.label}</span>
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
          <Button size="sm" onClick={handleRun} disabled={workspaceBlocks.length === 0}>
            <Play className="w-4 h-4 mr-1" />
            실행
          </Button>
        </div>

        {workspaceBlocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[380px] text-gray-400">
            <Plus className="w-12 h-12 mb-2" />
            <p className="text-sm">블록을 여기에 끌어다 놓으세요</p>
            <p className="text-xs mt-2">또는 클릭하여 추가</p>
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
                  <span className="text-xs opacity-60 mr-1">{index + 1}</span>
                  <Icon className="w-5 h-5" />
                  <span>{def.label}</span>
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/20 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
