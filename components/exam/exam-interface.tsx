// components/exam/exam-interface.tsx
'use client';

import { useState } from 'react';
import { Code, FileText, CheckCircle } from 'lucide-react';

interface Question {
  id: number;
  questionText: string;
  type: 'mcq' | 'coding' | 'descriptive';
  marks: number;
  options?: string[];
  correctAnswer?: string;
}

interface ExamInterfaceProps {
  question: Question;
  answer: string;
  onAnswerChange: (answer: string) => void;
  questionNumber: number;
  totalQuestions: number;
}

export default function ExamInterface({
  question,
  answer,
  onAnswerChange,
  questionNumber,
  totalQuestions,
}: ExamInterfaceProps) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
      {/* Question Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-slate-400 text-sm font-medium">
              Question {questionNumber} of {totalQuestions}
            </span>
            <span className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded">
              {question.marks} {question.marks === 1 ? 'mark' : 'marks'}
            </span>
            <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded capitalize">
              {question.type === 'mcq' ? 'Multiple Choice' : question.type}
            </span>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            {question.questionText}
          </h2>
        </div>
      </div>

      {/* Answer Area */}
      <div className="mt-6">
        {question.type === 'mcq' && question.options && (
          <MCQAnswerArea
            options={question.options}
            selectedAnswer={answer}
            onAnswerChange={onAnswerChange}
          />
        )}

        {question.type === 'coding' && (
          <CodingAnswerArea answer={answer} onAnswerChange={onAnswerChange} />
        )}

        {question.type === 'descriptive' && (
          <DescriptiveAnswerArea answer={answer} onAnswerChange={onAnswerChange} />
        )}
      </div>
    </div>
  );
}

function MCQAnswerArea({
  options,
  selectedAnswer,
  onAnswerChange,
}: {
  options: string[];
  selectedAnswer: string;
  onAnswerChange: (answer: string) => void;
}) {
  return (
    <div className="space-y-3">
      {options.map((option, index) => {
        const isSelected = selectedAnswer === option;
        return (
          <button
            key={index}
            onClick={() => onAnswerChange(option)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              isSelected
                ? 'border-blue-500 bg-blue-600/20'
                : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  isSelected
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-slate-500'
                }`}
              >
                {isSelected && <CheckCircle className="w-4 h-4 text-white" />}
              </div>
              <span className="font-medium text-slate-300 mr-2">
                {String.fromCharCode(65 + index)}.
              </span>
              <span className={`flex-1 ${isSelected ? 'text-white font-medium' : 'text-slate-300'}`}>
                {option}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function CodingAnswerArea({
  answer,
  onAnswerChange,
}: {
  answer: string;
  onAnswerChange: (answer: string) => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Code className="w-4 h-4 text-slate-400" />
        <label className="text-sm font-medium text-slate-300">
          Write your code solution:
        </label>
      </div>
      <textarea
        value={answer}
        onChange={(e) => onAnswerChange(e.target.value)}
        placeholder="// Write your code here..."
        className="w-full h-64 px-4 py-3 bg-slate-900 border border-slate-600 text-white font-mono text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        spellCheck={false}
      />
      <div className="mt-2 text-xs text-slate-400">
        Tip: Make sure your code is well-commented and properly formatted
      </div>
    </div>
  );
}

function DescriptiveAnswerArea({
  answer,
  onAnswerChange,
}: {
  answer: string;
  onAnswerChange: (answer: string) => void;
}) {
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-400" />
          <label className="text-sm font-medium text-slate-300">
            Write your answer:
          </label>
        </div>
        <span className="text-xs text-slate-400">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
      </div>
      <textarea
        value={answer}
        onChange={(e) => onAnswerChange(e.target.value)}
        placeholder="Type your detailed answer here..."
        className="w-full h-48 px-4 py-3 bg-slate-900 border border-slate-600 text-white text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />
      <div className="mt-2 text-xs text-slate-400">
        Write a clear and detailed answer. Make sure to address all parts of the question.
      </div>
    </div>
  );
}