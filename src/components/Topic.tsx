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
import { Topic as TopicType } from '../types';
import { SubTopic } from './SubTopic';
import { AddSubTopicButton } from './AddSubTopicButton';
import { useSheetStore } from '../store/useSheetStore';
import {
  addSubTopic,
  updateTopic,
  deleteTopic,
  toggleTopic,
  reorderSubTopics,
} from '../utils/api';

interface TopicProps {
  topic: TopicType;
  searchQuery: string;
  difficultyFilter: string;
}

export const Topic: React.FC<TopicProps> = ({ topic, searchQuery, difficultyFilter }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(topic.name);
  const { topics, setTopics, addToHistory } = useSheetStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: topic.id });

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

  const handleToggle = async () => {
    const updated = await toggleTopic(topic.id, topics);
    setTopics(updated);
  };

  const handleUpdateName = async () => {
    if (editName.trim() && editName !== topic.name) {
      addToHistory();
      const updated = await updateTopic(topic.id, editName.trim(), topics);
      setTopics(updated);
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (window.confirm(`Delete topic "${topic.name}" and all its sub-topics?`)) {
      addToHistory();
      const updated = await deleteTopic(topic.id, topics);
      setTopics(updated);
    }
  };

  const handleAddSubTopic = async (name: string) => {
    addToHistory();
    const updated = await addSubTopic(topic.id, name, topics);
    setTopics(updated);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = topic.subTopics.findIndex((st) => st.id === active.id);
      const newIndex = topic.subTopics.findIndex((st) => st.id === over.id);

      const reordered = [...topic.subTopics];
      const [movedItem] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, movedItem);

      addToHistory();
      const updated = await reorderSubTopics(topic.id, reordered, topics);
      setTopics(updated);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUpdateName();
    } else if (e.key === 'Escape') {
      setEditName(topic.name);
      setIsEditing(false);
    }
  };

  const totalQuestions = topic.subTopics.reduce((sum, st) => sum + st.questions.length, 0);

  // Filter subtopics based on search/difficulty to show only those with matching questions
  const filteredSubTopics = searchQuery || difficultyFilter
    ? topic.subTopics.filter((st) => {
        const hasMatchingQuestions = st.questions.some((q) => {
          const matchesSearch = !searchQuery || q.title.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesDifficulty = !difficultyFilter || q.difficulty === difficultyFilter;
          return matchesSearch && matchesDifficulty;
        });
        return hasMatchingQuestions;
      })
    : topic.subTopics;

  // Hide topic if search/filter is active and no subtopics have matching questions
  if ((searchQuery || difficultyFilter) && filteredSubTopics.length === 0) {
    return null;
  }

  return (
    <div ref={setNodeRef} style={style} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:border-black transition-colors overflow-hidden" data-topic-id={topic.id}>
      <div className="h-1 bg-yellow-400"></div>
      <div className="p-4">
      <div className="flex items-center gap-3 mb-2">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </button>

        <button onClick={handleToggle} className="text-gray-600 hover:text-gray-900">
          <svg
            className={`w-6 h-6 transition-transform ${topic.isExpanded ? 'rotate-90' : ''}`}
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
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-lg font-bold focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
        ) : (
          <h2 className="flex-1 text-xl font-bold text-gray-900">{topic.name}</h2>
        )}

        <span className="text-sm text-gray-500">
          {totalQuestions} {totalQuestions === 1 ? 'question' : 'questions'}
        </span>

        {!isEditing && (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 text-gray-400 hover:text-primary hover:bg-gray-50 rounded"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
            <button
              onClick={async () => {
                if (!topic.isExpanded) {
                  await handleToggle();
                  // Give React a moment to render the expanded content
                  setTimeout(() => {
                    const element = document.querySelector(`[data-topic-id="${topic.id}"] .add-subtopic-button`);
                    if (element instanceof HTMLButtonElement) {
                      element.click();
                    }
                  }, 0);
                } else {
                  const element = document.querySelector(`[data-topic-id="${topic.id}"] .add-subtopic-button`);
                  if (element instanceof HTMLButtonElement) {
                    element.click();
                  }
                }
              }}
              className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
              title="Add sub-topic"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </>
        )}
      </div>

      {topic.isExpanded && (
        <div className="space-y-2 ml-9">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={filteredSubTopics.map((st) => st.id)} strategy={verticalListSortingStrategy}>
              {filteredSubTopics.map((subTopic) => (
                <SubTopic
                  key={subTopic.id}
                  topicId={topic.id}
                  subTopic={subTopic}
                  searchQuery={searchQuery}
                  difficultyFilter={difficultyFilter}
                />
              ))}
            </SortableContext>
          </DndContext>

          {filteredSubTopics.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">No sub-topics yet</div>
          )}

          <AddSubTopicButton onAdd={handleAddSubTopic} placeholder="Add sub-topic..." className="add-subtopic-button" />
        </div>
      )}
      </div>
    </div>
  );
};
