// app/teacher/grade/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Edit, ArrowLeft } from 'lucide-react';

interface Question {
  id: number;
  questionText: string;
  type: string;
  marks: number;
  options?: string[];
  correctAnswer?: string;
}

interface Answer {
  id: number;
  questionId: number;
  answer: string;
  marksObtained: number;
  isCorrect: boolean | null;
  question: Question;
}

interface StudentExam {
  id: number;
  studentName: string;
  studentEmail: string;
  examTitle: string;
  totalMarks: number;
  totalScore: number;
  status: string;
  submittedTime: string;
}

export default function GradingPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [studentExam, setStudentExam] = useState<StudentExam | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadData() {
      const { id } = await params;
      fetchSubmission(id);
    }
    loadData();
  }, []);

  const fetchSubmission = async (studentExamId: string) => {
    try {
      const response = await fetch(`/api/teacher/submission/${studentExamId}`);
      if (response.ok) {
        const data = await response.json();
        setStudentExam(data.studentExam);
        setAnswers(data.answers);
      }
    } catch (error) {
      console.error('Error fetching submission:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMarks = async (answerId: number, newMarks: number, isCorrect: boolean) => {
    try {
      const response = await fetch('/api/teacher/update-marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answerId,
          marksObtained: newMarks,
          isCorrect
        })
      });

      if (response.ok) {
        // Update local state
        setAnswers(answers.map(ans =>
          ans.id === answerId
            ? { ...ans, marksObtained: newMarks, isCorrect }
            : ans
        ));

        // Recalculate total score
        const newTotalScore = answers.reduce((sum, ans) =>
          ans.id === answerId ? sum + newMarks : sum + ans.marksObtained,
          0
        );

        setStudentExam(prev => prev ? { ...prev, totalScore: newTotalScore } : null);
      }
    } catch (error) {
      console.error('Error updating marks:', error);
      alert('Failed to update marks');
    }
  };

  const handleFinishGrading = async () => {
    if (!studentExam) return;

    try {
      setSaving(true);
      const response = await fetch('/api/teacher/finish-grading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentExamId: studentExam.id
        })
      });

      if (response.ok) {
        alert('Grading completed successfully!');
        router.push('/teacher/dashboard');
      }
    } catch (error) {
      console.error('Error finishing grading:', error);
      alert('Failed to complete grading');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">Loading submission...</div>
      </div>
    );
  }

  if (!studentExam) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">Submission not found</div>
      </div>
    );
  }

  const pendingCount = answers.filter(a => a.isCorrect === null).length;
  const percentage = studentExam.totalMarks > 0
    ? ((studentExam.totalScore / studentExam.totalMarks) * 100).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="container-max flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">Grade Submission</h1>
              <p className="text-slate-400 text-sm">{studentExam.examTitle}</p>
            </div>
          </div>
          <button
            onClick={handleFinishGrading}
            disabled={saving || pendingCount > 0}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md font-medium transition-colors"
          >
            {saving ? 'Saving...' : 'Finish Grading'}
          </button>
        </div>
      </header>

      <div className="container-max py-8 px-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Student Info Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 sticky top-20">
              <h3 className="text-sm font-semibold text-white mb-4">Student Info</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="text-slate-400 text-xs mb-1">Name</div>
                  <div className="text-white font-medium">{studentExam.studentName}</div>
                </div>

                <div>
                  <div className="text-slate-400 text-xs mb-1">Email</div>
                  <div className="text-white text-sm">{studentExam.studentEmail}</div>
                </div>

                <div>
                  <div className="text-slate-400 text-xs mb-1">Submitted</div>
                  <div className="text-white text-sm">
                    {new Date(studentExam.submittedTime).toLocaleString()}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-700">
                  <div className="text-slate-400 text-xs mb-2">Current Score</div>
                  <div className="text-3xl font-bold text-white mb-1">
                    {studentExam.totalScore}/{studentExam.totalMarks}
                  </div>
                  <div className={`text-lg font-semibold ${
                    parseFloat(percentage as string) >= 75 ? 'text-green-400' :
                    parseFloat(percentage as string) >= 40 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {percentage}%
                  </div>
                </div>

                {pendingCount > 0 && (
                  <div className="pt-4 border-t border-slate-700">
                    <div className="px-3 py-2 bg-yellow-600/20 border border-yellow-600/30 rounded-lg">
                      <div className="text-yellow-400 text-sm font-medium">
                        {pendingCount} question{pendingCount !== 1 ? 's' : ''} pending review
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Answers List */}
          <div className="lg:col-span-3 space-y-6">
            {answers.map((answer, idx) => (
              <AnswerCard
                key={answer.id}
                answer={answer}
                questionNumber={idx + 1}
                onUpdateMarks={handleUpdateMarks}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AnswerCard({
  answer,
  questionNumber,
  onUpdateMarks
}: {
  answer: Answer;
  questionNumber: number;
  onUpdateMarks: (answerId: number, marks: number, isCorrect: boolean) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [marks, setMarks] = useState(answer.marksObtained);

  const isAutoGraded = answer.question.type === 'mcq' && answer.isCorrect !== null;

  const handleSave = () => {
    const isCorrect = marks === answer.question.marks;
    onUpdateMarks(answer.id, marks, isCorrect);
    setEditing(false);
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
      {/* Question Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-slate-400 text-sm font-medium">
              Question {questionNumber}
            </span>
            <span className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded">
              {answer.question.marks} marks
            </span>
            <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded capitalize">
              {answer.question.type}
            </span>
            {isAutoGraded && (
              <span className="px-2 py-1 bg-purple-600/20 text-purple-400 text-xs rounded">
                Auto-graded
              </span>
            )}
          </div>
          <h3 className="text-white font-medium">{answer.question.questionText}</h3>
        </div>
        
        {/* Marks Display/Edit */}
        <div className="flex items-center gap-2">
          {editing ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={marks}
                onChange={(e) => setMarks(parseInt(e.target.value) || 0)}
                min="0"
                max={answer.question.marks}
                className="w-20 px-2 py-1 bg-slate-700 border border-slate-600 text-white rounded text-sm"
              />
              <button
                onClick={handleSave}
                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setMarks(answer.marksObtained);
                }}
                className="px-3 py-1 bg-slate-600 hover:bg-slate-500 text-white rounded text-sm"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className={`text-xl font-bold ${
                answer.isCorrect === true ? 'text-green-400' :
                answer.isCorrect === false ? 'text-red-400' :
                'text-yellow-400'
              }`}>
                {answer.marksObtained}/{answer.question.marks}
              </div>
              {!isAutoGraded && (
                <button
                  onClick={() => setEditing(true)}
                  className="p-1 hover:bg-slate-700 rounded"
                >
                  <Edit className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MCQ Options (if applicable) */}
      {answer.question.type === 'mcq' && answer.question.options && (
        <div className="mb-4">
          <div className="text-slate-400 text-sm mb-2">Options:</div>
          <div className="space-y-2">
            {answer.question.options.map((option, idx) => (
              <div
                key={idx}
                className={`px-3 py-2 rounded-lg border ${
                  option === answer.question.correctAnswer
                    ? 'border-green-600 bg-green-600/10'
                    : option === answer.answer
                    ? 'border-red-600 bg-red-600/10'
                    : 'border-slate-700 bg-slate-700/30'
                }`}
              >
                <span className="text-slate-400 mr-2">{String.fromCharCode(65 + idx)}.</span>
                <span className={
                  option === answer.question.correctAnswer
                    ? 'text-green-400 font-medium'
                    : option === answer.answer
                    ? 'text-red-400'
                    : 'text-slate-300'
                }>
                  {option}
                </span>
                {option === answer.question.correctAnswer && (
                  <span className="ml-2 text-green-400">✓ Correct</span>
                )}
                {option === answer.answer && option !== answer.question.correctAnswer && (
                  <span className="ml-2 text-red-400">✗ Student's answer</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student Answer */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-slate-400 text-sm font-medium">Student's Answer:</span>
          {answer.isCorrect === true && <CheckCircle className="w-4 h-4 text-green-400" />}
          {answer.isCorrect === false && <XCircle className="w-4 h-4 text-red-400" />}
        </div>
        <div className={`p-4 rounded-lg ${
          answer.question.type === 'coding'
            ? 'bg-slate-900 font-mono text-sm'
            : 'bg-slate-700/50'
        } text-white whitespace-pre-wrap`}>
          {answer.answer || <span className="text-slate-400 italic">No answer provided</span>}
        </div>
      </div>
    </div>
  );
}