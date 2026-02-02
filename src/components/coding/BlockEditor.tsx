'use client';

import { useEffect, useRef, useState } from 'react';

interface BlockEditorProps {
  onWorkspaceChange?: (xml: string) => void;
  initialXml?: string;
}

// Scratch-blocks 툴박스 정의
const TOOLBOX_XML = `
<xml id="toolbox" style="display: none">
  <category name="이벤트" colour="#FFD500">
    <block type="event_whenflagclicked"></block>
    <block type="event_whenkeypressed"></block>
  </category>
  <category name="제어" colour="#FFAB19">
    <block type="control_if"></block>
    <block type="control_if_else"></block>
    <block type="control_wait">
      <value name="DURATION">
        <shadow type="math_positive_number">
          <field name="NUM">1</field>
        </shadow>
      </value>
    </block>
    <block type="control_repeat">
      <value name="TIMES">
        <shadow type="math_whole_number">
          <field name="NUM">10</field>
        </shadow>
      </value>
    </block>
  </category>
  <category name="감지" colour="#4CBFE6">
    <block type="sensing_loudness"></block>
    <block type="sensing_keypressed"></block>
  </category>
  <category name="동작" colour="#4C97FF">
    <block type="motion_movesteps">
      <value name="STEPS">
        <shadow type="math_number">
          <field name="NUM">10</field>
        </shadow>
      </value>
    </block>
    <block type="motion_gotoxy">
      <value name="X">
        <shadow type="math_number">
          <field name="NUM">0</field>
        </shadow>
      </value>
      <value name="Y">
        <shadow type="math_number">
          <field name="NUM">0</field>
        </shadow>
      </value>
    </block>
  </category>
  <category name="형태" colour="#9966FF">
    <block type="looks_say">
      <value name="MESSAGE">
        <shadow type="text">
          <field name="TEXT">안녕!</field>
        </shadow>
      </value>
    </block>
    <block type="looks_show"></block>
    <block type="looks_hide"></block>
  </category>
  <category name="소리" colour="#CF63CF">
    <block type="sound_play"></block>
  </category>
</xml>
`;

export function BlockEditor({ onWorkspaceChange, initialXml }: BlockEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<unknown>(null);
  const onWorkspaceChangeRef = useRef(onWorkspaceChange);
  const initialXmlRef = useRef(initialXml);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refs 업데이트
  onWorkspaceChangeRef.current = onWorkspaceChange;
  initialXmlRef.current = initialXml;

  useEffect(() => {
    let isMounted = true;

    const loadScratchBlocks = async () => {
      try {
        // 동적으로 scratch-blocks 로드
        const Blockly = await import('scratch-blocks');

        if (!isMounted || !containerRef.current) return;

        // 워크스페이스 생성
        const workspace = Blockly.inject(containerRef.current, {
          toolbox: TOOLBOX_XML,
          scrollbars: true,
          trashcan: true,
          sounds: false,
          zoom: {
            controls: true,
            wheel: true,
            startScale: 0.75,
            maxScale: 3,
            minScale: 0.3,
            scaleSpeed: 1.2,
          },
          grid: {
            spacing: 40,
            length: 2,
            colour: '#ccc',
            snap: true,
          },
        });

        workspaceRef.current = workspace;

        // 초기 XML 로드
        if (initialXmlRef.current) {
          Blockly.Xml.domToWorkspace(
            Blockly.Xml.textToDom(initialXmlRef.current),
            workspace
          );
        }

        // 변경 이벤트 리스너
        workspace.addChangeListener(() => {
          if (onWorkspaceChangeRef.current) {
            const xml = Blockly.Xml.domToText(
              Blockly.Xml.workspaceToDom(workspace)
            );
            onWorkspaceChangeRef.current(xml);
          }
        });

        setIsLoading(false);
      } catch (err) {
        console.error('Failed to load scratch-blocks:', err);
        setError('블록 에디터를 로드하는데 실패했습니다.');
        setIsLoading(false);
      }
    };

    loadScratchBlocks();

    return () => {
      isMounted = false;
      if (workspaceRef.current) {
        (workspaceRef.current as { dispose: () => void }).dispose();
      }
    };
  }, []);

  if (error) {
    return (
      <div className="w-full h-[500px] bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-2">{error}</p>
          <p className="text-gray-500 text-sm">
            대신 간단한 블록 인터페이스를 사용합니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center z-10">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
            <p className="text-gray-600">블록 에디터 로딩 중...</p>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className="w-full h-[500px] rounded-lg overflow-hidden border border-gray-200"
      />
    </div>
  );
}
