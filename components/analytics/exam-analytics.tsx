'use client';

import { useState } from 'react';
import AnalyticsChart from './analytics-chart';
import CheatingReport from './cheating-report';

export default function ExamAnalytics() {
  const [selectedExam, setSelectedExam] = useState(1);

  const examStats = {
    title: 'Mathematics - Chapter 5',
    totalStudents: 45,
    completed: 38,
    passed: 32,
    failed: 6,
    avgScore: 78.5,
    avgTime: '42 mins',
    cheatingDetected: 3,
  };

  const scoreDistribution = [
    { range: '90-100', count: 12 },
    { range: '80-89', count: 16 },
    { range: '70-79', count: 8 },
    { range: '60-69', count: 2 },
    { range: 'Below 60', count: 0 },
  ];

  const proctoringData = [
    { violation: 'Tab Switch', count: 8, severity: 'warning' },
    { violation: 'Multiple Faces', count: 3, severity: 'critical' },
    { violation: 'Face Not Detected', count: 5, severity: 'critical' },
    { violation: 'Speech Detected', count: 2, severity: 'warning' },
  ];

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: examStats.totalStudents },
          { label: 'Completed', value: examStats.completed },
          { label: 'Pass Rate', value: `${Math.round((examStats.passed / examStats.completed) * 100)}%` },
          { label: 'Avg Score', value: `${examStats.avgScore}%` },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-800 border border-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-blue-400">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Score Distribution</h3>
          <AnalyticsChart type="bar" data={scoreDistribution} />
        </div>

        {/* Performance Timeline */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Performance Over Time</h3>
          <AnalyticsChart type="line" data={[
            { time: 'Week 1', avg: 72 },
            { time: 'Week 2', avg: 75 },
            { time: 'Week 3', avg: 78 },
            { time: 'Week 4', avg: 81 },
          ]} />
        </div>
      </div>

      {/* Proctoring Violations */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Proctoring Violations Detected</h3>
        <div className="space-y-3">
          {proctoringData.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  item.severity === 'critical' ? 'bg-red-500' : 'bg-yellow-500'
                }`}></div>
                <span className="text-slate-300">{item.violation}</span>
              </div>
              <span className="font-semibold text-white">{item.count} cases</span>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Cheating Reports */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Detailed Violation Reports</h3>
        <div className="space-y-3">
          <CheatingReport
            student="John Doe"
            violation="Multiple faces detected"
            time="2024-01-15 10:30"
            severity="critical"
          />
          <CheatingReport
            student="Jane Smith"
            violation="Tab switched 5 times"
            time="2024-01-15 09:45"
            severity="warning"
          />
          <CheatingReport
            student="Bob Wilson"
            violation="Face not detected for 2 minutes"
            time="2024-01-14 14:20"
            severity="critical"
          />
        </div>
      </div>
    </div>
  );
}
