'use client';

interface AnalyticsChartProps {
  type: 'bar' | 'line';
  data: any[];
}

export default function AnalyticsChart({ type, data }: AnalyticsChartProps) {
  if (type === 'bar') {
    const maxCount = Math.max(...data.map((d) => d.count));

    return (
      <div className="space-y-4">
        {data.map((item, idx) => (
          <div key={idx}>
            <div className="flex justify-between mb-1">
              <span className="text-sm text-slate-400">{item.range}</span>
              <span className="text-sm font-medium text-white">{item.count}</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all"
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'line') {
    const maxValue = Math.max(...data.map((d) => d.avg || d.value));

    return (
      <div className="h-48 flex items-end gap-2">
        {data.map((item, idx) => {
          const height = ((item.avg || item.value) / maxValue) * 100;
          return (
            <div key={idx} className="flex-1 flex flex-col items-center justify-end">
              <div className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t" style={{ height: `${height}%` }}></div>
              <p className="text-xs text-slate-400 mt-2">{item.time || item.label}</p>
            </div>
          );
        })}
      </div>
    );
  }

  return null;
}
