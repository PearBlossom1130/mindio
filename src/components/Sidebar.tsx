import { useMindMapStore } from '../store/mindMapStore';
import { NODE_COLORS } from '../utils/constants';
import { Palette, Type, Trash2, Plus, GitBranch } from 'lucide-react';

export function Sidebar() {
  const {
    selectedNodeId,
    nodes,
    edges,
    updateNodeData,
    deleteNode,
    addChildNode,
    addSiblingNode,
    pushHistory,
  } = useMindMapStore();

  const selectedNode = selectedNodeId
    ? nodes.find((n) => n.id === selectedNodeId)
    : null;

  if (!selectedNode) {
    return (
      <div className="w-64 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 flex flex-col items-center justify-center text-center shrink-0">
        <div className="text-slate-400 dark:text-slate-500 text-sm">
          <p className="font-medium mb-1">노드를 선택하세요</p>
          <p className="text-xs leading-relaxed">
            노드를 클릭하면 여기서
            <br />
            속성을 편집할 수 있습니다
          </p>
        </div>
      </div>
    );
  }

  const { data } = selectedNode;
  const isRoot = selectedNode.type === 'root';
  const hasParent = edges.some((e) => e.target === selectedNode.id);
  const childCount = edges.filter(
    (e) => e.source === selectedNode.id,
  ).length;

  return (
    <div className="w-64 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 overflow-y-auto shrink-0">
      <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">
        노드 속성
      </h3>

      <div className="space-y-5">
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">
            <Type size={14} />
            텍스트
          </label>
          <input
            type="text"
            value={data.label}
            onChange={(e) =>
              updateNodeData(selectedNode.id, { label: e.target.value })
            }
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">
            <Palette size={14} />
            색상
          </label>
          <div className="grid grid-cols-5 gap-2 mb-2">
            {NODE_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => {
                  pushHistory();
                  updateNodeData(selectedNode.id, { color });
                }}
                className="w-8 h-8 rounded-lg transition-transform hover:scale-110"
                style={{
                  backgroundColor: color,
                  boxShadow:
                    data.color === color
                      ? `0 0 0 2px white, 0 0 0 4px ${color}`
                      : 'none',
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <input
              type="color"
              value={data.color}
              onChange={(e) => {
                updateNodeData(selectedNode.id, { color: e.target.value });
              }}
              onFocus={() => pushHistory()}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0"
            />
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              {data.color}
            </span>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">
            <Type size={14} />
            글자 크기: {data.fontSize}px
          </label>
          <input
            type="range"
            min={10}
            max={28}
            value={data.fontSize}
            onChange={(e) =>
              updateNodeData(selectedNode.id, {
                fontSize: Number(e.target.value),
              })
            }
            onMouseDown={() => pushHistory()}
            className="w-full accent-indigo-500"
          />
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            하위 노드: {childCount}개
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => addChildNode(selectedNode.id)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-sm font-medium hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition-colors"
            >
              <Plus size={14} />
              하위 추가
            </button>
            {!isRoot && hasParent && (
              <button
                onClick={() => addSiblingNode(selectedNode.id)}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
              >
                <GitBranch size={14} />
                형제 추가
              </button>
            )}
          </div>
          {!isRoot && (
            <button
              onClick={() => deleteNode(selectedNode.id)}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-sm font-medium hover:bg-red-100 dark:hover:bg-red-950/50 transition-colors"
            >
              <Trash2 size={14} />
              삭제
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
