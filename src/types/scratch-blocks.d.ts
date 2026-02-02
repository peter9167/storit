declare module 'scratch-blocks' {
  interface WorkspaceOptions {
    toolbox?: string | Element;
    scrollbars?: boolean;
    trashcan?: boolean;
    sounds?: boolean;
    zoom?: {
      controls?: boolean;
      wheel?: boolean;
      startScale?: number;
      maxScale?: number;
      minScale?: number;
      scaleSpeed?: number;
    };
    grid?: {
      spacing?: number;
      length?: number;
      colour?: string;
      snap?: boolean;
    };
  }

  interface Workspace {
    dispose(): void;
    addChangeListener(callback: () => void): void;
  }

  export function inject(container: Element, options?: WorkspaceOptions): Workspace;

  export namespace Xml {
    function domToWorkspace(dom: Element, workspace: Workspace): void;
    function textToDom(text: string): Element;
    function workspaceToDom(workspace: Workspace): Element;
    function domToText(dom: Element): string;
  }
}
