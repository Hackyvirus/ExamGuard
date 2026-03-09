'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Users, Clock } from 'lucide-react';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

interface Exam {
  id: number;
  title: string;
  totalMarks: number;
  status: string;
  submissionCount: number;
  pendingReview: number;
}

interface Submission {
  // matches the API response for a student submission (student_exams row + user info)
  id: number; // studentExamId
  fullName: string;
  email: string;
  totalScore: number | null;
  status: 'not_started' | 'in_progress' | 'submitted' | 'graded' | string;
  submittedTime: string | null;
  cheatingScore?: number;
}

export default function TeacherDashboard({ user }: { user: User }) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'overview' | 'exams' | 'grading'>('overview');
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingExams, setLoadingExams] = useState<boolean>(true);
  const [loadingSubmissions, setLoadingSubmissions] = useState<boolean>(false);
  const [savingIds, setSavingIds] = useState<Record<number, boolean>>({}); // track saving per submission
  const [marksDraft, setMarksDraft] = useState<Record<number, number | ''>>({}); // temporary input values

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExam) {
      fetchSubmissions(selectedExam.id);
    } else {
      setSubmissions([]);
      setMarksDraft({});
    }
  }, [selectedExam]);

  // Fetch exams
  const fetchExams = async () => {
    setLoadingExams(true);
    try {
      const res = await fetch('/api/teacher/exams');
      if (!res.ok) throw new Error('Failed to load exams');
      const data = await res.json();
      // Expecting `data` to be an array of Exam
      setExams(Array.isArray(data) ? data : data.exams || []);
    } catch (err) {
      console.error('Error fetching exams:', err);
      // optional: show toast/alert
    } finally {
      setLoadingExams(false);
    }
  };

  // Fetch submissions for selected exam
  const fetchSubmissions = async (examId: number) => {
    setLoadingSubmissions(true);
    try {
      const res = await fetch(`/api/get-submissions?examId=${encodeURIComponent(examId)}`);
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Failed to fetch submissions: ${txt}`);
      }
      const payload = await res.json();
      // payload expected: { submissions: [...] } OR array directly
      const rows: Submission[] = Array.isArray(payload) ? payload : payload.submissions || [];
      // Normalize fields to match Submission interface
      const normalized = rows.map((r: any) => ({
        id: r.studentExamId ?? r.id,
        fullName: r.fullName ?? r.full_name ?? r.studentName ?? 'Unknown',
        email: r.email ?? r.studentEmail ?? '',
        totalScore: r.totalScore ?? null,
        status: r.status ?? 'submitted',
        submittedTime: r.submittedTime ?? r.submitted_time ?? null,
        cheatingScore: r.cheatingScore ?? r.cheating_score ?? 0,
      }));
      setSubmissions(normalized);
      // seed marksDraft from fetched scores
      const draft: Record<number, number | ''> = {};
      normalized.forEach((s) => {
        draft[s.id] = s.totalScore === null ? '' : s.totalScore;
      });
      setMarksDraft(draft);
    } catch (err) {
      console.error(err);
      setSubmissions([]);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const totalPendingReviews = exams.reduce((sum, e) => sum + (e.pendingReview || 0), 0);

  // Save marks for a student exam
const saveGrade = async (studentExamId: number) => {
  const raw = marksDraft[studentExamId];
  const marks = raw === '' ? null : Number(raw);

  if (marks === null || Number.isNaN(marks)) {
    alert('Please enter a valid numeric mark before saving.');
    return;
  }

  if (selectedExam && marks > selectedExam.totalMarks) {
    if (!confirm(`You entered ${marks} which is greater than exam total marks (${selectedExam.totalMarks}). Continue?`)) {
      return;
    }
  }

  setSavingIds((s) => ({ ...s, [studentExamId]: true }));

  try {
    const res = await fetch('/api/grade-student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentExamId, marks }),
    });

    if (!res.ok) throw new Error(await res.text());

    setSubmissions((prev) =>
      prev.map((s) => (s.id === studentExamId ? { ...s, totalScore: marks, status: 'graded' } : s))
    );

    // 🔥 KEY FIX: refresh exam stats so Overview updates
    await fetchExams();

    alert('Grade saved successfully.');
  } catch (err: any) {
    console.error(err);
    alert('Error saving grade: ' + err.message);
  } finally {
    setSavingIds((s) => {
      const c = { ...s };
      delete c[studentExamId];
      return c;
    });
  }
};


  // Helper: update marksDraft when teacher types
  const updateDraft = (studentExamId: number, value: string) => {
    // allow empty string or valid number
    if (value === '') {
      setMarksDraft((d) => ({ ...d, [studentExamId]: '' }));
      return;
    }
    // allow negative? usually no; allow only digits
    const num = Number(value);
    if (!Number.isNaN(num)) {
      setMarksDraft((d) => ({ ...d, [studentExamId]: num }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="container-max flex items-center justify-between h-16 px-6">
          <div>
            <h1 className="text-2xl font-bold text-white">ExamGuard - Teacher</h1>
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
            { id: 'overview', label: 'Overview' },
            { id: 'exams', label: 'My Exams' },
            { id: 'grading', label: 'Grade Submissions' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-4 font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="container-max py-8 px-6">
        {activeTab === 'overview' && (
          <OverviewTab exams={exams} totalPendingReviews={totalPendingReviews} loading={loadingExams} />
        )}

        {activeTab === 'exams' && (
          <ExamsTab
            exams={exams}
            onSelectExam={(exam) => {
              setSelectedExam(exam);
              setActiveTab('grading'); // switch to grading immediately
            }}
            setActiveTab={setActiveTab}
            loading={loadingExams}
          />
        )}

        {activeTab === 'grading' && (
          <GradingTab
            exams={exams}
            selectedExam={selectedExam}
            submissions={submissions}
            loadingSubmissions={loadingSubmissions}
            marksDraft={marksDraft}
            updateDraft={updateDraft}
            saveGrade={saveGrade}
            savingIds={savingIds}
            onSelectExam={(exam) => {
              setSelectedExam(exam);
            }}
          />
        )}
      </main>
    </div>
  );
}

/* -------------------------
   OverviewTab
-------------------------- */
function OverviewTab({
  exams,
  totalPendingReviews,
  loading,
}: {
  exams: Exam[];
  totalPendingReviews: number;
  loading?: boolean;
}) {
  const totalSubmissions = exams.reduce((sum, exam) => sum + (exam.submissionCount || 0), 0);

  if (loading) {
    return (
      <div className="text-center text-slate-400 p-8">Loading overview...</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={<BookOpen className="w-6 h-6" />}
          title="My Exams"
          value={exams.length}
          subtitle="Active exams"
          color="blue"
        />
        <StatCard
          icon={<Clock className="w-6 h-6" />}
          title="Pending Reviews"
          value={totalPendingReviews}
          subtitle="Awaiting grading"
          color="yellow"
        />
        <StatCard
          icon={<Users className="w-6 h-6" />}
          title="Total Submissions"
          value={totalSubmissions}
          subtitle="All exams"
          color="green"
        />
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Exams</h2>
        <div className="space-y-3">
          {exams.slice(0, 5).map((exam) => (
            <div key={exam.id} className="bg-slate-700/50 rounded-lg p-4 flex justify-between items-center">
              <div>
                <p className="text-white font-medium">{exam.title}</p>
                <p className="text-slate-400 text-sm">
                  {exam.submissionCount} submissions • {exam.pendingReview} pending review
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded text-xs font-medium ${
                  exam.status === 'published'
                    ? 'bg-green-600/20 text-green-400'
                    : 'bg-slate-600 text-slate-300'
                }`}
              >
                {exam.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------
   ExamsTab
-------------------------- */
function ExamsTab({
  exams,
  onSelectExam,
  setActiveTab,
  loading,
}: {
  exams: Exam[];
  onSelectExam: (exam: Exam) => void;
  setActiveTab: (tab: 'overview' | 'exams' | 'grading') => void;
  loading?: boolean;
}) {
  if (loading) {
    return <div className="text-slate-400 p-6">Loading exams...</div>;
  }

  if (exams.length === 0) {
    return <div className="text-slate-400 p-6">No exams yet</div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white">My Exams</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-semibold text-white">{exam.title}</h3>
              <span
                className={`px-2 py-1 rounded text-xs ${
                  exam.status === 'published'
                    ? 'bg-green-600/20 text-green-400'
                    : 'bg-slate-600 text-slate-300'
                }`}
              >
                {exam.status}
              </span>
            </div>

            <div className="space-y-2 text-sm text-slate-400 mb-4">
              <div>Total Marks: {exam.totalMarks}</div>
              <div>Submissions: {exam.submissionCount}</div>
              <div>Pending Review: {exam.pendingReview}</div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  onSelectExam(exam);
                  setActiveTab('grading');
                }}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors"
              >
                View Submissions
              </button>

              <button
                onClick={() => {
                  // optional: go to exam edit page
                  // router.push(`/teacher/exams/${exam.id}/edit`);
                  alert('Edit exam - not implemented in this snippet.');
                }}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-md text-sm transition-colors"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------
   GradingTab
-------------------------- */
function GradingTab({
  exams,
  selectedExam,
  submissions,
  loadingSubmissions,
  marksDraft,
  updateDraft,
  saveGrade,
  savingIds,
  onSelectExam,
}: {
  exams: Exam[];
  selectedExam: Exam | null;
  submissions: Submission[];
  loadingSubmissions: boolean;
  marksDraft: Record<number, number | ''>;
  updateDraft: (id: number, value: string) => void;
  saveGrade: (studentExamId: number) => Promise<void>;
  savingIds: Record<number, boolean>;
  onSelectExam: (exam: Exam) => void;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Exam Selection Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-white mb-4">Select Exam</h3>
          <div className="space-y-2">
            {exams.map((exam) => (
              <button
                key={exam.id}
                onClick={() => onSelectExam(exam)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  selectedExam?.id === exam.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                <div className="font-medium">{exam.title}</div>
                <div className="text-xs opacity-80 mt-1">{exam.pendingReview} pending</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Submissions */}
      <div className="lg:col-span-3">
        {!selectedExam ? (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
            <p className="text-slate-400">Select an exam to view submissions</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
              <h2 className="text-xl font-bold text-white mb-2">{selectedExam.title}</h2>
              <p className="text-slate-400 text-sm">
                {submissions.length} total submissions • {submissions.filter((s) => s.status === 'submitted').length} need grading
              </p>
            </div>

            {loadingSubmissions ? (
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center text-slate-400">Loading submissions...</div>
            ) : submissions.length === 0 ? (
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
                <p className="text-slate-400">No submissions yet</p>
              </div>
            ) : (
              submissions.map((submission) => (
                <div key={submission.id} className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-white font-medium">{submission.fullName}</h3>
                        <span className={`px-2 py-1 rounded text-xs ${
                          submission.status === 'graded' ? 'bg-green-600/20 text-green-400' : 'bg-yellow-600/20 text-yellow-400'
                        }`}>
                          {submission.status}
                        </span>
                        {submission.cheatingScore && submission.cheatingScore > 3 && (
                          <span className="px-2 py-1 rounded text-xs bg-red-600/20 text-red-400">⚠️ {submission.cheatingScore} violations</span>
                        )}
                      </div>

                      <p className="text-slate-400 text-sm">{submission.email}</p>
                      <p className="text-slate-400 text-xs mt-1">
                        Submitted: {submission.submittedTime ? new Date(submission.submittedTime).toLocaleString() : '—'}
                      </p>
                    </div>

                    <div className="text-right w-48">
                      <div className="text-2xl font-bold text-white mb-2">
                        {submission.totalScore ?? '—'}/{selectedExam?.totalMarks ?? '—'}
                      </div>

                      <div className="flex gap-2 justify-end items-center">
                        <input
                          type="number"
                          min={0}
                          max={selectedExam?.totalMarks}
                          value={marksDraft[submission.id] === '' ? '' : String(marksDraft[submission.id] ?? '')}
                          onChange={(e) => updateDraft(submission.id, e.target.value)}
                          className="w-20 px-2 py-1 rounded bg-slate-700 text-white text-sm"
                          placeholder="Marks"
                        />

                        <button
                          onClick={() => saveGrade(submission.id)}
                          disabled={Boolean(savingIds[submission.id])}
                          className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                            savingIds[submission.id]
                              ? 'bg-slate-600 text-slate-200 cursor-not-allowed'
                              : 'bg-green-600 hover:bg-green-700 text-white'
                          }`}
                        >
                          {savingIds[submission.id] ? 'Saving...' : (submission.status === 'graded' ? 'Update' : 'Save')}
                        </button>

                        <button
                          onClick={() => routerPushToGradePage(submission.id)}
                          className="px-3 py-1 rounded text-sm bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          Open
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// small helper to push to teacher/grade/:id (local navigation)
function routerPushToGradePage(submissionId: number) {
  // Next.js client router from next/navigation cannot be used here directly (not in the props),
  // so use window.location as a simple fallback to ensure navigation works inside this single-file component.
  window.location.href = `/teacher/grade/${submissionId}`;
}

/* -------------------------
   StatCard
-------------------------- */
function StatCard({
  icon,
  title,
  value,
  subtitle,
  color = 'blue',
}: {
  icon: React.ReactNode;
  title: string;
  value: number | string;
  subtitle: string;
  color?: 'blue' | 'yellow' | 'green';
}) {
  const colorClasses: Record<string, string> = {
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
