import { LogicGraphProvider } from "./state/LogicGraphContext";
import { LogicRoot } from "./components/LogicRoot";

function App() {
  return (
    <LogicGraphProvider>
      <div className="min-h-screen flex flex-col">
        <header className="border-b bg-white">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                Logic Flow Mapper
              </h1>
              <p className="text-sm text-slate-500">
                Build nested if-then logic and detect cycles in real time.
              </p>
            </div>
          </div>
        </header>
        <main className="flex-1">
          <div className="max-w-5xl mx-auto px-4 py-6">
            <LogicRoot />
          </div>
        </main>
      </div>
    </LogicGraphProvider>
  );
}

export default App;
