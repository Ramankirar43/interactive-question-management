import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SubTopic as SubTopicType, Question as QuestionType } from '../types';
import { Question } from './Question';
import { AddQuestionButton } from './AddQuestionButton';
import { useSheetStore } from '../store/useSheetStore';
import {
  addQuestion,
  updateQuestion,
  deleteQuestion,
  updateSubTopic,
  deleteSubTopic,
  toggleSubTopic,
  reorderQuestions,
} from '../utils/api';

interface SubTopicProps {
  topicId: string;
  subTopic: SubTopicType;
  searchQuery: string;
  difficultyFilter: string;
}

export const SubTopic: React.FC<SubTopicProps> = ({ topicId, subTopic, searchQuery, difficultyFilter }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(subTopic.name);
  const { topics, setTopics, addToHistory } = useSheetStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subTopic.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const filteredQuestions = subTopic.questions.filter((q) => {
    const matchesSearch = !searchQuery || q.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = !difficultyFilter || q.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  const handleToggle = async () => {
    const updated = await toggleSubTopic(topicId, subTopic.id, topics);
    setTopics(updated);
  };

  const handleUpdateName = async () => {
    if (editName.trim() && editName !== subTopic.name) {
      addToHistory();
      const updated = await updateSubTopic(topicId, subTopic.id, editName.trim(), topics);
      setTopics(updated);
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (window.confirm(`Delete sub-topic "${subTopic.name}" and all its questions?`)) {
      addToHistory();
      const updated = await deleteSubTopic(topicId, subTopic.id, topics);
      setTopics(updated);
    }
  };

  const handleAddQuestion = async (title: string, difficulty: string = 'Medium', resource: string = '', problemUrl: string = '') => {
    addToHistory();
    const newQuestion: Omit<QuestionType, 'id' | 'order'> = {
      questionId: '',
      title,
      resource,
      difficulty,
      platform: 'LeetCode',
      problemUrl,
      tag: '',
    };
    const updated = await addQuestion(topicId, subTopic.id, newQuestion, topics);
    setTopics(updated);
  };

  const handleUpdateQuestion = async (questionId: string, updates: Partial<QuestionType>) => {
    addToHistory();
    const updated = await updateQuestion(topicId, subTopic.id, questionId, updates, topics);
    setTopics(updated);
  };

  const handleDeleteQuestion = async (questionId: string) => {
    addToHistory();
    const updated = await deleteQuestion(topicId, subTopic.id, questionId, topics);
    setTopics(updated);
  };

  const handleToggleStar = (questionId: string) => {
    const updated = topics.map(topic => ({
      ...topic,
      subTopics: topic.subTopics.map(st => ({
        ...st,
        questions: st.questions.map(q =>
          q.id === questionId ? { ...q, isStarred: !q.isStarred } : q
        )
      }))
    }));
    setTopics(updated);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = filteredQuestions.findIndex((q) => q.id === active.id);
      const newIndex = filteredQuestions.findIndex((q) => q.id === over.id);

      const reordered = [...filteredQuestions];
      const [movedItem] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, movedItem);

      addToHistory();
      const updated = await reorderQuestions(topicId, subTopic.id, reordered, topics);
      setTopics(updated);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUpdateName();
    } else if (e.key === 'Escape') {
      setEditName(subTopic.name);
      setIsEditing(false);
    }
  };

  // Hide subtopic if search/filter is active and no questions match
  if ((searchQuery || difficultyFilter) && filteredQuestions.length === 0) {
    return null;
  }

  return (
    <div ref={setNodeRef} style={style} className="bg-gray-50 rounded-lg p-3 border border-gray-200 hover:border-black transition-colors" data-subtopic-id={subTopic.id}>
      <div className="flex items-center gap-2 mb-2">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </button>

        <button onClick={handleToggle} className="text-gray-600 hover:text-gray-900">
          <svg
            className={`w-5 h-5 transition-transform ${subTopic.isExpanded ? 'rotate-90' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleUpdateName}
            className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
        ) : (
          <h3 className="flex-1 font-semibold text-gray-900">{subTopic.name}</h3>
        )}

        <span className="text-sm text-gray-500">
          {filteredQuestions.length} {filteredQuestions.length === 1 ? 'question' : 'questions'}
        </span>

        {!isEditing && (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="p-1.5 text-gray-400 hover:text-primary hover:bg-white rounded"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
            <button
              onClick={() => {
                const event = new CustomEvent('addQuestion');
                document.dispatchEvent(event);
              }}
              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
              title="Add question"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </>
        )}
      </div>

      {subTopic.isExpanded && (
        <div className="space-y-2 ml-7">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={filteredQuestions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  {searchQuery || difficultyFilter ? 'No questions match the filters' : 'No questions yet'}
                </div>
              ) : (
                filteredQuestions.map((question) => (
                  <Question
                    key={question.id}
                    question={question}
                    onUpdate={(updates) => handleUpdateQuestion(question.id, updates)}
                    onDelete={() => handleDeleteQuestion(question.id)}
                    onToggleStar={() => handleToggleStar(question.id)}
                  />
                ))
              )}
            </SortableContext>
          </DndContext>

          <AddQuestionButton onAdd={handleAddQuestion} className="add-question-button" />
        </div>
      )}
    </div>
  );
};
