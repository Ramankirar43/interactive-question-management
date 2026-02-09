import { Topic, SubTopic, Question } from '../types';
import sheet from '../data/sheet.json';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Load initial data from the uploaded JSON
const loadInitialData = (): Topic[] => {
  // Support both shapes: direct `questions` or nested under `data.questions`.
  const rawData: any[] = (sheet as any).questions ?? (sheet as any).data?.questions ?? [];

  const topicMap = new Map<string, Topic>();

  rawData.forEach((item: any, index: number) => {
    const topicName = item.topic;
    const subTopicName = item.subTopic;

    if (!topicMap.has(topicName)) {
      topicMap.set(topicName, {
        id: `topic-${topicName.toLowerCase().replace(/\s+/g, '-')}`,
        name: topicName,
        subTopics: [],
        order: topicMap.size,
        isExpanded: false,
      });
    }

    const topic = topicMap.get(topicName)!;
    let subTopic = topic.subTopics.find(st => st.name === subTopicName);

    if (!subTopic) {
      subTopic = {
        id: `subtopic-${topicName.toLowerCase().replace(/\s+/g, '-')}-${subTopicName.toLowerCase().replace(/\s+/g, '-')}`,
        name: subTopicName,
        questions: [],
        order: topic.subTopics.length,
        isExpanded: false,
      };
      topic.subTopics.push(subTopic);
    }

    const rawQuestionId = item.questionId;
    const qId = item._id ?? (typeof rawQuestionId === 'object' ? rawQuestionId._id ?? rawQuestionId.id : rawQuestionId) ?? index;

    const question: Question = {
      id: `question-${qId}`,
      questionId: String(typeof rawQuestionId === 'object' ? (rawQuestionId.id ?? rawQuestionId._id ?? qId) : (rawQuestionId ?? qId)),
      title: item.title ?? item.name ?? '',
      resource: item.resource ?? '',
      difficulty: (rawQuestionId && rawQuestionId.difficulty) ?? item.difficulty ?? '',
      platform: (rawQuestionId && rawQuestionId.platform) ?? item.platform ?? '',
      problemUrl: (rawQuestionId && rawQuestionId.problemUrl) ?? item.problemUrl ?? '',
      order: subTopic.questions.length,
    };

    subTopic.questions.push(question);
  });

  return Array.from(topicMap.values());
};

export const getSheet = async (): Promise<Topic[]> => {
  await delay(100);
  return loadInitialData();
};

export const addTopic = async (name: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  const newTopic: Topic = {
    id: `topic-${Date.now()}`,
    name,
    subTopics: [],
    order: 0,
    isExpanded: false,
  };
  const updated = [newTopic, ...topics];
  return updated.map((t, idx) => ({ ...t, order: idx }));
};

export const updateTopic = async (id: string, name: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  return topics.map(t => t.id === id ? { ...t, name } : t);
};

export const deleteTopic = async (id: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  return topics.filter(t => t.id !== id).map((t, idx) => ({ ...t, order: idx }));
};

export const toggleTopic = async (id: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(20);
  return topics.map(t => t.id === id ? { ...t, isExpanded: !t.isExpanded } : t);
};

export const addSubTopic = async (topicId: string, name: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      const newSubTopic: SubTopic = {
        id: `subtopic-${Date.now()}`,
        name,
        questions: [],
        order: topic.subTopics.length,
        isExpanded: true,
      };
      return { ...topic, subTopics: [...topic.subTopics, newSubTopic] };
    }
    return topic;
  });
};

export const updateSubTopic = async (topicId: string, subTopicId: string, name: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return {
        ...topic,
        subTopics: topic.subTopics.map(st => st.id === subTopicId ? { ...st, name } : st)
      };
    }
    return topic;
  });
};

export const deleteSubTopic = async (topicId: string, subTopicId: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return {
        ...topic,
        subTopics: topic.subTopics.filter(st => st.id !== subTopicId).map((st, idx) => ({ ...st, order: idx }))
      };
    }
    return topic;
  });
};

export const toggleSubTopic = async (topicId: string, subTopicId: string, topics: Topic[]): Promise<Topic[]> => {
  await delay(20);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return {
        ...topic,
        subTopics: topic.subTopics.map(st => st.id === subTopicId ? { ...st, isExpanded: !st.isExpanded } : st)
      };
    }
    return topic;
  });
};

export const addQuestion = async (
  topicId: string,
  subTopicId: string,
  question: Omit<Question, 'id' | 'order'>,
  topics: Topic[]
): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return {
        ...topic,
        subTopics: topic.subTopics.map(st => {
          if (st.id === subTopicId) {
            const newQuestion: Question = {
              ...question,
              id: `question-${Date.now()}`,
              order: st.questions.length,
            };
            return { ...st, questions: [...st.questions, newQuestion] };
          }
          return st;
        })
      };
    }
    return topic;
  });
};

export const updateQuestion = async (
  topicId: string,
  subTopicId: string,
  questionId: string,
  updates: Partial<Question>,
  topics: Topic[]
): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return {
        ...topic,
        subTopics: topic.subTopics.map(st => {
          if (st.id === subTopicId) {
            return {
              ...st,
              questions: st.questions.map(q => q.id === questionId ? { ...q, ...updates } : q)
            };
          }
          return st;
        })
      };
    }
    return topic;
  });
};

export const deleteQuestion = async (
  topicId: string,
  subTopicId: string,
  questionId: string,
  topics: Topic[]
): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return {
        ...topic,
        subTopics: topic.subTopics.map(st => {
          if (st.id === subTopicId) {
            return {
              ...st,
              questions: st.questions.filter(q => q.id !== questionId).map((q, idx) => ({ ...q, order: idx }))
            };
          }
          return st;
        })
      };
    }
    return topic;
  });
};

export const reorderTopics = async (topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  return topics.map((t, idx) => ({ ...t, order: idx }));
};

export const reorderSubTopics = async (topicId: string, subTopics: SubTopic[], topics: Topic[]): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return { ...topic, subTopics: subTopics.map((st, idx) => ({ ...st, order: idx })) };
    }
    return topic;
  });
};

export const reorderQuestions = async (
  topicId: string,
  subTopicId: string,
  questions: Question[],
  topics: Topic[]
): Promise<Topic[]> => {
  await delay(50);
  return topics.map(topic => {
    if (topic.id === topicId) {
      return {
        ...topic,
        subTopics: topic.subTopics.map(st => {
          if (st.id === subTopicId) {
            return { ...st, questions: questions.map((q, idx) => ({ ...q, order: idx })) };
          }
          return st;
        })
      };
    }
    return topic;
  });
};
