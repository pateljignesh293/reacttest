import { LogicGraph, LogicNode, LogicNodeId } from "../types/logicGraph";

export type LogicGraphAction =
  | { type: "ADD_CHILD_NODE"; parentId: LogicNodeId }
  | { type: "UPDATE_NODE_CONDITION"; nodeId: LogicNodeId; condition: string }
  | { type: "LINK_NODE"; sourceId: LogicNodeId; targetId: LogicNodeId }
  | { type: "UNLINK_NODE"; sourceId: LogicNodeId }
  | { type: "DELETE_NODE"; nodeId: LogicNodeId }
  | { type: "RESET" };

const createInitialGraph = (): LogicGraph => {
  const rootId: LogicNodeId = "root";
  const root: LogicNode = {
    id: rootId,
    label: "Root",
    condition: "Start",
    children: [],
    linkedTo: null,
  };

  return {
    nodes: {
      [rootId]: root,
    },
    rootId,
  };
};

const generateNodeId = (() => {
  let counter = 0;
  return () => `node-${++counter}`;
})();

export const logicGraphReducer = (
  state: LogicGraph | undefined,
  action: LogicGraphAction,
): LogicGraph => {
  if (!state) {
    return createInitialGraph();
  }

  switch (action.type) {
    case "ADD_CHILD_NODE": {
      const parent = state.nodes[action.parentId];
      if (!parent) return state;

      const newId = generateNodeId();
      const newNode: LogicNode = {
        id: newId,
        label: `Node ${newId}`,
        condition: "",
        children: [],
        linkedTo: null,
      };

      return {
        ...state,
        nodes: {
          ...state.nodes,
          [newId]: newNode,
          [parent.id]: {
            ...parent,
            children: [...parent.children, newId],
          },
        },
      };
    }

    case "UPDATE_NODE_CONDITION": {
      const node = state.nodes[action.nodeId];
      if (!node) return state;

      return {
        ...state,
        nodes: {
          ...state.nodes,
          [node.id]: {
            ...node,
            condition: action.condition,
          },
        },
      };
    }

    case "LINK_NODE": {
      const source = state.nodes[action.sourceId];
      const target = state.nodes[action.targetId];
      if (!source || !target) return state;
      if (source.id === target.id) return state;

      return {
        ...state,
        nodes: {
          ...state.nodes,
          [source.id]: {
            ...source,
            linkedTo: target.id,
          },
        },
      };
    }

    case "UNLINK_NODE": {
      const source = state.nodes[action.sourceId];
      if (!source) return state;

      return {
        ...state,
        nodes: {
          ...state.nodes,
          [source.id]: {
            ...source,
            linkedTo: null,
          },
        },
      };
    }

    case "DELETE_NODE": {
      const { nodeId } = action;
      if (nodeId === state.rootId) {
        return createInitialGraph();
      }

      if (!state.nodes[nodeId]) {
        return state;
      }

      const nodes = { ...state.nodes };

      const collectSubtree = (id: LogicNodeId, acc: Set<LogicNodeId>) => {
        acc.add(id);
        const node = nodes[id];
        if (!node) return;
        node.children.forEach((childId) => collectSubtree(childId, acc));
      };

      const toDelete = new Set<LogicNodeId>();
      collectSubtree(nodeId, toDelete);

      for (const id of Object.keys(nodes)) {
        const node = nodes[id];
        if (!node) continue;
        node.children = node.children.filter((childId) => !toDelete.has(childId));
        if (node.linkedTo && toDelete.has(node.linkedTo)) {
          node.linkedTo = null;
        }
      }

      for (const id of toDelete) {
        delete nodes[id];
      }

      return {
        ...state,
        nodes,
      };
    }

    case "RESET": {
      return createInitialGraph();
    }

    default:
      return state;
  }
};

export { createInitialGraph };
