import { useCallback, useEffect, useRef } from 'react';
import { useMindMapStore } from '../store/mindMapStore';
import { STORAGE_KEY } from '../utils/constants';

export function useFileOperations() {
  const { nodes, edges, loadMindMap } = useMindMapStore();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges }));
      } catch {
        /* quota exceeded */
      }
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [nodes, edges]);

  const saveToFile = useCallback(() => {
    const data = JSON.stringify({ nodes, edges, version: 1 }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `mindmap-${Date.now()}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges]);

  const loadFromFile = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (data.nodes && data.edges !== undefined) {
            loadMindMap(data);
          }
        } catch {
          alert('유효하지 않은 파일입니다.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [loadMindMap]);

  return { saveToFile, loadFromFile };
}
