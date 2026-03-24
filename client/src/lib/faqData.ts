import { EXERCISES } from './exercises';

export const FAQS = [
  {
    q: 'Do I need a ChatGPT Plus subscription?',
    a: 'No. PromptFit works with the free tier of ChatGPT. You just need a ChatGPT account to generate workouts. You can also try a sample workout directly on this page without any account.',
  },
  {
    q: 'What data does PromptFit receive?',
    a: 'Only your workout description — things like muscles, duration, and equipment. We never see your ChatGPT conversation, email, or any personal information. Workout plans are stored temporarily (30 days) and are not linked to any user.',
  },
  {
    q: 'Can I use it without ChatGPT?',
    a: `Yes. Browse the exercise library to explore all ${EXERCISES.length} exercises, or try the sample workout on this page. ChatGPT is just the fastest way to generate a custom workout.`,
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes. PromptFit runs entirely in your browser — phone, tablet, or desktop. No app install needed.',
  },
  {
    q: 'Is it free?',
    a: 'Yes, completely free. No subscription, no hidden costs, no premium tier.',
  },
  {
    q: 'How are workouts generated?',
    a: `ChatGPT builds a structured workout plan based on your description and sends it to PromptFit's API. PromptFit validates the exercises against a curated library of ${EXERCISES.length} movements, then renders the workout with animated demos, countdown timers, and voice cues.`,
  },
];
