import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface CreateLogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateLogModal({ isOpen, onClose }: CreateLogModalProps) {
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [category, setCategory] = useState<"hardware" | "software" | "network" | "security" | "other">("other");
  const [needsAttention, setNeedsAttention] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createLog = useMutation(api.logs.createLog);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    setIsSubmitting(true);
    try {
      await createLog({
        message: message.trim(),
        priority,
        category,
        needsAttention,
      });
      toast.success("Log created successfully");
      onClose();
      // Reset form
      setMessage("");
      setPriority("medium");
      setCategory("other");
      setNeedsAttention(false);
    } catch (error) {
      toast.error("Failed to create log");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const categories = [
    { value: "hardware", label: "Hardware", icon: "🔧", color: "from-orange-500 to-orange-600" },
    { value: "software", label: "Software", icon: "💻", color: "from-blue-500 to-blue-600" },
    { value: "network", label: "Network", icon: "🌐", color: "from-green-500 to-green-600" },
    { value: "security", label: "Security", icon: "🔒", color: "from-red-500 to-red-600" },
    { value: "other", label: "Other", icon: "📋", color: "from-gray-500 to-gray-600" },
  ];

  const priorities = [
    { value: "low", label: "Low Priority", color: "text-green-600", bgColor: "bg-green-50 border-green-200" },
    { value: "medium", label: "Medium Priority", color: "text-yellow-600", bgColor: "bg-yellow-50 border-yellow-200" },
    { value: "high", label: "High Priority", color: "text-red-600", bgColor: "bg-red-50 border-red-200" },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">+</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Create New Log</h2>
                <p className="text-gray-600">Document and track IT issues efficiently</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Message Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Issue Description *
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
              rows={4}
              placeholder="Describe the IT issue, task, or request in detail..."
              required
            />
            <div className="mt-1 text-xs text-gray-500">
              {message.length}/500 characters
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Priority Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Priority Level
              </label>
              <div className="space-y-2">
                {priorities.map((p) => (
                  <label 
                    key={p.value} 
                    className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                      priority === p.value 
                        ? `${p.bgColor} border-current` 
                        : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={p.value}
                      checked={priority === p.value}
                      onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${
                        p.value === 'high' ? 'bg-red-500' : 
                        p.value === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}></div>
                      <span className={`font-medium ${p.color}`}>{p.label}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Category Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Category
              </label>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <label 
                    key={cat.value} 
                    className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                      category === cat.value 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={cat.value}
                      checked={category === cat.value}
                      onChange={(e) => setCategory(e.target.value as "hardware" | "software" | "network" | "security" | "other")}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-lg">{cat.icon}</span>
                    <span className="font-medium text-gray-700">{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Attention Flag */}
          <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={needsAttention}
                onChange={(e) => setNeedsAttention(e.target.checked)}
                className="w-5 h-5 text-red-600 focus:ring-red-500 border-red-300 rounded"
              />
              <div className="flex items-center gap-2">
                <span className="text-xl">🚨</span>
                <div>
                  <span className="font-semibold text-red-800">Requires Immediate Attention</span>
                  <p className="text-sm text-red-600">
                    Mark this log as urgent for priority handling
                  </p>
                </div>
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating...
                </span>
              ) : (
                "Create Log"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
