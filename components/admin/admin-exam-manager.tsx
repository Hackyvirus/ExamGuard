'use client';

import { useState, useEffect } from 'react';

interface Exam {
  id: number;
  title: string;
  description: string;
  duration: number;
  totalMarks: number;
  passingMarks: number;
  status: string;
}

interface Question {
  id: number;
  questionText: string;
  type: string;
  marks: number;
  options?: string[];
  correctAnswer?: string;
}

export default function AdminExamManager() {
  const [showExamForm, setShowExamForm] = useState(false);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await fetch('/api/exams');
      if (!response.ok) throw new Error('Failed to fetch exams');
      const data = await response.json();
      setExams(data);
      console.log('✅ Exams loaded:', data);
    } catch (error) {
      console.error('❌ Error fetching exams:', error);
      setError('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectExam = async (exam: Exam) => {
    setSelectedExam(exam);
    setError(null);
    try {
      const response = await fetch(`/api/exams/${exam.id}/questions`);
      if (!response.ok) throw new Error('Failed to fetch questions');
      const data = await response.json();
      
      const parsedQuestions = data.map((q: any) => ({
        ...q,
        options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
      }));
      
      setQuestions(parsedQuestions || []);
      console.log('✅ Questions loaded for exam:', exam.id, parsedQuestions);
    } catch (error) {
      console.error('❌ Error fetching questions:', error);
      setError('Failed to load questions');
      setQuestions([]);
    }
  };

  const handleCreateExam = async (examData: Omit<Exam, 'id' | 'status'>) => {
    try {
      const response = await fetch('/api/exams/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(examData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create exam');
      }
      
      await fetchExams();
      setShowExamForm(false);
      console.log('✅ Exam created successfully');
    } catch (error) {
      console.error('❌ Error creating exam:', error);
      setError('Failed to create exam');
    }
  };

  const handleAddQuestion = async (questionData: Omit<Question, 'id'>) => {
    if (!selectedExam) return;

    try {
      const dataToSend = {
        ...questionData,
        examId: selectedExam.id,
        options: questionData.options ? JSON.stringify(questionData.options) : null
      };

      console.log('📤 Sending question data:', dataToSend);

      const response = await fetch(`/api/exams/${selectedExam.id}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add question');
      }

      const result = await response.json();
      console.log('✅ Question added successfully:', result);
      
      await handleSelectExam(selectedExam);
      setShowQuestionForm(false);
    } catch (error) {
      console.error('❌ Error adding question:', error);
      setError(`Failed to add question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-lg text-red-400">
          {error}
          <button onClick={() => setError(null)} className="ml-4 underline">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Exams</h2>
            <button
              onClick={() => setShowExamForm(!showExamForm)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
            >
              {showExamForm ? 'Cancel' : 'New Exam'}
            </button>
          </div>

          {showExamForm && <CreateExamForm onSubmit={handleCreateExam} onCancel={() => setShowExamForm(false)} />}

          <div className="space-y-3">
            {loading ? (
              <div className="text-slate-400 text-center py-4">Loading exams...</div>
            ) : exams.length === 0 ? (
              <div className="text-slate-400 text-center py-4">No exams found. Create one to get started!</div>
            ) : (
              exams.map((exam) => (
                <div
                  key={exam.id}
                  onClick={() => handleSelectExam(exam)}
                  className={`p-4 rounded-lg cursor-pointer transition-colors ${
                    selectedExam?.id === exam.id
                      ? 'bg-blue-600/40 border border-blue-500'
                      : 'bg-slate-800 border border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <p className="font-medium text-white text-sm">{exam.title}</p>
                  <p className="text-slate-400 text-xs mt-1">{exam.totalMarks} marks • {exam.duration}m</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedExam ? (
            <>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedExam.title}</h2>
                  <p className="text-slate-400 text-sm mt-1">{selectedExam.description}</p>
                  <div className="flex gap-4 mt-2 text-sm text-slate-400">
                    <span>Duration: {selectedExam.duration} mins</span>
                    <span>Total Marks: {selectedExam.totalMarks}</span>
                    <span>Questions: {questions.length}</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowQuestionForm(!showQuestionForm)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors"
                >
                  {showQuestionForm ? 'Cancel' : 'Add Question'}
                </button>
              </div>

              {showQuestionForm && (
                <AddQuestionForm onSubmit={handleAddQuestion} onCancel={() => setShowQuestionForm(false)} />
              )}

              <div className="space-y-4">
                {questions.length === 0 ? (
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
                    <p className="text-slate-400 mb-3">No questions added yet</p>
                    <button
                      onClick={() => setShowQuestionForm(true)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm"
                    >
                      Add First Question
                    </button>
                  </div>
                ) : (
                  questions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium text-white">Q{idx + 1}. {q.questionText}</p>
                        <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded">{q.marks} marks</span>
                      </div>
                      <p className="text-slate-400 text-sm">
                        Type: <span className="capitalize">{q.type}</span>
                      </p>
                      {q.options && q.options.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {q.options.map((option, i) => (
                            <div key={i} className="text-sm text-slate-400 flex items-center">
                              <span className="font-medium mr-2">{String.fromCharCode(65 + i)}.</span>
                              <span className={option === q.correctAnswer ? 'text-green-400 font-medium' : ''}>
                                {option}
                                {option === q.correctAnswer && ' ✓'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
              <p className="text-slate-400">Select an exam to manage questions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddQuestionForm({ onSubmit, onCancel }: { onSubmit: (data: any) => void; onCancel: () => void }) {
  const [formData, setFormData] = useState({
    questionText: '',
    type: 'mcq',
    marks: 1,
    options: ['', '', '', ''],
    correctAnswer: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'marks' ? parseInt(value) || 1 : value });
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const filteredOptions = formData.options.filter(opt => opt.trim() !== '');
    
    if (formData.type === 'mcq' && filteredOptions.length < 2) {
      alert('Please provide at least 2 options for MCQ questions');
      return;
    }
    
    if (formData.type === 'mcq' && !formData.correctAnswer) {
      alert('Please select the correct answer');
      return;
    }

    onSubmit({
      questionText: formData.questionText,
      type: formData.type,
      marks: formData.marks,
      options: formData.type === 'mcq' ? filteredOptions : undefined,
      correctAnswer: formData.type === 'mcq' ? formData.correctAnswer : undefined,
    });
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-white mb-4">Add Question</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">Question Text *</label>
          <textarea
            name="questionText"
            value={formData.questionText}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            placeholder="Enter your question here..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">Question Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="mcq">Multiple Choice</option>
              <option value="coding">Coding</option>
              <option value="descriptive">Descriptive</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">Marks</label>
            <input
              type="number"
              name="marks"
              value={formData.marks}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
            />
          </div>
        </div>

        {formData.type === 'mcq' && (
          <>
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Options (at least 2 required)</label>
              <div className="space-y-2">
                {formData.options.map((option, idx) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Option ${idx + 1}`}
                    value={option}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Correct Answer *</label>
              <select
                name="correctAnswer"
                value={formData.correctAnswer}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Correct Option</option>
                {formData.options.map((option, idx) => (
                  option && <option key={idx} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
          >
            Add Question
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-md font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function CreateExamForm({ onSubmit, onCancel }: { onSubmit: (data: any) => void; onCancel: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 60,
    totalMarks: 100,
    passingMarks: 40,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: ['duration', 'totalMarks', 'passingMarks'].includes(name) ? parseInt(value) || 0 : value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 mb-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          name="title"
          placeholder="Exam Title *"
          value={formData.title}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
          rows={2}
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            name="duration"
            placeholder="Duration (min)"
            value={formData.duration}
            onChange={handleChange}
            className="px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            min="1"
          />
          <input
            type="number"
            name="totalMarks"
            placeholder="Total Marks"
            value={formData.totalMarks}
            onChange={handleChange}
            className="px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            min="1"
          />
          <input
            type="number"
            name="passingMarks"
            placeholder="Pass Marks"
            value={formData.passingMarks}
            onChange={handleChange}
            className="px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            min="1"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors"
          >
            Create
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-md text-sm font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}