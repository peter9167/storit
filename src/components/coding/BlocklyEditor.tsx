'use client';

import { useEffect, useRef, useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import { clsx } from 'clsx';
import type * as BlocklyType from 'blockly';
import { BlockNode } from '@/lib/blockly/SpriteEngine';

// Blockly는 dynamic import로 로드 (SSR 방지)
let Blockly: typeof BlocklyType = null as unknown as typeof BlocklyType;

interface BlocklyEditorProps {
  className?: string;
  onWorkspaceChange?: (xml: string, blockCount: number) => void;
  onBlocksChange?: (blocks: BlockNode[]) => void;
  initialXml?: string;
}

export interface BlocklyEditorRef {
  getBlocks: () => BlockNode[];
  clearWorkspace: () => void;
  getXml: () => string;
}

export const BlocklyEditor = forwardRef<BlocklyEditorRef, BlocklyEditorProps>(function BlocklyEditor({
  className,
  onWorkspaceChange,
  onBlocksChange,
  initialXml,
}, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<BlocklyType.WorkspaceSvg | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 블록 데이터를 BlockNode 형태로 추출
  const extractBlockNode = useCallback((block: BlocklyType.Block): BlockNode => {
    const node: BlockNode = {
      type: block.type,
      inputs: {},
    };

    // 입력값 및 필드값 추출
    block.inputList.forEach(input => {
      // 필드값 추출
      input.fieldRow.forEach(field => {
        if (field.name && field.getValue) {
          const value = field.getValue();
          // 숫자형 필드는 숫자로 변환
          if (field.name === 'STEPS' || field.name === 'DEGREES' ||
              field.name === 'TIMES' || field.name === 'SECONDS' ||
              field.name === 'NUM' || field.name === 'X' || field.name === 'Y' ||
              field.name === 'FROM' || field.name === 'TO' || field.name === 'VALUE') {
            node.inputs![field.name] = Number(value) || 0;
          } else {
            node.inputs![field.name] = value;
          }
        }
      });

      // 연결된 블록 추출
      if (input.connection) {
        const targetBlock = input.connection.targetBlock();
        if (targetBlock) {
          if (input.type === 1) { // Value input
            node.inputs![input.name] = extractBlockNode(targetBlock);
          } else if (input.type === 3) { // Statement input
            const children: BlockNode[] = [];
            let childBlock: BlocklyType.Block | null = targetBlock;
            while (childBlock) {
              children.push(extractBlockNode(childBlock));
              childBlock = childBlock.getNextBlock();
            }
            if (input.name === 'DO' || input.name === 'SUBSTACK') {
              node.children = children;
            } else if (input.name === 'ELSE' || input.name === 'SUBSTACK2') {
              node.elseChildren = children;
            } else {
              node.children = children;
            }
          }
        }
      }
    });

    return node;
  }, []);

  // 모든 블록 데이터 가져오기
  const getBlocks = useCallback((): BlockNode[] => {
    if (!workspaceRef.current) return [];

    const topBlocks = workspaceRef.current.getTopBlocks(true);
    const blocks: BlockNode[] = [];

    topBlocks.forEach(topBlock => {
      // 이벤트 블록 (event_start 등)을 찾아서 시작점으로 사용
      if (topBlock.type.startsWith('event_')) {
        const eventBlock = extractBlockNode(topBlock);

        // 이벤트 블록에 연결된 다음 블록들을 children으로 추가
        const nextBlocks: BlockNode[] = [];
        let nextBlock = topBlock.getNextBlock();
        while (nextBlock) {
          nextBlocks.push(extractBlockNode(nextBlock));
          nextBlock = nextBlock.getNextBlock();
        }

        if (nextBlocks.length > 0) {
          eventBlock.children = nextBlocks;
        }

        blocks.push(eventBlock);
      }
    });

    return blocks;
  }, [extractBlockNode]);

  // ref를 통해 외부에서 접근 가능한 메서드들
  useImperativeHandle(ref, () => ({
    getBlocks,
    clearWorkspace: () => {
      if (workspaceRef.current) {
        workspaceRef.current.clear();
      }
    },
    getXml: () => {
      if (!workspaceRef.current || !Blockly) return '';
      const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
      return Blockly.Xml.domToText(xml);
    },
  }), [getBlocks]);

  // Blockly 초기화
  useEffect(() => {
    let mounted = true;

    async function initBlockly() {
      try {
        // Dynamic import
        const BlocklyModule = await import('blockly');
        Blockly = BlocklyModule;

        // 커스텀 블록 정의
        const { defineCustomBlocks, TOOLBOX } = await import('@/lib/blockly/customBlocks');
        defineCustomBlocks();

        if (!mounted || !containerRef.current) return;

        // 이전 워크스페이스 정리
        if (workspaceRef.current) {
          workspaceRef.current.dispose();
        }

        // 워크스페이스 생성
        const workspace = Blockly.inject(containerRef.current, {
          toolbox: TOOLBOX,
          grid: {
            spacing: 20,
            length: 3,
            colour: '#ccc',
            snap: true,
          },
          zoom: {
            controls: true,
            wheel: true,
            startScale: 0.9,
            maxScale: 3,
            minScale: 0.3,
            scaleSpeed: 1.2,
          },
          trashcan: true,
          move: {
            scrollbars: true,
            drag: true,
            wheel: true,
          },
          sounds: false,
          renderer: 'zelos', // 스크래치 스타일 렌더러
          theme: Blockly.Theme.defineTheme('scratch', {
            name: 'scratch',
            base: Blockly.Themes.Classic,
            fontStyle: {
              family: 'Pretendard, -apple-system, sans-serif',
              weight: '500',
              size: 12,
            },
            startHats: true,
          }),
        });

        workspaceRef.current = workspace;

        // 초기 XML 로드
        if (initialXml) {
          try {
            const xml = Blockly.utils.xml.textToDom(initialXml);
            Blockly.Xml.domToWorkspace(xml, workspace);
          } catch (e) {
            console.error('Failed to load initial XML:', e);
          }
        }

        // 변경 이벤트 리스너
        workspace.addChangeListener((event: BlocklyType.Events.Abstract) => {
          if (
            event.type === Blockly.Events.BLOCK_MOVE ||
            event.type === Blockly.Events.BLOCK_CHANGE ||
            event.type === Blockly.Events.BLOCK_CREATE ||
            event.type === Blockly.Events.BLOCK_DELETE
          ) {
            const xml = Blockly.Xml.workspaceToDom(workspace);
            const xmlText = Blockly.Xml.domToText(xml);
            const blockCount = workspace.getAllBlocks(false).length;
            onWorkspaceChange?.(xmlText, blockCount);

            // 블록 데이터도 전달
            if (onBlocksChange) {
              const blocks = getBlocks();
              onBlocksChange(blocks);
            }
          }
        });

        setIsLoaded(true);
      } catch (e) {
        console.error('Failed to initialize Blockly:', e);
        setError('블록 에디터를 불러오는데 실패했습니다.');
      }
    }

    initBlockly();

    return () => {
      mounted = false;
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
        workspaceRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialXml]);

  // 리사이즈 처리
  useEffect(() => {
    const handleResize = () => {
      if (workspaceRef.current && Blockly) {
        Blockly.svgResize(workspaceRef.current);
      }
    };

    window.addEventListener('resize', handleResize);
    // 초기 리사이즈
    setTimeout(handleResize, 100);

    return () => window.removeEventListener('resize', handleResize);
  }, [isLoaded]);

  if (error) {
    return (
      <div className={clsx('flex items-center justify-center bg-slate-100 rounded-lg', className)}>
        <div className="text-center text-slate-500">
          <p className="text-lg mb-2">😢</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('relative', className)}>
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 rounded-lg z-10">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-slate-500">블록 에디터 로딩 중...</p>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className={clsx(
          'w-full h-full rounded-lg overflow-hidden',
          !isLoaded && 'opacity-0'
        )}
      />
    </div>
  );
});

// 외부에서 사용할 수 있도록 export
export default BlocklyEditor;
