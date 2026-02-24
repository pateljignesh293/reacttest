import {
  PropsWithChildren,
  createContext,
  useContext,
  useMemo,
  useReducer,
} from "react";
import { LogicGraph } from "../types/logicGraph";
import { detectCycles } from "../utils/cycleDetection";
import {
  LogicGraphAction,
  createInitialGraph,
  logicGraphReducer,
} from "./logicGraphReducer";

interface LogicGraphContextValue {
  graph: LogicGraph;
  dispatch: (action: LogicGraphAction) => void;
  hasCycle: boolean;
  cycleNodeIds: Set<string>;
}

const LogicGraphContext = createContext<LogicGraphContextValue | undefined>(
  undefined,
);

export const LogicGraphProvider = ({ children }: PropsWithChildren) => {
  const [graph, dispatch] = useReducer(logicGraphReducer, undefined, () =>
    createInitialGraph(),
  );

  const { hasCycle, cycleNodeIds } = useMemo(
    () => detectCycles(graph),
    [graph],
  );

  const value: LogicGraphContextValue = {
    graph,
    dispatch,
    hasCycle,
    cycleNodeIds,
  };

  return (
    <LogicGraphContext.Provider value={value}>
      {children}
    </LogicGraphContext.Provider>
  );
};

export const useLogicGraph = (): LogicGraphContextValue => {
  const ctx = useContext(LogicGraphContext);
  if (!ctx) {
    throw new Error("useLogicGraph must be used within LogicGraphProvider");
  }
  return ctx;
};
