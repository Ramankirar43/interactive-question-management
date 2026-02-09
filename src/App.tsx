import { useEffect } from 'react';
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
import { Topic } from './components/Topic';
import { AddButton } from './components/AddButton';
import { SearchBar } from './components/SearchBar';
import { FilterBar } from './components/FilterBar';
import { useSheetStore } from './store/useSheetStore';
import { addTopic, reorderTopics } from './utils/api';

function App() {
  const {
    topics,
    setTopics,
    searchQuery,
    setSearchQuery,
    difficultyFilter,
    setDifficultyFilter,
    showStarredOnly,
    setShowStarredOnly,
    addToHistory,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useSheetStore();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo()) undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        if (canRedo()) redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo]);

  const handleAddTopic = async (name: string) => {
    addToHistory();
    const updated = await addTopic(name, topics);
    setTopics(updated);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = topics.findIndex((t) => t.id === active.id);
      const newIndex = topics.findIndex((t) => t.id === over.id);

      const reordered = [...topics];
      const [movedItem] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, movedItem);

      addToHistory();
      const updated = await reorderTopics(reordered);
      setTopics(updated);
    }
  };

  // Filter topics to show only those with matching questions (for display purposes)
  const visibleTopics = (searchQuery || difficultyFilter)
    ? topics.filter((topic) => {
        return topic.subTopics.some((st) => {
          return st.questions.some((q) => {
            const matchesSearch = !searchQuery || q.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesDifficulty = !difficultyFilter || q.difficulty === difficultyFilter;
            return matchesSearch && matchesDifficulty;
          });
        });
      })
    : topics;

  // Get all starred questions
  const starredQuestions = topics.reduce((acc: any[], topic) => {
    topic.subTopics.forEach((subTopic) => {
      subTopic.questions.forEach((question) => {
        if (question.isStarred) {
          acc.push({ ...question, topicId: topic.id, topicName: topic.name, subTopicId: subTopic.id, subTopicName: subTopic.name });
        }
      });
    });
    return acc;
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Interactive Question Management Sheet</h1>
          <p className="text-gray-600">Organize your coding practice questions by topics and difficulty</p>
        </header>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
            <div className="flex-1 w-full md:w-auto">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
            </div>
            <FilterBar value={difficultyFilter} onChange={setDifficultyFilter} topics={topics} />
          </div>

          <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
            <div className="flex gap-2">
              <button
                onClick={() => setShowStarredOnly(false)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  !showStarredOnly
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="View all questions"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                All Questions
              </button>
              <button
                onClick={() => setShowStarredOnly(true)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  showStarredOnly
                    ? 'bg-yellow-400 text-white hover:bg-yellow-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Toggle starred questions"
              >
                <svg className="w-5 h-5" fill={showStarredOnly ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Starred
              </button>
            </div>
            <AddButton onAdd={handleAddTopic} placeholder="Add topic..." className="ml-auto" />
            <button
              onClick={undo}
              disabled={!canUndo()}
              className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg transition-colors ${
                canUndo()
                  ? 'text-gray-700 hover:bg-gray-100'
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              title="Undo (Ctrl/Cmd + Z)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
              Undo
            </button>
            <button
              onClick={redo}
              disabled={!canRedo()}
              className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg transition-colors ${
                canRedo()
                  ? 'text-gray-700 hover:bg-gray-100'
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              title="Redo (Ctrl/Cmd + Y)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
              </svg>
              Redo
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {showStarredOnly ? (
            <>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Starred Questions</h2>
                {starredQuestions.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No starred questions yet</p>
                ) : (
                  <div className="space-y-4">
                    {starredQuestions.map((question) => (
                      <div key={question.id} className="border border-gray-200 rounded-lg p-4 hover:border-black transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900">{question.title}</h3>
                              <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">{question.topicName}</span>
                              <span className="text-xs px-2 py-1 rounded bg-gray-50 text-gray-600">{question.subTopicName}</span>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap mt-2">
                              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                question.difficulty.toLowerCase() === 'easy' ? 'text-green-600 bg-green-50' :
                                question.difficulty.toLowerCase() === 'medium' ? 'text-yellow-600 bg-yellow-50' :
                                'text-red-600 bg-red-50'
                              }`}>
                                {question.difficulty}
                              </span>
                              <span className="text-xs text-gray-500">{question.platform}</span>
                            </div>
                            {question.resource && (
                              <a
                                href={question.resource}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-primary hover:underline mt-2 inline-block"
                              >
                                View Problem →
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={visibleTopics.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                  {visibleTopics.map((topic) => (
                    <Topic
                      key={topic.id}
                      topic={topic}
                      searchQuery={searchQuery}
                      difficultyFilter={difficultyFilter}
                    />
                  ))}
                </SortableContext>
              </DndContext>

              {visibleTopics.length === 0 && (
                <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
                  <svg
                    className="w-16 h-16 mx-auto text-gray-300 mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {topics.length === 0 ? 'No topics yet' : 'No questions match your search'}
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {topics.length === 0
                      ? 'Get started by adding your first topic'
                      : 'Try adjusting your search or difficulty filter'}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
