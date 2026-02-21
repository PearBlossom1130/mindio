import { useEffect, useRef } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { MindMapNode as MindMapNodeType } from '../../types';
import { useMindMapStore } from '../../store/mindMapStore';
import { getContrastColor } from '../../utils/constants';
import { getNodeSide } from '../../utils/layout';

export function MindMapNode({
  id,
  data,
  selected,
}: NodeProps<MindMapNodeType>) {
  const { editingNodeId, setEditingNodeId, updateNodeData, edges, nodes } =
    useMindMapStore();
  const isEditing = editingNodeId === id;
  const inputRef = useRef<HTMLInputElement>(null);

  const side = getNodeSide(id, edges, nodes);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const textColor = getContrastColor(data.color);

  return (
    <div
      className="relative px-5 py-2.5 rounded-xl shadow-md transition-shadow duration-200"
      style={{
        backgroundColor: data.color,
        boxShadow: selected
          ? `0 0 0 2px ${data.color}88, 0 2px 10px ${data.color}30`
          : `0 2px 8px ${data.color}20`,
        fontSize: `${data.fontSize}px`,
      }}
      onDoubleClick={() => setEditingNodeId(id)}
    >
      <Handle
        type="target"
        position={side === 'right' ? Position.Left : Position.Right}
        className="!bg-white/50"
      />
      <Handle
        type="source"
        position={side === 'right' ? Position.Right : Position.Left}
        id="source"
        className="!bg-white/50"
      />
      {isEditing ? (
        <input
          ref={inputRef}
          value={data.label}
          onChange={(e) => updateNodeData(id, { label: e.target.value })}
          onBlur={() => setEditingNodeId(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === 'Escape')
              setEditingNodeId(null);
            e.stopPropagation();
          }}
          onMouseDown={(e) => e.stopPropagation()}
          className="bg-transparent font-semibold text-center outline-none w-full min-w-[60px]"
          style={{ color: textColor, fontSize: `${data.fontSize}px` }}
        />
      ) : (
        <span
          className="font-semibold whitespace-nowrap"
          style={{ color: textColor }}
        >
          {data.label}
        </span>
      )}
    </div>
  );
}
