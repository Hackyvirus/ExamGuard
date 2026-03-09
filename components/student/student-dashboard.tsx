'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { BookOpen, Clock, Award, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

interface Exam {
  id: number;
  title: string;
  description: string;
  duration: number;
  totalMarks: number;
  passingMarks: number;
  status: string;
  createdAt: string;
}

interface Result {
  id: number;
  examId: number;
  examTitle: string;
  status: string;
  totalScore: number;
  totalMarks: number;
  passingMarks: number;
  submittedTime: string;
  cheatingScore: number;
}

export default function StudentDashboard({ user }: { user: User }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'exams' | 'results'>('exams');
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'exams') {
      fetchExams();
    } else {
      fetchResults();
    }
  }, [activeTab]);

  const fetchExams = async () => {
    try {
      setLoading(true);
      console.log('Fetching exams for student...');
      const response = await fetch('/api/exams');
      const data = await response.json();
      console.log('Exams loaded:', data);
      setExams(data);
    } catch (error) {
      console.error('Error fetching exams:', error);
      setExams([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async () => {
    try {
      setLoading(true);
      console.log('Fetching results for student...');
      const response = await fetch('/api/student/results');
      const data = await response.json();
      console.log('Results loaded:', data);
      setResults(data);
    } catch (error) {
      console.error('Error fetching results:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const handleStartExam = (examId: number) => {
    console.log('Starting exam:', examId);
    router.push(`/exam/${examId}`);
  };

  const handleViewResult = (resultId: number) => {
    router.push(`/student/result/${resultId}`);
  };

  const completedExams = results.filter(r => r.status === 'graded').length;
  const averageScore = results.length > 0
    ? Math.round(results.reduce((sum, r) => sum + (r.totalScore / r.totalMarks * 100), 0) / results.length)
    : 0;

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="container-max flex items-center justify-between h-16 px-6">
          <div>
            <h1 className="text-2xl font-bold text-white">ExamGuard - Student</h1>
            <p className="text-slate-400 text-sm">Welcome, {user.fullName}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-md transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-slate-800 border-b border-slate-700">
        <div className="container-max flex gap-4 px-6">
          {[
            { id: 'exams', label: 'Available Exams', icon: BookOpen },
            { id: 'results', label: 'My Results', icon: Award },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-4 font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="container-max py-8 px-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={<BookOpen className="w-6 h-6" />}
            title="Available Exams"
            value={exams.length}
            subtitle="Ready to take"
            color="blue"
          />
          <StatCard
            icon={<CheckCircle className="w-6 h-6" />}
            title="Completed"
            value={completedExams}
            subtitle="Exams graded"
            color="green"
          />
          <StatCard
            icon={<Award className="w-6 h-6" />}
            title="Average Score"
            value={results.length > 0 ? `${averageScore}%` : 'N/A'}
            subtitle="Overall performance"
            color="yellow"
          />
        </div>

        {/* Available Exams Tab */}
        {activeTab === 'exams' && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Available Exams</h2>
            {loading ? (
              <div className="text-slate-400 text-center py-8">Loading exams...</div>
            ) : exams.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">No exams available at this time.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {exams.map((exam) => (
                  <div
                    key={exam.id}
                    className="bg-slate-700/50 rounded-lg p-4 hover:bg-slate-700/70 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-white font-medium text-lg">{exam.title}</p>
                        <p className="text-slate-400 text-sm mt-1">{exam.description}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        exam.status === 'published' 
                          ? 'bg-green-600/20 text-green-400'
                          : 'bg-slate-600 text-slate-300'
                      }`}>
                        {exam.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400 mb-3">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {exam.duration} mins
                      </div>
                      <div>Total Marks: {exam.totalMarks}</div>
                      <div>Passing: {exam.passingMarks}</div>
                    </div>
                    <button
                      onClick={() => handleStartExam(exam.id)}
                      className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm font-medium transition-colors"
                    >
                      Start Exam
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Results Tab */}
        {activeTab === 'results' && (
          <div className="space-y-4">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-4">My Exam Results</h2>
              {loading ? (
                <div className="text-slate-400 text-center py-8">Loading results...</div>
              ) : results.length === 0 ? (
                <div className="text-center py-8">
                  <Award className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No exam results yet.</p>
                  <p className="text-slate-500 text-sm mt-1">Complete an exam to see your results here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((result) => {
                    const percentage = Math.round((result.totalScore / result.totalMarks) * 100);
                    const passed = result.totalScore >= result.passingMarks;
                    const isPending = result.status === 'submitted';
                    
                    return (
                      <div
                        key={result.id}
                        className="bg-slate-700/50 rounded-lg p-4 hover:bg-slate-700/70 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-white font-medium text-lg">{result.examTitle}</h3>
                              <span className={`px-2 py-1 rounded text-xs ${
                                result.status === 'graded'
                                  ? 'bg-green-600/20 text-green-400'
                                  : 'bg-yellow-600/20 text-yellow-400'
                              }`}>
                                {result.status === 'graded' ? 'Graded' : 'Pending Review'}
                              </span>
                              {result.cheatingScore > 3 && (
                                <span className="px-2 py-1 rounded text-xs bg-red-600/20 text-red-400 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" />
                                  {result.cheatingScore} violations
                                </span>
                              )}
                            </div>
                            <p className="text-slate-400 text-sm">
                              Submitted: {new Date(result.submittedTime).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        {result.status === 'graded' ? (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-3xl font-bold text-white">
                                    {result.totalScore}/{result.totalMarks}
                                  </span>
                                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                                    passed 
                                      ? 'bg-green-600/20 text-green-400'
                                      : 'bg-red-600/20 text-red-400'
                                  }`}>
                                    {percentage}%
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  {passed ? (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-red-400" />
                                  )}
                                  <span className={`text-sm ${
                                    passed ? 'text-green-400' : 'text-red-400'
                                  }`}>
                                    {passed ? 'Passed' : 'Failed'} (Passing: {result.passingMarks})
                                  </span>
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleViewResult(result.id)}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors"
                            >
                              View Details
                            </button>
                          </div>
                        ) : (
                          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-3">
                            <p className="text-yellow-400 text-sm">
                              ⏳ Your exam is being reviewed by the teacher. Results will be available soon.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  icon,
  title,
  value,
  subtitle,
  color = 'blue'
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  subtitle: string;
  color?: 'blue' | 'yellow' | 'green';
}) {
  const colorClasses = {
    blue: 'bg-blue-600/20 text-blue-400',
    yellow: 'bg-yellow-600/20 text-yellow-400',
    green: 'bg-green-600/20 text-green-400',
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>{icon}</div>
      </div>
      <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white mb-1">{value}</p>
      <p className="text-slate-500 text-xs">{subtitle}</p>
    </div>
  );
}