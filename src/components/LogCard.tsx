import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SolutionsSection } from "./SolutionsSection";
import type { Doc } from "../../convex/_generated/dataModel";

interface LogCardProps {
  log: Doc<"logs">;
  onEdit: () => void;
  onDelete: () => void;
  onToggleAttention: () => void;
}

export function LogCard({ log, onEdit, onDelete, onToggleAttention }: LogCardProps) {
  const [showSolutions, setShowSolutions] = useState(false);
  const solutions = useQuery(api.logs.getSolutionsForLog, { logId: log._id });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "from-red-500 to-red-600 text-white";
      case "medium":
        return "from-yellow-500 to-yellow-600 text-white";
      case "low":
        return "from-green-500 to-green-600 text-white";
      default:
        return "from-gray-500 to-gray-600 text-white";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "from-blue-500 to-blue-600 text-white";
      case "in-progress":
        return "from-purple-500 to-purple-600 text-white";
      case "resolved":
        return "from-green-500 to-green-600 text-white";
      case "closed":
        return "from-gray-500 to-gray-600 text-white";
      default:
        return "from-gray-500 to-gray-600 text-white";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "hardware":
        return "🔧";
      case "software":
        return "💻";
      case "network":
        return "🌐";
      case "security":
        return "🔒";
      default:
        return "📋";
    }
  };

  const solutionCount = solutions?.length || 0;
  const acceptedSolution = solutions?.find(s => s.isAccepted);

  return (
    <div className={`bg-white/70 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-sm hover:shadow-lg transition-all duration-200 group ${
      log.needsAttention ? 'ring-2 ring-red-200 border-red-300' : ''
    }`}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-gray-100 to-gray-200 rounded-xl flex items-center justify-center text-lg">
              {getCategoryIcon(log.category)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getPriorityColor(log.priority)}`}>
                  {log.priority.toUpperCase()}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getStatusColor(log.status)}`}>
                  {log.status.replace('-', ' ').toUpperCase()}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700">
                  {log.category.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={onToggleAttention}
              className={`p-2 rounded-lg transition-all ${
                log.needsAttention
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              title={log.needsAttention ? "Remove attention flag" : "Flag for attention"}
            >
              {log.needsAttention ? "🚨" : "⚠️"}
            </button>
            <button
              onClick={onEdit}
              className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
              title="Edit log"
            >
              ✏️
            </button>
            <button
              onClick={onDelete}
              className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
              title="Delete log"
            >
              🗑️
            </button>
          </div>
        </div>

        {/* Attention Banner */}
        {log.needsAttention && (
          <div className="mb-4 p-3 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl">
            <div className="flex items-center gap-2 text-red-800">
              <span className="text-lg">🚨</span>
              <span className="font-semibold">Requires Immediate Attention</span>
            </div>
          </div>
        )}

        {/* Message */}
        <div className="mb-4">
          <p className="text-gray-900 leading-relaxed font-medium">{log.message}</p>
        </div>

        {/* Resolved Info */}
        {log.status === "resolved" && log.resolvedBy && (
          <div className="mb-4 p-4 bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl">
            <div className="flex items-center gap-2 text-green-800 mb-2">
              <span className="text-lg">✅</span>
              <span className="font-semibold">Resolved by {log.resolvedBy}</span>
              {log.resolvedAt && (
                <span className="text-sm text-green-600">
                  • {formatDistanceToNow(new Date(log.resolvedAt), { addSuffix: true })}
                </span>
              )}
            </div>
            {acceptedSolution && (
              <p className="text-sm text-green-700 bg-white/50 p-2 rounded-lg">
                <span className="font-medium">Solution:</span> {acceptedSolution.solution}
              </p>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4 text-gray-600">
            <span className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-medium">
                  {log.technicianName.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="font-medium">{log.technicianName}</span>
            </span>
            <span className="flex items-center gap-1">
              🕒 {formatDistanceToNow(new Date(log._creationTime), { addSuffix: true })}
            </span>
            {solutionCount > 0 && (
              <span className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-lg">
                💡 {solutionCount} Solution{solutionCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <button
            onClick={() => setShowSolutions(!showSolutions)}
            className="px-3 py-1 text-blue-600 hover:text-blue-800 font-medium hover:bg-blue-50 rounded-lg transition-colors"
          >
            {showSolutions ? 'Hide Solutions' : 'View Solutions'}
          </button>
        </div>
      </div>

      {/* Solutions Section */}
      {showSolutions && (
        <div className="border-t border-gray-200/50 p-6 bg-gray-50/50">
          <SolutionsSection logId={log._id} />
        </div>
      )}
    </div>
  );
}
