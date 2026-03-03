interface StatsCardsProps {
  totalLogs: number;
  attentionCount: number;
  openCount: number;
  resolvedCount: number;
}

export function StatsCards({ totalLogs, attentionCount, openCount, resolvedCount }: StatsCardsProps) {
  const stats = [
    {
      title: "Total Logs",
      value: totalLogs,
      icon: "📊",
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700"
    },
    {
      title: "Need Attention",
      value: attentionCount,
      icon: "🚨",
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      textColor: "text-red-700"
    },
    {
      title: "Open Issues",
      value: openCount,
      icon: "⏳",
      color: "from-yellow-500 to-yellow-600",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-700"
    },
    {
      title: "Resolved",
      value: resolvedCount,
      icon: "✅",
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-700"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <div
          key={stat.title}
          className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 hover:shadow-lg transition-all duration-200 group"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600 group-hover:text-gray-700 transition-colors">
                {stat.title}
              </p>
              <p className="text-3xl font-bold text-gray-900">
                {stat.value.toLocaleString()}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center text-xl group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
          </div>
          <div className="mt-4">
            <div className={`h-2 bg-gradient-to-r ${stat.color} rounded-full opacity-20`}></div>
          </div>
        </div>
      ))}
    </div>
  );
}
