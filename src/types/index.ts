export interface Question {
  id: string;
  questionId: string;
  title: string;
  resource: string;
  difficulty: string;
  platform: string;
  problemUrl: string;
  order: number;
  isStarred?: boolean;
  tag?: string;
}

export interface SubTopic {
  id: string;
  name: string;
  questions: Question[];
  order: number;
  isExpanded: boolean;
  tag?: string;
}

export interface Topic {
  id: string;
  name: string;
  subTopics: SubTopic[];
  order: number;
  isExpanded: boolean;
}

export interface SheetState {
  topics: Topic[];
  searchQuery: string;
  difficultyFilter: string;
  showStarredOnly: boolean;
  history: Topic[][];
  historyIndex: number;
  setTopics: (topics: Topic[]) => void;
  setSearchQuery: (query: string) => void;
  setDifficultyFilter: (difficulty: string) => void;
  setShowStarredOnly: (show: boolean) => void;
  toggleQuestionStar: (questionId: string) => void;
  addToHistory: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}
