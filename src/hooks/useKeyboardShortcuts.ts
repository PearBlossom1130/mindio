import { useEffect } from 'react';
import { useMindMapStore } from '../store/mindMapStore';

interface ShortcutHandlers {
  onExportPNG: () => void;
  onSaveFile: () => void;
  onAutoLayout: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const {
    selectedNodeId,
    editingNodeId,
    addChildNode,
    addSiblingNode,
    deleteNode,
    setEditingNodeId,
    undo,
    redo,
  } = useMindMapStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingNodeId) return;

      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl && e.key === 'z') {
        e.preventDefault();
        undo();
        return;
      }
      if (isCtrl && e.key === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (isCtrl && e.key === 's') {
        e.preventDefault();
        handlers.onSaveFile();
        return;
      }
      if (isCtrl && e.key === 'e') {
        e.preventDefault();
        handlers.onExportPNG();
        return;
      }
      if (isCtrl && e.key === 'l') {
        e.preventDefault();
        handlers.onAutoLayout();
        return;
      }

      if (!selectedNodeId) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        addChildNode(selectedNodeId);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        addSiblingNode(selectedNodeId);
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteNode(selectedNodeId);
        return;
      }
      if (e.key === 'F2') {
        e.preventDefault();
        setEditingNodeId(selectedNodeId);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedNodeId,
    editingNodeId,
    addChildNode,
    addSiblingNode,
    deleteNode,
    setEditingNodeId,
    undo,
    redo,
    handlers,
  ]);
}
