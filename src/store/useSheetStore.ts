import { create } from 'zustand';
import { SheetState, Topic } from '../types';
import { getSheet } from '../utils/api';

export const useSheetStore = create<SheetState>((set, get) => ({
  topics: [],
  searchQuery: '',
  difficultyFilter: '',
  showStarredOnly: false,
  history: [[]],
  historyIndex: 0,

  setTopics: (topics: Topic[]) => set({ topics }),

  setSearchQuery: (query: string) => set({ searchQuery: query }),

  setDifficultyFilter: (difficulty: string) => set({ difficultyFilter: difficulty }),

  setShowStarredOnly: (show: boolean) => set({ showStarredOnly: show }),

  toggleQuestionStar: (questionId: string) => {
    const { topics } = get();
    const updatedTopics = topics.map(topic => ({
      ...topic,
      subTopics: topic.subTopics.map(subTopic => ({
        ...subTopic,
        questions: subTopic.questions.map(q =>
          q.id === questionId ? { ...q, isStarred: !q.isStarred } : q
        )
      }))
    }));
    set({ topics: updatedTopics });
  },

  addToHistory: () => {
    const { topics, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(topics)));
    set({ 
      history: newHistory.slice(-20), // Keep last 20 states
      historyIndex: Math.min(newHistory.length - 1, 19)
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      set({ 
        topics: JSON.parse(JSON.stringify(history[historyIndex - 1])),
        historyIndex: historyIndex - 1
      });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      set({ 
        topics: JSON.parse(JSON.stringify(history[historyIndex + 1])),
        historyIndex: historyIndex + 1
      });
    }
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
}));

// Initialize data
getSheet().then(topics => {
  useSheetStore.setState({ 
    topics,
    history: [JSON.parse(JSON.stringify(topics))],
    historyIndex: 0
  });
});
