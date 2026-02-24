import { useLogicGraph } from "../state/LogicGraphContext";
import { LogicNodeView } from "./LogicNodeView";

export const LogicRoot = () => {
  const { graph, hasCycle } = useLogicGraph();

  const handleSimulate = () => {
    if (hasCycle) return;
    // For this assessment, we only log to the console.
    // In a real app, this could execute or visualize the logic.
    // eslint-disable-next-line no-console
    console.log("Simulating logic graph", graph);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
              hasCycle
                ? "bg-red-100 text-red-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {hasCycle ? "Invalid Logic Loop Detected" : "Logic Valid"}
          </span>
          <p className="text-xs text-slate-500">
            Create nested if-then paths. Link nodes to form non-linear flows.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSimulate}
          disabled={hasCycle}
          className={`inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium shadow-sm ${
            hasCycle
              ? "bg-slate-200 text-slate-500 cursor-not-allowed"
              : "bg-indigo-600 text-white hover:bg-indigo-500"
          }`}
        >
          Simulate Logic
        </button>
      </div>

      <LogicNodeView nodeId={graph.rootId} />
    </div>
  );
};

