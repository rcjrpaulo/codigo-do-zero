// Keys accepted in the front matter of each document type.
export const SCHEMAS = {
  lesson: {
    title: { type: 'text', required: true, max: 70 },
    description: { type: 'text', required: true, min: 60, max: 170 },
    minutes: { type: 'integer', required: true, min: 5, max: 180 },
    status: { type: 'options', required: true, options: ['complete', 'skeleton'] },
    objectives: { type: 'list', required: true, min: 2 },
    'planned-exercises': { type: 'list' },
  },
  exercise: {
    title: { type: 'text', required: true, max: 70 },
    description: { type: 'text', required: true, min: 50, max: 170 },
    topic: { type: 'text', required: true },
    level: { type: 'options', required: true, options: ['easy', 'medium', 'hard'] },
  },
  error: {
    title: { type: 'text', required: true, max: 75 },
    description: { type: 'text', required: true, min: 60, max: 170 },
    error: { type: 'text', required: true },
    summary: { type: 'text', required: true, max: 200 },
    order: { type: 'integer', required: true, min: 1, max: 999 },
  },
  guide: {
    title: { type: 'text', required: true, max: 75 },
    description: { type: 'text', required: true, min: 60, max: 170 },
    summary: { type: 'text', required: true, max: 220 },
    order: { type: 'integer', required: true, min: 1, max: 999 },
    updated: { type: 'date', required: true },
  },
};
