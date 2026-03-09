'use client';

interface CheatingReportProps {
  student: string;
  violation: string;
  time: string;
  severity: 'warning' | 'critical';
}

export default function CheatingReport({ student, violation, time, severity }: CheatingReportProps) {
  return (
    <div className={`p-4 rounded-lg border ${
      severity === 'critical'
        ? 'bg-red-500/10 border-red-500/30'
        : 'bg-yellow-500/10 border-yellow-500/30'
    }`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-white">{student}</p>
          <p className={`text-sm ${severity === 'critical' ? 'text-red-400' : 'text-yellow-400'}`}>
            {violation}
          </p>
        </div>
        <div className="text-right">
          <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
            severity === 'critical'
              ? 'bg-red-500/20 text-red-400'
              : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {severity}
          </span>
          <p className="text-xs text-slate-500 mt-1">{time}</p>
        </div>
      </div>
    </div>
  );
}
