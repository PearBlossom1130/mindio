import {
  Plus,
  GitBranch,
  Trash2,
  LayoutDashboard,
  Undo2,
  Redo2,
  Save,
  FolderOpen,
  Image,
  FileDown,
  Sun,
  Moon,
  FilePlus,
} from 'lucide-react';
import { useMindMapStore } from '../store/mindMapStore';
import { useAutoLayout } from '../hooks/useAutoLayout';
import { useExport } from '../hooks/useExport';
import { useFileOperations } from '../hooks/useFileOperations';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useMemo } from 'react';

function ToolButton({
  icon: Icon,
  label,
  shortcut,
  onClick,
  disabled = false,
  danger = false,
}: {
  icon: React.ElementType;
  label: string;
  shortcut?: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  const tooltip = shortcut ? `${label} (${shortcut})` : label;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={tooltip}
      className={`
        flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium
        transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed
        ${
          danger
            ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40'
            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700/60'
        }
      `}
    >
      <Icon size={16} />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}

function Divider() {
  return (
    <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
  );
}

export function Toolbar() {
  const {
    selectedNodeId,
    addChildNode,
    addSiblingNode,
    deleteNode,
    undo,
    redo,
    past,
    future,
    toggleDarkMode,
    darkMode,
    resetMindMap,
    edges,
  } = useMindMapStore();

  const { applyLayout } = useAutoLayout();
  const { exportToPNG, exportToJSON } = useExport();
  const { saveToFile, loadFromFile } = useFileOperations();

  const handlers = useMemo(
    () => ({
      onExportPNG: exportToPNG,
      onSaveFile: saveToFile,
      onAutoLayout: applyLayout,
    }),
    [exportToPNG, saveToFile, applyLayout],
  );

  useKeyboardShortcuts(handlers);

  const isRoot = selectedNodeId === 'root';
  const hasParent = selectedNodeId
    ? edges.some((e) => e.target === selectedNodeId)
    : false;

  return (
    <div className="flex items-center gap-1 px-4 py-2 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm z-10">
      <div className="flex items-center gap-2 mr-4">
        <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
          <span className="text-white font-bold text-xs">M</span>
        </div>
        <span className="font-bold text-slate-800 dark:text-white text-lg tracking-tight">
          Mindio
        </span>
      </div>

      <Divider />

      <ToolButton icon={FilePlus} label="새 맵" onClick={resetMindMap} />

      <Divider />

      <ToolButton
        icon={Plus}
        label="하위 추가"
        shortcut="Tab"
        onClick={() => selectedNodeId && addChildNode(selectedNodeId)}
        disabled={!selectedNodeId}
      />
      <ToolButton
        icon={GitBranch}
        label="형제 추가"
        shortcut="Enter"
        onClick={() => selectedNodeId && addSiblingNode(selectedNodeId)}
        disabled={!selectedNodeId || isRoot || !hasParent}
      />
      <ToolButton
        icon={Trash2}
        label="삭제"
        shortcut="Delete"
        onClick={() => selectedNodeId && deleteNode(selectedNodeId)}
        disabled={!selectedNodeId || isRoot}
        danger
      />
      <ToolButton
        icon={LayoutDashboard}
        label="정렬"
        shortcut="Ctrl+L"
        onClick={applyLayout}
      />

      <Divider />

      <ToolButton
        icon={Undo2}
        label="실행 취소"
        shortcut="Ctrl+Z"
        onClick={undo}
        disabled={past.length === 0}
      />
      <ToolButton
        icon={Redo2}
        label="다시 실행"
        shortcut="Ctrl+Y"
        onClick={redo}
        disabled={future.length === 0}
      />

      <Divider />

      <ToolButton icon={Save} label="저장" shortcut="Ctrl+S" onClick={saveToFile} />
      <ToolButton icon={FolderOpen} label="열기" onClick={loadFromFile} />

      <Divider />

      <ToolButton icon={Image} label="PNG" shortcut="Ctrl+E" onClick={exportToPNG} />
      <ToolButton icon={FileDown} label="JSON" onClick={exportToJSON} />

      <div className="flex-1" />

      <button
        onClick={toggleDarkMode}
        title={darkMode ? '라이트 모드' : '다크 모드'}
        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700/60 transition-colors"
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </div>
  );
}
