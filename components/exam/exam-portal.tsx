'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import ExamInterface from './exam-interface';
import ExamTimer from './exam-timer';
import ProctoringSystem from '@/components/proctoring/proctoring-system';

interface Question {
  id: number;
  questionText: string;
  type: 'mcq' | 'coding' | 'descriptive';
  marks: number;
  options?: string[];
  correctAnswer?: string;
}

interface ExamData {
  id: number;
  title: string;
  description: string;
  duration: number;
  totalMarks: number;
  passingMarks: number;
}

interface StudentAnswer {
  questionId: number;
  answer: string;
}

interface ExamPortalProps {
  examId: number;
  examTitle?: string; // Made optional for backwards compatibility
}

export default function ExamPortal({ examId }: ExamPortalProps) {
  const router = useRouter();
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [examStarted, setExamStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [violations, setViolations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [studentExamId, setStudentExamId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load exam data and questions
  useEffect(() => {
    fetchExamData();
  }, [examId]);

  // Timer countdown
  useEffect(() => {
    if (!examStarted || submitted || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, submitted, timeRemaining]);

  const fetchExamData = async () => {
    try {
      setLoading(true);
      
      // Fetch exam details
      const examResponse = await fetch(`/api/exams/${examId}`);
      if (!examResponse.ok) throw new Error('Failed to fetch exam');
      const exam = await examResponse.json();
      setExamData(exam);
      
      // Fetch questions
      const questionsResponse = await fetch(`/api/exams/${examId}/questions`);
      if (!questionsResponse.ok) throw new Error('Failed to fetch questions');
      const questionsData = await questionsResponse.json();
      
      // Parse options if they're stored as JSON string
      const parsedQuestions = questionsData.map((q: any) => ({
        ...q,
        options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
      }));
      
      setQuestions(parsedQuestions);
      setTimeRemaining(exam.duration * 60); // Convert minutes to seconds
      
      console.log('✅ Exam loaded:', exam);
      console.log('✅ Questions loaded:', parsedQuestions);
    } catch (err) {
      console.error('❌ Error loading exam:', err);
      setError('Failed to load exam. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = async () => {
    try {
      // Get current user
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        setError('Please login to start the exam');
        return;
      }
      const user = JSON.parse(userStr);

      // Create student exam record
      const response = await fetch('/api/student/start-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId,
          studentId: user.id
        })
      });

      if (!response.ok) throw new Error('Failed to start exam');
      
      const data = await response.json();
      setStudentExamId(data.studentExamId);
      setExamStarted(true);
      
      console.log('✅ Exam started, studentExamId:', data.studentExamId);
    } catch (err) {
      console.error('❌ Error starting exam:', err);
      setError('Failed to start exam. Please try again.');
    }
  };

  const handleAnswerChange = (answer: string) => {
    const newAnswers = answers.filter((a) => a.questionId !== questions[currentQuestion].id);
    setAnswers([...newAnswers, { questionId: questions[currentQuestion].id, answer }]);
  };

  const handleSubmit = async () => {
    if (!studentExamId) {
      console.error('No studentExamId found');
      return;
    }

    try {
      setSubmitted(true);
      
      console.log('📤 Submitting exam with answers:', answers);

      // Submit all answers
      const response = await fetch('/api/student/submit-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentExamId,
          answers,
          violations: violations.length
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Submit API error:', errorData);
        throw new Error(errorData.error || 'Failed to submit exam');
      }
      
      const result = await response.json();
      console.log('✅ Exam submitted successfully:', result);

      // Redirect to results page after 2 seconds
      setTimeout(() => {
        router.push('/  ');
      }, 2000);
    } catch (err) {
      console.error('❌ Error submitting exam:', err);
      setError('Failed to submit exam. Please try again.');
      setSubmitted(false);
    }
  };

  const handleProctoringViolation = (violation: any) => {
    setViolations((prev) => [...prev, violation]);

    if (!studentExamId) return;

    // Report to server
    fetch('/api/proctoring/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentExamId,
        violationType: violation.type,
        severity: violation.severity,
        duration: 0,
      }),
    }).catch(err => console.error('Failed to report violation:', err));

    // Auto-submit if critical violations exceed threshold
    const criticalCount = [...violations, violation].filter(
      (v) => v.severity === 'critical'
    ).length;
    
    if (criticalCount >= 5) {
      alert('Too many violations detected. Exam will be auto-submitted.');
      handleSubmit();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">Loading exam...</div>
      </div>
    );
  }

  if (error || !examData) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800 border border-red-500 rounded-lg p-8 max-w-md w-full text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-2">Error Loading Exam</h2>
          <p className="text-slate-400 mb-6">{error || 'Exam not found'}</p>
          <button
            onClick={() => router.push('/  ')}
            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 max-w-md w-full text-center">
          <div className="text-5xl mb-4">📝</div>
          <h2 className="text-2xl font-bold text-white mb-2">No Questions Available</h2>
          <p className="text-slate-400 mb-6">This exam doesn't have any questions yet.</p>
          <button
            onClick={() => router.push('/  ')}
            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Proctoring System */}
      <ProctoringSystem enabled={examStarted && !submitted} onViolation={handleProctoringViolation} />

      {/* Top Bar with Timer */}
      {examStarted && !submitted && (
        <div className="bg-slate-800 border-b border-slate-700 sticky top-0 z-40">
          <div className="container-max flex items-center justify-between h-16 px-6">
            <div>
              <h1 className="text-xl font-bold text-white">{examData.title}</h1>
              <p className="text-xs text-slate-400">
                {questions.length} questions • {examData.totalMarks} marks
              </p>
            </div>
            <ExamTimer timeRemaining={timeRemaining} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1">
        {!examStarted ? (
          <ExamStartDialog examData={examData} questions={questions} onStart={handleStartExam} />
        ) : submitted ? (
          <ExamSubmittedDialog />
        ) : (
          <div className="container-max py-8 px-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Left Sidebar - Question Navigator */}
              <div className="lg:col-span-1">
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 sticky top-20">
                  <h3 className="text-sm font-semibold text-white mb-4">Questions</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {questions.map((q, idx) => {
                      const isAnswered = answers.some((a) => a.questionId === q.id);
                      return (
                        <button
                          key={q.id}
                          onClick={() => setCurrentQuestion(idx)}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                            currentQuestion === idx
                              ? 'bg-blue-600 text-white'
                              : isAnswered
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                          }`}
                        >
                          Q{idx + 1} {isAnswered && '✓'}
                        </button>
                      );
                    })}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <div className="text-xs text-slate-400">
                      Answered: {answers.length}/{questions.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Question Area */}
              <div className="lg:col-span-3">
                <ExamInterface
                  question={questions[currentQuestion]}
                  answer={answers.find((a) => a.questionId === questions[currentQuestion].id)?.answer || ''}
                  onAnswerChange={(answer) => {
                    const newAnswers = answers.filter(
                      (a) => a.questionId !== questions[currentQuestion].id
                    );
                    setAnswers([...newAnswers, { questionId: questions[currentQuestion].id, answer }]);
                  }}
                  questionNumber={currentQuestion + 1}
                  totalQuestions={questions.length}
                />

                {/* Navigation Buttons */}
                <div className="flex gap-4 mt-8">
                  <button
                    onClick={() => currentQuestion > 0 && setCurrentQuestion(currentQuestion - 1)}
                    disabled={currentQuestion === 0}
                    className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => currentQuestion < questions.length - 1 && setCurrentQuestion(currentQuestion + 1)}
                    disabled={currentQuestion === questions.length - 1}
                    className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
                  >
                    Next
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                  >
                    Submit Exam
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ExamStartDialog({ 
  examData, 
  questions, 
  onStart 
}: { 
  examData: ExamData; 
  questions: Question[];
  onStart: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 max-w-2xl w-full">
        <h2 className="text-3xl font-bold text-white mb-2">{examData.title}</h2>
        <p className="text-slate-400 mb-6">{examData.description}</p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-700/50 rounded-lg p-4">
            <div className="text-slate-400 text-sm">Duration</div>
            <div className="text-white text-2xl font-bold">{examData.duration} mins</div>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-4">
            <div className="text-slate-400 text-sm">Total Marks</div>
            <div className="text-white text-2xl font-bold">{examData.totalMarks}</div>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-4">
            <div className="text-slate-400 text-sm">Questions</div>
            <div className="text-white text-2xl font-bold">{questions.length}</div>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-4">
            <div className="text-slate-400 text-sm">Passing Marks</div>
            <div className="text-white text-2xl font-bold">{examData.passingMarks}</div>
          </div>
        </div>

        <div className="bg-blue-600/10 border border-blue-600/30 text-blue-400 p-4 rounded-lg mb-6 text-sm">
          <p className="font-semibold mb-2">⚠️ Important Instructions:</p>
          <ul className="space-y-1 text-xs">
            <li>• Full-screen mode will be enforced</li>
            <li>• Tab switching is monitored and will be flagged</li>
            <li>• Your webcam will be active for proctoring</li>
            <li>• Any suspicious activity will be recorded</li>
            <li>• You cannot pause the exam once started</li>
            <li>• The exam will auto-submit when time expires</li>
          </ul>
        </div>

        <button
          onClick={onStart}
          className="w-full px-6 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors text-lg"
        >
          I Understand - Start Exam
        </button>
      </div>
    </div>
  );
}

function ExamSubmittedDialog() {
  const router = useRouter();
  
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 max-w-md w-full text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-white mb-2">Exam Submitted Successfully</h2>
        <p className="text-slate-400 mb-6">
          Your exam has been submitted. Your teacher will review and grade your answers soon.
        </p>
        <button 
          onClick={() => router.push('/')}
          className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}