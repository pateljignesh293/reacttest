import { memo, useMemo, useState } from "react";
import { useLogicGraph } from "../state/LogicGraphContext";
import { LogicNodeId } from "../types/logicGraph";

interface LogicNodeViewProps {
  nodeId: LogicNodeId;
}

export const LogicNodeView = memo(function LogicNodeView(
  props: LogicNodeViewProps,
) {
  const { nodeId } = props;
  const { graph, dispatch, cycleNodeIds } = useLogicGraph();
  const node = graph.nodes[nodeId];

  const [isLinking, setIsLinking] = useState(false);

  const isInCycle = cycleNodeIds.has(nodeId);

  const availableLinkTargets = useMemo(
    () =>
      Object.values(graph.nodes).filter(
        (candidate) => candidate.id !== nodeId,
      ),
    [graph.nodes, nodeId],
  );

  if (!node) return null;

  const handleConditionChange = (value: string) => {
    dispatch({
      type: "UPDATE_NODE_CONDITION",
      nodeId,
      condition: value,
    });
  };

  const handleAddChild = () => {
    dispatch({ type: "ADD_CHILD_NODE", parentId: nodeId });
  };

  const handleDelete = () => {
    dispatch({ type: "DELETE_NODE", nodeId });
  };

  const handleLinkChange = (targetId: string) => {
    if (!targetId) {
      dispatch({ type: "UNLINK_NODE", sourceId: nodeId });
      setIsLinking(false);
      return;
    }
    dispatch({ type: "LINK_NODE", sourceId: nodeId, targetId });
    setIsLinking(false);
  };

  const handleUnlink = () => {
    dispatch({ type: "UNLINK_NODE", sourceId: nodeId });
  };

  return (
    <div
      className={`border rounded-lg p-4 bg-white shadow-sm space-y-3 ${
        isInCycle ? "border-red-500 bg-red-50" : "border-slate-200"
      }`}
    >
      <div className="flex items-start gap-2">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">{node.id}</span>
            {isInCycle && (
              <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                In cycle
              </span>
            )}
          </div>
          <input
            className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="If condition..."
            value={node.condition}
            onChange={(e) => handleConditionChange(e.target.value)}
          />
          {node.linkedTo && (
            <div className="text-xs text-indigo-700 flex items-center gap-2">
              <span>Links to:</span>
              <span className="font-mono">{node.linkedTo}</span>
              <button
                type="button"
                onClick={handleUnlink}
                className="text-[11px] rounded border border-indigo-200 px-1.5 py-0.5 hover:bg-indigo-50"
              >
                Unlink
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={handleAddChild}
            className="rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white hover:bg-slate-800"
          >
            + Child
          </button>
          <button
            type="button"
            onClick={() => setIsLinking((prev) => !prev)}
            className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Link
          </button>
          {nodeId !== graph.rootId && (
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-md border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {isLinking && (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-600">Link to node:</span>
          <select
            className="rounded-md border border-slate-300 px-2 py-1 text-xs"
            value={node.linkedTo ?? ""}
            onChange={(e) => handleLinkChange(e.target.value)}
          >
            <option value="">None</option>
            {availableLinkTargets.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.id} ({candidate.condition || "no condition"})
              </option>
            ))}
          </select>
        </div>
      )}

      {node.children.length > 0 && (
        <div className="mt-3 border-l border-slate-200 pl-4 space-y-3">
          {node.children.map((childId) => (
            <LogicNodeView key={childId} nodeId={childId} />
          ))}
        </div>
      )}
    </div>
  );
});

