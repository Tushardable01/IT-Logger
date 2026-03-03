import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { LogCard } from "./LogCard";
import { CreateLogModal } from "./CreateLogModal";
import { EditLogModal } from "./EditLogModal";
import { FilterTabs } from "./FilterTabs";
import { SearchBar } from "./SearchBar";
import { StatsCards } from "./StatsCards";
import { QuickActions } from "./QuickActions";
import { toast } from "sonner";
import type { Id } from "../../convex/_generated/dataModel";

type FilterType = "all" | "attention" | "open" | "resolved";

export function ITLogger() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<Id<"logs"> | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const allLogs = useQuery(api.logs.getAllLogs);
  const attentionLogs = useQuery(api.logs.getAttentionLogs);
  const openLogs = useQuery(api.logs.getLogsByStatus, { status: "open" });
  const resolvedLogs = useQuery(api.logs.getLogsByStatus, { status: "resolved" });
  
  const searchResults = useQuery(
    api.logs.searchLogs,
    searchTerm.trim() ? { searchTerm: searchTerm.trim() } : "skip"
  );

  const deleteLog = useMutation(api.logs.deleteLog);
  const toggleAttention = useMutation(api.logs.toggleAttention);

  // Reset to "all" filter when searching
  useEffect(() => {
    if (searchTerm.trim()) {
      setIsSearching(true);
      setActiveFilter("all");
    } else {
      setIsSearching(false);
    }
  }, [searchTerm]);

  const getFilteredLogs = () => {
    // If searching, return search results
    if (isSearching && searchTerm.trim()) {
      return searchResults || [];
    }

    // Otherwise, return filtered logs based on active filter
    switch (activeFilter) {
      case "attention":
        return attentionLogs || [];
      case "open":
        return openLogs || [];
      case "resolved":
        return resolvedLogs || [];
      default:
        return allLogs || [];
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  const handleDeleteLog = async (id: Id<"logs">) => {
    try {
      await deleteLog({ id });
      toast.success("Log deleted successfully");
    } catch (error) {
      toast.error("Failed to delete log");
    }
  };

  const handleToggleAttention = async (id: Id<"logs">) => {
    try {
      await toggleAttention({ id });
      toast.success("Attention status updated");
    } catch (error) {
      toast.error("Failed to update attention status");
    }
  };

  const filteredLogs = getFilteredLogs();
  const attentionCount = attentionLogs?.length || 0;

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-gray-200/50">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard Overview
            </h1>
            <p className="text-gray-600 text-lg">
              Monitor and manage your IT infrastructure efficiently
            </p>
          </div>
          <div className="flex items-center gap-4">
            <QuickActions onCreateLog={() => setIsCreateModalOpen(true)} />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards
        totalLogs={allLogs?.length || 0}
        attentionCount={attentionCount}
        openCount={openLogs?.length || 0}
        resolvedCount={resolvedLogs?.length || 0}
      />

      {/* Search Controls */}
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
        <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
          <div className="flex-1 max-w-md">
            <SearchBar
              onSearch={handleSearch}
              placeholder="Search logs, technicians, categories..."
            />
            {isSearching && searchTerm && (
              <p className="text-sm text-gray-600 mt-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                {filteredLogs.length} result{filteredLogs.length !== 1 ? 's' : ''} for "{searchTerm}"
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-600 bg-gray-100 px-4 py-2 rounded-lg">
              <span className="font-medium">{filteredLogs.length}</span> logs displayed
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs - Hide when searching */}
      {!isSearching && (
        <FilterTabs
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          attentionCount={attentionCount}
        />
      )}

      {/* Logs List */}
      <div className="space-y-6">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-16 bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-200/50">
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {isSearching ? "No search results found" : "No logs found"}
                </h3>
                <p className="text-gray-600">
                  {isSearching 
                    ? `No logs match your search for "${searchTerm}"`
                    : activeFilter === "all" 
                      ? "Create your first log to get started" 
                      : `No logs match the "${activeFilter}" filter`}
                </p>
              </div>
              {!isSearching && activeFilter === "all" && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold shadow-lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create First Log
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredLogs.map((log) => (
              <LogCard
                key={log._id}
                log={log}
                onEdit={() => setEditingLog(log._id)}
                onDelete={() => handleDeleteLog(log._id)}
                onToggleAttention={() => handleToggleAttention(log._id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateLogModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {editingLog && (
        <EditLogModal
          logId={editingLog}
          isOpen={true}
          onClose={() => setEditingLog(null)}
        />
      )}
    </div>
  );
}
