# Logic Flow Mapper

Logic Flow Mapper is a small React + TypeScript application for building nested if-then logic trees, linking nodes, and detecting invalid logic loops in real time using DFS-based graph traversal.

## Demo

Live demo on Netlify: https://699da14f021b99441259a79b--shiny-quokka-c45ce1.netlify.app/

GitHub repository: https://github.com/pateljignesh293/reacttest

## Tech Stack

- React 18 + TypeScript
- Vite for bundling/dev server
- Tailwind CSS for styling

## Data Model

The core of the app is a **normalized graph** rather than a purely nested tree:

- `LogicNode`:
  - `id: string`
  - `label: string`
  - `condition: string`
  - `children: LogicNodeId[]` — hierarchical child relationships
  - `linkedTo?: LogicNodeId | null` — optional non-linear link to another node
- `LogicGraph`:
  - `nodes: Record<LogicNodeId, LogicNode>`
  - `rootId: LogicNodeId`

**Why normalized instead of nested?**

- Updating deeply nested nodes is O(1) for lookup and localized cloning rather than walking the entire tree.
- Links between arbitrary nodes (non-parent/child) are simple edges instead of special cases.
- Graph algorithms (like DFS for cycle detection) can work directly on adjacency derived from `nodes`.

The UI renders a tree view starting from `rootId`, but the underlying structure stays normalized for efficient state updates.

## Cycle Detection

Cycle detection is implemented in `src/utils/cycleDetection.ts` using depth-first search:

1. Build neighbors for each node:
   - All `children` edges.
   - The optional `linkedTo` edge.
2. Run DFS from every unvisited node, tracking:
   - `visited` set (nodes explored at least once).
   - `stack` set (nodes in the current recursion stack).
   - `path` list (to reconstruct cycles when we see a back edge).
3. When DFS encounters a neighbor that is already in `stack`, it has found a **back edge**, which means a cycle.
4. The algorithm reconstructs the cycle path, collects all node IDs and edges that participate in at least one cycle, and returns:
   - `hasCycle: boolean`
   - `cycleNodeIds: Set<LogicNodeId>`
   - `cycleEdges: { from: LogicNodeId; to: LogicNodeId }[]`

Complexity is **O(V + E)** per run, where V is the number of nodes and E is the number of edges (children + links). The result is recomputed whenever the graph changes.

The React layer uses this to:

- Disable the **Simulate Logic** button when `hasCycle` is true.
- Visually highlight any node whose `id` is in `cycleNodeIds`.

## Edge Case Handling

- **Node deletion**:
  - Deleting a node removes its entire subtree (all descendants) from the graph.
  - Parents drop deleted nodes from their `children` arrays.
  - Any `linkedTo` fields that point into the deleted subtree are cleared to `null`.
  - Deleting the root resets the graph to a fresh single-root state.
- **Self-linking**:
  - The reducer ignores attempts to link a node to itself to avoid obvious trivial cycles.
- **Moving nodes**:
  - Explicit node movement is not exposed in the UI for this version; structural changes are via add/delete and links. Cycles arising from links are detected via DFS.

## UI & Interaction

Key components:

- `LogicGraphProvider` (`src/state/LogicGraphContext.tsx`):
  - Holds the `LogicGraph` state via `useReducer`.
  - Recomputes cycle information on each change with `detectCycles`.
  - Exposes `{ graph, dispatch, hasCycle, cycleNodeIds }` to children.
- `LogicNodeView` (`src/components/LogicNodeView.tsx`):
  - Recursively renders nodes from a given `nodeId`.
  - Each node shows:
    - Condition text input.
    - Add Child, Link, Unlink, and Delete (except for root) actions.
  - Highlights nodes involved in cycles using Tailwind error styles.
  - Renders children as an indented column with a left border.
- `LogicRoot` (`src/components/LogicRoot.tsx`):
  - Shows global validation status (valid / invalid logic loop).
  - Renders the root node.
  - Provides the **Simulate Logic** button which is disabled when there is a cycle.

## Running the App

```bash
npm install
npm run dev
```

Then open the printed local URL (e.g. `http://localhost:5173`) in your browser.

## Simulate Logic

For this assessment, the **Simulate Logic** button:

- Is **enabled only when the graph has no cycles**.
- Logs the current `LogicGraph` to the browser console as a placeholder for an execution engine.

This keeps the focus on correctness of the recursive UI and validation rather than full evaluation semantics.
