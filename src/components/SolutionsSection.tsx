import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import type { Id } from "../../convex/_generated/dataModel";

interface SolutionsSectionProps {
  logId: Id<"logs">;
}

export function SolutionsSection({ logId }: SolutionsSectionProps) {
  const [newSolution, setNewSolution] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const solutions = useQuery(api.logs.getSolutionsForLog, { logId });
  const addSolution = useMutation(api.logs.addSolution);
  const acceptSolution = useMutation(api.logs.acceptSolution);
  const deleteSolution = useMutation(api.logs.deleteSolution);
  const currentUser = useQuery(api.auth.loggedInUser);

  const handleSubmitSolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSolution.trim()) {
      toast.error("Please enter a solution");
      return;
    }

    setIsSubmitting(true);
    try {
      await addSolution({
        logId,
        solution: newSolution.trim(),
      });
      toast.success("Solution added successfully");
      setNewSolution("");
    } catch (error) {
      toast.error("Failed to add solution");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptSolution = async (solutionId: Id<"solutions">) => {
    try {
      await acceptSolution({ solutionId });
      toast.success("Solution accepted and log marked as resolved");
    } catch (error) {
      toast.error("Failed to accept solution");
    }
  };

  const handleDeleteSolution = async (solutionId: Id<"solutions">) => {
    try {
      await deleteSolution({ id: solutionId });
      toast.success("Solution deleted successfully");
    } catch (error) {
      toast.error("Failed to delete solution");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">💡</span>
        </div>
        <h4 className="font-bold text-gray-900 text-lg">
          Solutions ({solutions?.length || 0})
        </h4>
      </div>

      {/* Add Solution Form */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-gray-200/50">
        <form onSubmit={handleSubmitSolution} className="space-y-4">
          <textarea
            value={newSolution}
            onChange={(e) => setNewSolution(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition-all"
            rows={3}
            placeholder="Share your solution or suggestion to help resolve this issue..."
          />
          <button
            type="submit"
            disabled={isSubmitting || !newSolution.trim()}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg"
          >
            {isSubmitting ? "Adding..." : "Add Solution"}
          </button>
        </form>
      </div>

      {/* Solutions List */}
      <div className="space-y-4">
        {solutions?.length === 0 ? (
          <div className="text-center py-8 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">💡</span>
            </div>
            <p className="text-gray-600 font-medium">No solutions yet</p>
            <p className="text-gray-500 text-sm">Be the first to help solve this issue!</p>
          </div>
        ) : (
          solutions?.map((solution) => (
            <div
              key={solution._id}
              className={`p-5 rounded-xl border transition-all ${
                solution.isAccepted
                  ? "bg-gradient-to-r from-green-50 to-green-100 border-green-200 shadow-lg"
                  : "bg-white/80 backdrop-blur-sm border-gray-200/50 hover:shadow-md"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">
                        {solution.authorName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">
                        {solution.authorName}
                      </span>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {formatDistanceToNow(new Date(solution._creationTime), { addSuffix: true })}
                      </span>
                      {solution.isAccepted && (
                        <span className="px-3 py-1 bg-green-200 text-green-800 text-xs font-bold rounded-full flex items-center gap-1">
                          ✅ Accepted Solution
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={`p-4 rounded-lg ${
                    solution.isAccepted 
                      ? "bg-white/70 border border-green-200" 
                      : "bg-gray-50/80"
                  }`}>
                    <p className="text-gray-800 leading-relaxed">{solution.solution}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {!solution.isAccepted && (
                    <button
                      onClick={() => handleAcceptSolution(solution._id)}
                      className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                      title="Accept this solution"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  )}
                  {(currentUser?._id === solution.authorId) && (
                    <button
                      onClick={() => handleDeleteSolution(solution._id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete solution"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
