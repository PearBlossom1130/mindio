import { useCallback } from 'react';
import { toPng } from 'html-to-image';
import { useMindMapStore } from '../store/mindMapStore';

export function useExport() {
  const exportToPNG = useCallback(async () => {
    const flowEl = document.querySelector(
      '.react-flow__viewport',
    ) as HTMLElement;
    if (!flowEl) return;

    const dataUrl = await toPng(flowEl, {
      backgroundColor: '#ffffff',
      quality: 1,
      pixelRatio: 2,
    });

    const link = document.createElement('a');
    link.download = `mindmap-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const exportToJSON = useCallback(() => {
    const { nodes, edges } = useMindMapStore.getState();
    const data = JSON.stringify({ nodes, edges, version: 1 }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `mindmap-${Date.now()}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  return { exportToPNG, exportToJSON };
}
