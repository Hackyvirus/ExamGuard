'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Users, BookOpen, AlertTriangle } from 'lucide-react';

interface ExamResult {
  id: number;
  examTitle: string;
  studentName: string;
  studentEmail: string;
  totalScore: number;
  totalMarks: number;
  percentage: number;
  status: string;
  submittedTime: string;
  cheatingScore: number;
}

export default function AdminAnalytics() {
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); 

  useEffect(() => {
    fetchExamResults();
  }, [filter]);

  const fetchExamResults = async () => {
    try {
      const response = await fetch(`/api/admin/exam-results?filter=${filter}`);
      if (response.ok) {
        const data = await response.json();
        setExamResults(data);
      }
    } catch (error) {
      console.error('Error fetching exam results:', error);
    } finally {
      setLoading(false);
    }
  };

  const averageScore = examResults.length > 0
    ? examResults.reduce((sum, r) => sum + r.percentage, 0) / examResults.length
    : 0;

  const passedStudents = examResults.filter(r => r.percentage >= 40).length;
  const suspiciousAttempts = examResults.filter(r => r.cheatingScore > 3).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnalyticsCard
          icon={<BookOpen className="w-6 h-6" />}
          title="Total Submissions"
          value={examResults.length}
          color="blue"
        />
        <AnalyticsCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Average Score"
          value={`${averageScore.toFixed(1)}%`}
          color="green"
        />
        <AnalyticsCard
          icon={<Users className="w-6 h-6" />}
          title="Passed Students"
          value={passedStudents}
          subtitle={`${examResults.length > 0 ? Math.round((passedStudents / examResults.length) * 100) : 0}% pass rate`}
          color="purple"
        />
        <AnalyticsCard
          icon={<AlertTriangle className="w-6 h-6" />}
          title="Suspicious Activity"
          value={suspiciousAttempts}
          subtitle="High cheating score"
          color="red"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'submitted', 'graded'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Results Table */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Exam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Submitted
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Violations
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-slate-400">
                    Loading results...
                  </td>
                </tr>
              ) : examResults.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-slate-400">
                    No exam submissions found
                  </td>
                </tr>
              ) : (
                examResults.map((result) => (
                  <tr key={result.id} className="hover:bg-slate-700/30">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-white">
                          {result.studentName}
                        </div>
                        <div className="text-xs text-slate-400">{result.studentEmail}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {result.examTitle}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-medium text-white">
                          {result.totalScore}/{result.totalMarks}
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            result.percentage >= 75
                              ? 'bg-green-600/20 text-green-400'
                              : result.percentage >= 40
                              ? 'bg-yellow-600/20 text-yellow-400'
                              : 'bg-red-600/20 text-red-400'
                          }`}
                        >
                          {result.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded capitalize ${
                          result.status === 'graded'
                            ? 'bg-green-600/20 text-green-400'
                            : 'bg-blue-600/20 text-blue-400'
                        }`}
                      >
                        {result.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                      {new Date(result.submittedTime).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          result.cheatingScore > 3
                            ? 'bg-red-600/20 text-red-400'
                            : result.cheatingScore > 0
                            ? 'bg-yellow-600/20 text-yellow-400'
                            : 'bg-green-600/20 text-green-400'
                        }`}
                      >
                        {result.cheatingScore} violations
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AnalyticsCard({
  icon,
  title,
  value,
  subtitle,
  color = 'blue'
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  subtitle?: string;
  color?: 'blue' | 'green' | 'purple' | 'red';
}) {
  const colorClasses = {
    blue: 'bg-blue-600/20 text-blue-400',
    green: 'bg-green-600/20 text-green-400',
    purple: 'bg-purple-600/20 text-purple-400',
    red: 'bg-red-600/20 text-red-400',
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>{icon}</div>
      </div>
      <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white mb-1">{value}</p>
      {subtitle && <p className="text-slate-500 text-xs">{subtitle}</p>}
    </div>
  );
}