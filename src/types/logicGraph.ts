export type LogicNodeId = string;

export interface LogicNode {
  id: LogicNodeId;
  label: string;
  condition: string;
  children: LogicNodeId[];
  /**
   * Optional explicit link to another node in the graph.
   * This models non-hierarchical jumps in the logic flow.
   */
  linkedTo?: LogicNodeId | null;
}

export interface LogicGraph {
  nodes: Record<LogicNodeId, LogicNode>;
  rootId: LogicNodeId;
}

export interface LogicCycleEdge {
  from: LogicNodeId;
  to: LogicNodeId;
}

export interface LogicCycleResult {
  hasCycle: boolean;
  cycleNodeIds: Set<LogicNodeId>;
  cycleEdges: LogicCycleEdge[];
}
