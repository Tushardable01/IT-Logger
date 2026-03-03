interface FilterTabsProps {
  activeFilter: string;
  onFilterChange: (filter: "all" | "attention" | "open" | "resolved") => void;
  attentionCount: number;
}

export function FilterTabs({ activeFilter, onFilterChange, attentionCount }: FilterTabsProps) {
  const tabs = [
    { id: "all", label: "All Logs", count: null, icon: "📊" },
    { id: "attention", label: "Need Attention", count: attentionCount, icon: "🚨" },
    { id: "open", label: "Open", count: null, icon: "🔓" },
    { id: "resolved", label: "Resolved", count: null, icon: "✅" },
  ];

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-200/50 p-2">
      <nav className="flex space-x-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onFilterChange(tab.id as any)}
            className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              activeFilter === tab.id
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                : "text-gray-600 hover:text-gray-900 hover:bg-white/80"
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            {tab.label}
            {tab.count !== null && tab.count > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeFilter === tab.id
                  ? "bg-white/20 text-white"
                  : tab.id === "attention" 
                    ? "bg-red-100 text-red-600" 
                    : "bg-gray-100 text-gray-600"
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
