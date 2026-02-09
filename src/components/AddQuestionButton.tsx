import React, { useState } from 'react';

interface AddQuestionButtonProps {
  onAdd: (title: string, difficulty: string, resource: string, problemUrl: string) => void;
  placeholder?: string;
  className?: string;
}

export const AddQuestionButton: React.FC<AddQuestionButtonProps> = ({ onAdd, placeholder = 'Add question...', className = '' }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [resource, setResource] = useState('');
  const [problemUrl, setProblemUrl] = useState('');

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim(), difficulty, resource.trim(), problemUrl.trim());
      setTitle('');
      setDifficulty('Medium');
      setResource('');
      setProblemUrl('');
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      setTitle('');
      setDifficulty('Medium');
      setResource('');
      setProblemUrl('');
      setIsAdding(false);
    }
  };

  if (isAdding) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <div className="space-y-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
          <input
            type="url"
            value={problemUrl}
            onChange={(e) => setProblemUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Problem URL (e.g. LeetCode)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            type="url"
            value={resource}
            onChange={(e) => setResource(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Resource URL (e.g. YouTube)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex gap-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <button
              onClick={handleSubmit}
              className="px-3 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary/90"
            >
              Add
            </button>
            <button
              onClick={() => {
                setTitle('');
                setDifficulty('Medium');
                setResource('');
                setProblemUrl('');
                setIsAdding(false);
              }}
              className="px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsAdding(true)}
      className={`flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-primary hover:bg-gray-50 rounded-lg transition-colors w-full justify-center ${className}`}
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      Add Question
    </button>
  );
};
