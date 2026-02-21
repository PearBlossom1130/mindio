import { useEffect, useRef } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { MindMapNode } from '../../types';
import { useMindMapStore } from '../../store/mindMapStore';
import { getContrastColor } from '../../utils/constants';

export function RootNode({ id, data, selected }: NodeProps<MindMapNode>) {
  const { editingNodeId, setEditingNodeId, updateNodeData } =
    useMindMapStore();
  const isEditing = editingNodeId === id;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const textColor = getContrastColor(data.color);

  return (
    <div
      className="relative px-8 py-4 rounded-full shadow-lg transition-shadow duration-200"
      style={{
        backgroundColor: data.color,
        boxShadow: selected
          ? `0 0 0 3px ${data.color}66, 0 4px 14px ${data.color}40`
          : `0 4px 14px ${data.color}30`,
        fontSize: `${data.fontSize}px`,
      }}
      onDoubleClick={() => setEditingNodeId(id)}
    >
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!bg-white/50"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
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
          className="bg-transparent font-bold text-center outline-none w-full min-w-[80px]"
          style={{ color: textColor, fontSize: `${data.fontSize}px` }}
        />
      ) : (
        <span className="font-bold whitespace-nowrap" style={{ color: textColor }}>
          {data.label}
        </span>
      )}
    </div>
  );
}
