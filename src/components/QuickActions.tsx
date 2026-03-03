interface QuickActionsProps {
  onCreateLog: () => void;
}

export function QuickActions({ onCreateLog }: QuickActionsProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onCreateLog}
        className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
      >
        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Create New Log
      </button>
    </div>
  );
}
