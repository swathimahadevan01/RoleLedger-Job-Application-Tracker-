export type ActiveView = 'applications' | 'plan' | 'api';

interface NavbarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onJumpToSummary: () => void;
  onPrimaryAdd: () => void;
}

export function Navbar({
  activeView,
  onSelectView,
  onJumpToSummary,
  onPrimaryAdd,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectView('applications')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          RoleLedger
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectView('applications')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-t ${
              activeView === 'applications'
                ? 'border-blue-600 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Applications
          </button>
          <button
            type="button"
            onClick={onJumpToSummary}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-t"
          >
            Summary
          </button>
          <button
            type="button"
            onClick={() => onSelectView('plan')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-t ${
              activeView === 'plan'
                ? 'border-blue-600 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Build Plan
          </button>
          <button
            type="button"
            onClick={() => onSelectView('api')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-t ${
              activeView === 'api'
                ? 'border-blue-600 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            REST API
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAdd}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Add Application
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-5 px-4 pb-3 text-sm font-medium overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onSelectView('applications')}
          className={`whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors ${
            activeView === 'applications'
              ? 'border-blue-600 text-slate-900'
              : 'border-transparent text-slate-600'
          }`}
        >
          Applications
        </button>
        <button
          type="button"
          onClick={() => onSelectView('plan')}
          className={`whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors ${
            activeView === 'plan'
              ? 'border-blue-600 text-slate-900'
              : 'border-transparent text-slate-600'
          }`}
        >
          Build Plan
        </button>
        <button
          type="button"
          onClick={() => onSelectView('api')}
          className={`whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors ${
            activeView === 'api'
              ? 'border-blue-600 text-slate-900'
              : 'border-transparent text-slate-600'
          }`}
        >
          REST API
        </button>
      </nav>
    </header>
  );
}
