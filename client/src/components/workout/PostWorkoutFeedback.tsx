/**
 * PostWorkoutFeedback — Optional feedback prompt after workout completion
 *
 * Design: Morning Linen tokens. Non-intrusive — user can skip at any time.
 * Submits to POST /api/feedback with source: "site".
 */

import { useState } from 'react';
import { Send, X } from 'lucide-react';
import { track } from '@/lib/analytics';
import type { FeedbackCategory } from '@/lib/feedback';

interface PostWorkoutFeedbackProps {
  /** Workout context auto-attached to feedback (exercise IDs, duration, etc.) */
  workoutContext: string;
  /** Called when the user submits or dismisses */
  onDismiss: () => void;
}

type Rating = 'great' | 'ok' | 'needs-work';

const RATINGS: { value: Rating; label: string; icon: string }[] = [
  { value: 'great', label: 'Great', icon: '+' },
  { value: 'ok', label: 'OK', icon: '~' },
  { value: 'needs-work', label: 'Needs work', icon: '-' },
];

function ratingToCategory(rating: Rating): FeedbackCategory | null {
  switch (rating) {
    case 'great': return null; // positive — no issue needed
    case 'ok': return 'ux';
    case 'needs-work': return 'bug';
  }
}

export function PostWorkoutFeedback({ workoutContext, onDismiss }: PostWorkoutFeedbackProps) {
  const [rating, setRating] = useState<Rating | null>(null);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  function handleSkip() {
    track('feedback_skipped');
    onDismiss();
  }

  async function handleSubmit() {
    if (!rating) return;

    const category = ratingToCategory(rating);

    // "Great" — just track analytics, no issue needed
    if (!category) {
      track('feedback_submitted', { feedback_category: 'positive', feedback_rating: rating });
      setStatus('sent');
      setTimeout(onDismiss, 1500);
      return;
    }

    const fullMessage = message.trim()
      ? `[${rating}] ${message.trim()}`
      : `Rated workout as "${rating}"`;

    setStatus('sending');

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          message: fullMessage,
          context: workoutContext,
          source: 'site',
        }),
      });

      if (res.ok) {
        setStatus('sent');
        track('feedback_submitted', { feedback_category: category, feedback_rating: rating });
        setTimeout(onDismiss, 1500);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div
        data-testid="feedback-thanks"
        style={{
          background: '#FDFAF5',
          border: '1px solid #DDD0BA',
          borderRadius: 16,
          padding: '20px 24px',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 20,
            fontWeight: 400,
            color: '#2C2018',
          }}
        >
          Thank you!
        </p>
        <p
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: 13,
            color: '#B09878',
            marginTop: 4,
          }}
        >
          Your feedback helps us improve.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="post-workout-feedback"
      style={{
        background: '#FDFAF5',
        border: '1px solid #DDD0BA',
        borderRadius: 16,
        padding: '20px 24px',
        position: 'relative',
      }}
    >
      {/* Skip button */}
      <button
        data-testid="feedback-skip"
        onClick={handleSkip}
        aria-label="Skip feedback"
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: 4,
          color: '#B09878',
        }}
      >
        <X size={18} />
      </button>

      {/* Heading */}
      <p
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 18,
          fontWeight: 400,
          color: '#2C2018',
          marginBottom: 4,
        }}
      >
        How was your workout?
      </p>
      <p
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: 12,
          color: '#B09878',
          marginBottom: 16,
        }}
      >
        Quick feedback helps us improve.
      </p>

      {/* Rating buttons */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        {RATINGS.map((r) => {
          const isSelected = rating === r.value;
          return (
            <button
              key={r.value}
              data-testid={`feedback-rating-${r.value}`}
              onClick={() => setRating(r.value)}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '10px 8px',
                borderRadius: 12,
                border: `1.5px solid ${isSelected ? '#8B6F47' : '#DDD0BA'}`,
                background: isSelected ? '#F3EDE3' : 'transparent',
                cursor: 'pointer',
                transition: 'all 150ms ease',
              }}
            >
              <span
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: 22,
                  fontWeight: 600,
                  color: isSelected ? '#8B6F47' : '#B09878',
                  lineHeight: 1,
                }}
              >
                {r.icon}
              </span>
              <span
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: 11,
                  fontWeight: isSelected ? 500 : 400,
                  color: isSelected ? '#2C2018' : '#B09878',
                }}
              >
                {r.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Optional text field — appears after rating selection */}
      {rating && (
        <textarea
          data-testid="feedback-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What could be better?"
          rows={2}
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid #DDD0BA',
            background: '#F9F5EE',
            fontFamily: "'Outfit', sans-serif",
            fontSize: 13,
            color: '#2C2018',
            resize: 'none',
            outline: 'none',
            marginBottom: 12,
            boxSizing: 'border-box',
          }}
        />
      )}

      {/* Submit */}
      {rating && (
        <button
          data-testid="feedback-submit"
          onClick={handleSubmit}
          disabled={status === 'sending'}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '10px 0',
            borderRadius: 99,
            border: 'none',
            background: '#2C2018',
            color: '#F9F5EE',
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 500,
            fontSize: 14,
            cursor: status === 'sending' ? 'default' : 'pointer',
            opacity: status === 'sending' ? 0.6 : 1,
            transition: 'opacity 150ms ease',
          }}
        >
          <Send size={14} />
          {status === 'sending' ? 'Sending...' : 'Send Feedback'}
        </button>
      )}

      {/* Error message */}
      {status === 'error' && (
        <p
          data-testid="feedback-error"
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: 12,
            color: '#C04A35',
            marginTop: 8,
            textAlign: 'center',
          }}
        >
          Something went wrong. Please try again.
        </p>
      )}
    </div>
  );
}
