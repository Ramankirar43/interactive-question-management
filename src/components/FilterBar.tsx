import React from 'react';
import { Topic } from '../types';

interface FilterBarProps {
  value: string;
  onChange: (value: string) => void;
  topics: Topic[];
}

export const FilterBar: React.FC<FilterBarProps> = ({ value, onChange, topics }) => {
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  const getTotalQuestions = () => {
    return topics.reduce((sum, t) => sum + t.subTopics.reduce((s, st) => s + st.questions.length, 0), 0);
  };

  const getCountByDifficulty = (difficulty: string): number => {
    if (!difficulty) return getTotalQuestions();
    return topics.reduce((sum, t) => 
      sum + t.subTopics.reduce((s, st) => 
        s + st.questions.filter(q => q.difficulty === difficulty).length
      , 0)
    , 0);
  };

  const totalQuestions = getTotalQuestions();
  const filteredCount = value ? getCountByDifficulty(value) : totalQuestions;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {difficulties.map((diff) => (
          <button
            key={diff}
            onClick={() => onChange(diff === 'All' ? '' : diff)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              (diff === 'All' && !value) || value === diff
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {diff}
          </button>
        ))}
      </div>
      <div className="text-sm font-medium text-gray-700 px-1">
        {filteredCount}/{totalQuestions}
      </div>
    </div>
  );
};
