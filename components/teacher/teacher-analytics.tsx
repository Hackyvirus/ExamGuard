'use client';

import { useState } from 'react';
import ExamAnalytics from '@/components/analytics/exam-analytics';

export default function TeacherAnalytics() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex gap-4 border-b border-slate-700">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'performance', label: 'Student Performance' },
          { id: 'proctoring', label: 'Proctoring Reports' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'overview' && <ExamAnalytics />}
      {activeTab === 'performance' && <StudentPerformanceAnalytics />}
      {activeTab === 'proctoring' && <ProctoringAnalytics />}
    </div>
  );
}

function StudentPerformanceAnalytics() {
  const students = [
    { name: 'John Doe', totalExams: 5, avgScore: 82, status: 'excellent' },
    { name: 'Jane Smith', totalExams: 5, avgScore: 76, status: 'good' },
    { name: 'Bob Wilson', totalExams: 4, avgScore: 65, status: 'needs_improvement' },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-700">
            <tr>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Student</th>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Exams Taken</th>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Avg Score</th>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {students.map((student, idx) => (
              <tr key={idx} className="hover:bg-slate-700/50">
                <td className="px-6 py-4 text-white">{student.name}</td>
                <td className="px-6 py-4 text-slate-400">{student.totalExams}</td>
                <td className="px-6 py-4 text-slate-400">{student.avgScore}%</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    student.status === 'excellent'
                      ? 'bg-green-500/20 text-green-400'
                      : student.status === 'good'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-red-500/20 text-red-400'
                  }`}>
                    {student.status.replace('_', ' ')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProctoringAnalytics() {
  const reports = [
    { exam: 'Math Final', flagged: 3, critical: 2, warnings: 1 },
    { exam: 'Physics Quiz', flagged: 1, critical: 0, warnings: 1 },
    { exam: 'Chemistry Test', flagged: 5, critical: 3, warnings: 2 },
  ];

  return (
    <div className="space-y-4">
      {reports.map((report, idx) => (
        <div key={idx} className="bg-slate-800 border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-white">{report.exam}</p>
              <p className="text-sm text-slate-400">{report.flagged} total violations flagged</p>
            </div>
            <div className="flex gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-red-400">{report.critical}</p>
                <p className="text-xs text-slate-400">Critical</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-400">{report.warnings}</p>
                <p className="text-xs text-slate-400">Warnings</p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
