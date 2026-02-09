# Interactive Question Management Sheet

Single-page web application for managing coding interview questions organized by topics and sub-topics with full drag-and-drop functionality.

## Features
CLICK Add button to create new topic , 

### Core Functionality
- **Hierarchical Organization**: Topics → Sub-Topics → Questions
- **Full CRUD Operations**: Create, Read, Update, Delete for all entities
- **Drag & Drop Reordering**: Reorder topics, sub-topics, and questions using @dnd-kit
- **Inline Editing**: Edit names and details without modal dialogs
- **Expand/Collapse**: Show or hide topics and sub-topics for better organization
- **Confirmation Dialogs**: Safe deletion with confirmation prompts

### Bonus Features (Beyond Codolio)
1. **Advanced Search**: Real-time search across all questions by title
2. **Difficulty Filtering**: Filter questions by Easy, Medium, or Hard difficulty
3. **Undo/Redo System**: Full state history with keyboard shortcuts (Ctrl/Cmd + Z for undo, Ctrl/Cmd + Y for redo)
4. **Keyboard Support**: Navigate and manipulate the interface using keyboard shortcuts

### UI/UX Highlights
- Clean, minimal design inspired by modern productivity tools
- Responsive layout that works on all screen sizes
- Smooth animations and transitions
- Visual feedback for drag operations
- Color-coded difficulty badges (Green/Yellow/Red)
- Empty state handling with helpful prompts

## Tech Stack

- **Frontend Framework**: React 18 with Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Drag & Drop**: @dnd-kit
- **Data Persistence**: In-memory (Zustand store)

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Clone or extract the project:
```bash
cd interactive-question-sheet
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

The production build will be available in the `dist` directory.

## Design Decisions

### Architecture
- **Component-Based**: Modular components (Topic, SubTopic, Question) with clear separation of concerns
- **Simulated API Layer**: All CRUD operations go through async functions in `utils/api.ts` to simulate real API calls
- **Centralized State**: Zustand provides a simple, performant global state without the complexity of Redux
- **Type Safety**: Full TypeScript coverage for better developer experience and fewer runtime errors

### Data Structure
```typescript
Topic {
  id: string
  name: string
  subTopics: SubTopic[]
  order: number
  isExpanded: boolean
}

SubTopic {
  id: string
  name: string
  questions: Question[]
  order: number
  isExpanded: boolean
}

Question {
  id: string
  questionId: string
  title: string
  resource: string
  difficulty: string
  platform: string
  problemUrl: string
  order: number
}
```

### State Management
- **Zustand Store**: Lightweight alternative to Redux with minimal boilerplate
- **History System**: Maintains last 20 states for undo/redo functionality
- **Optimistic Updates**: UI updates immediately while async operations run in background

### Drag & Drop
- **@dnd-kit**: Modern, accessible drag-and-drop library with excellent TypeScript support
- **Nested Contexts**: Separate DnD contexts for topics, sub-topics, and questions
- **Keyboard Support**: Full keyboard navigation for accessibility

### UI/UX Philosophy
- **Inline Editing**: Click to edit, Enter to save, Escape to cancel
- **Progressive Disclosure**: Expand/collapse to manage information density
- **Visual Hierarchy**: Clear distinction between topics (bold, large), sub-topics (medium), and questions (cards)
- **Responsive Design**: Mobile-first approach with Tailwind's responsive utilities

## Bonus Feature: Undo/Redo System

The undo/redo system is a powerful feature that sets this app apart:

### How It Works
1. **State History**: Every mutating operation (add, update, delete, reorder) saves a snapshot to history
2. **Circular Buffer**: Maintains last 20 states to prevent memory bloat
3. **Keyboard Shortcuts**: 
   - Undo: `Ctrl/Cmd + Z`
   - Redo: `Ctrl/Cmd + Shift + Z` or `Ctrl/Cmd + Y`
4. **Deep Cloning**: Uses JSON serialization for safe state snapshots

### Implementation Details
```typescript
addToHistory: () => {
  const { topics, history, historyIndex } = get();
  const newHistory = history.slice(0, historyIndex + 1);
  newHistory.push(JSON.parse(JSON.stringify(topics)));
  set({ 
    history: newHistory.slice(-20),
    historyIndex: Math.min(newHistory.length - 1, 19)
  });
}
```

### Why This Matters
- **Safety**: Users can experiment without fear of losing data
- **Productivity**: Quick recovery from mistakes
- **Professional Feel**: Expected feature in modern productivity tools

## File Structure Explanation

```
src/
├── components/
│   ├── Topic.tsx           # Top-level topic component with drag-drop
│   ├── SubTopic.tsx        # Sub-topic component with nested drag-drop
│   ├── Question.tsx        # Individual question card
│   ├── AddButton.tsx       # Reusable add button with inline input
│   ├── SearchBar.tsx       # Search input with clear button
│   └── FilterBar.tsx       # Difficulty filter buttons
├── store/
│   └── useSheetStore.ts    # Zustand store with undo/redo
├── types/
│   └── index.ts            # TypeScript interfaces
├── utils/
│   └── api.ts              # Simulated API functions
├── App.tsx                 # Main app component
└── main.tsx                # React entry point
```

## Usage Guide

### Managing Topics
- **Add**: Click "Add" at the bottom
- **Edit**: Click the pencil icon or click on the name
- **Delete**: Click the trash icon (confirms before deletion)
- **Reorder**: Drag the handle (≡) icon
- **Expand/Collapse**: Click the arrow icon

### Managing Sub-Topics
- Same operations as topics, nested within topic sections

### Managing Questions
- **Add**: Click "Add question..." within a sub-topic
- **Edit**: Click the pencil icon to edit title and resource URL
- **View Problem**: Click "View Problem →" to open in new tab
- **Difficulty Badge**: Color-coded (Green=Easy, Yellow=Medium, Red=Hard)

### Filtering & Search
- **Search**: Type in the search bar to filter questions by title
- **Filter**: Click difficulty buttons to show only Easy/Medium/Hard questions
- **Clear**: Click the X in search bar or "All" in filters

