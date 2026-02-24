import {
  LogicCycleEdge,
  LogicCycleResult,
  LogicGraph,
  LogicNodeId,
} from "../types/logicGraph";

export const detectCycles = (graph: LogicGraph): LogicCycleResult => {
  const visited = new Set<LogicNodeId>();
  const stack = new Set<LogicNodeId>();
  const cycleNodeIds = new Set<LogicNodeId>();
  const cycleEdges: LogicCycleEdge[] = [];

  const getNeighbors = (id: LogicNodeId): LogicNodeId[] => {
    const node = graph.nodes[id];
    if (!node) return [];
    const neighbors = [...node.children];
    if (node.linkedTo) {
      neighbors.push(node.linkedTo);
    }
    return neighbors;
  };

  const dfs = (id: LogicNodeId, path: LogicNodeId[]) => {
    if (stack.has(id)) {
      const cycleStartIndex = path.indexOf(id);
      const cyclePath = path.slice(cycleStartIndex);
      cyclePath.push(id);

      for (let i = 0; i < cyclePath.length - 1; i += 1) {
        const from = cyclePath[i]!;
        const to = cyclePath[i + 1]!;
        cycleNodeIds.add(from);
        cycleNodeIds.add(to);
        cycleEdges.push({ from, to });
      }

      return;
    }

    if (visited.has(id)) return;

    visited.add(id);
    stack.add(id);
    const neighbors = getNeighbors(id);
    for (const neighbor of neighbors) {
      dfs(neighbor, [...path, id]);
    }
    stack.delete(id);
  };

  Object.keys(graph.nodes).forEach((id) => {
    if (!visited.has(id)) {
      dfs(id, []);
    }
  });

  return {
    hasCycle: cycleNodeIds.size > 0,
    cycleNodeIds,
    cycleEdges,
  };
};
