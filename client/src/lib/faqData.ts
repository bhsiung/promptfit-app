import { EXERCISES } from './exercises';

export const FAQS = [
  {
    q: 'How is this different from other workout apps?',
    a: 'Most apps give you the same routine for everyone. PromptFit is a coaching conversation — you tell your AI coach your goals, equipment, schedule, and how you feel today. It builds a workout around you, and gets smarter the more you use it.',
  },
  {
    q: 'Which AI assistants can I use?',
    a: 'Any AI agent or chat client that supports MCP (Model Context Protocol) — such as Claude, ChatGPT, Cursor, or Antigravity. You can also try sample workouts directly on this page without any AI.',
  },
  {
    q: 'Does the coach actually remember my history?',
    a: 'Yes — within the same conversation thread, your coach tracks your workouts, preferences, and feedback. Keep training in the same thread for the best experience. If you start a new chat, your coach will ask for a quick recap.',
  },
  {
    q: 'What data does PromptFit receive?',
    a: 'Only your workout description — things like muscles, duration, and equipment. We never see your conversations, email, or personal information. Workout plans are stored temporarily (30 days) and are not linked to any user.',
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes. PromptFit runs entirely in your browser — phone, tablet, or desktop. No app install needed.',
  },
  {
    q: 'Is it free?',
    a: 'Yes, completely free. No subscription, no hidden costs, no premium tier. Your AI coach and all workouts are free forever.',
  },
  {
    q: 'How many exercises are available?',
    a: `${EXERCISES.length} curated exercises across lower body, push, pull, core, and conditioning — each with animated demos and coaching tips.`,
  },
];
