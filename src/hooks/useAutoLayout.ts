import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useMindMapStore } from '../store/mindMapStore';
import { calculateTreeLayout } from '../utils/layout';

export function useAutoLayout() {
  const { nodes, edges, pushHistory, updateNodePositions } =
    useMindMapStore();
  const { fitView } = useReactFlow();

  const applyLayout = useCallback(() => {
    pushHistory();
    const positions = calculateTreeLayout(nodes, edges);
    updateNodePositions(positions);
    requestAnimationFrame(() => {
      fitView({ padding: 0.3, duration: 400, maxZoom: 1.2 });
    });
  }, [nodes, edges, pushHistory, updateNodePositions, fitView]);

  return { applyLayout };
}
