# Component API Documentation

Key component props and usage patterns for PromptFit.

---

## Workout Player Components

### ExerciseAnimation

**File:** `/client/src/components/workout/ExerciseAnimation.tsx`

Displays exercise animation with frame selection.

```tsx
interface ExerciseAnimationProps {
  exerciseId: string;           // Exercise ID: 'push_up', 'squat', etc.
  side?: 'bilateral' | 'left' | 'right';  // Default: 'bilateral'
  frameNumber?: number;         // Current frame: 0-N
  size?: 300 | 512;            // Image width in px. Default: 300
  onClick?: () => void;        // Click handler (optional)
  className?: string;          // Tailwind classes (optional)
}

// Example
<ExerciseAnimation
  exerciseId="push_up"
  side="bilateral"
  frameNumber={2}
  size={size > 768 ? 512 : 300}
/>
```

**Usage:**

- **Library:** Show first frame of exercise
- **Detail Page:** Show all frames in carousel
- **Player:** Cycle frames on timer tick

**Fallback:** Returns placeholder if animation files missing

---

### ExerciseInfoCard

**File:** `/client/src/components/workout/ExerciseInfoCard.tsx`

Shows exercise details: name, muscles, duration, reps, difficulty.

```tsx
interface ExerciseInfoCardProps {
  step: WorkoutStep;           // Current workout step
  exercise: Exercise;          // Exercise definition (from exercises.ts)
  isRest?: boolean;           // Show "Rest" state. Default: false
  countdownMs?: number;       // Time remaining in ms
  totalMs?: number;           // Total duration in ms
}

// Example
<ExerciseInfoCard
  step={steps[currentIndex]}
  exercise={getExercise(steps[currentIndex].exercise_id)!}
  countdownMs={remainingMs}
  totalMs={totalDurationMs}
/>
```

**Displays:**
- Exercise name (translated)
- Muscles worked
- Duration / Reps
- Difficulty level
- Pro tips (in encouraging mode)

---

### ExerciseAnimation

**File:** `/client/src/components/workout/ExerciseAnimation.tsx`

Shows frame-by-frame animation of exercise.

```tsx
<ExerciseAnimation
  exerciseId="push_up"
  frameNumber={currentFrame}
  size={300}
/>
```

---

### LiquidFill

**File:** `/client/src/components/workout/LiquidFill.tsx`

Animated liquid fill timer (circular).

```tsx
interface LiquidFillProps {
  percentage: number;          // 0-100, progress percentage
  color?: string;             // Hex color. Default: #7A9070 (sage)
  size?: number;              // Diameter in px. Default: 200
  animated?: boolean;         // Animate fill. Default: true
}

// Example
<LiquidFill
  percentage={(elapsed / duration) * 100}
  color="#7A9070"
  size={200}
  animated
/>
```

**Used by:** Player during exercise/rest phases

---

### StepProgressBar

**File:** `/client/src/components/workout/StepProgressBar.tsx`

Horizontal progress bar showing overall workout progress.

```tsx
interface StepProgressBarProps {
  current: number;             // Current step index
  total: number;              // Total steps in workout
  className?: string;         // Tailwind classes
}

// Example
<StepProgressBar current={stepIndex} total={steps.length} />
```

**Shows:** Visual progress through workout (e.g., 5/12)

---

### WorkoutControls

**File:** `/client/src/components/workout/WorkoutControls.tsx`

Play/pause, prev/next exercise buttons.

```tsx
interface WorkoutControlsProps {
  isPlaying: boolean;          // Currently playing?
  canGoPrev: boolean;         // Can go to previous step?
  canGoNext: boolean;         // Can go to next step?
  onPlay: () => void;         // Play callback
  onPause: () => void;        // Pause callback
  onPrev: () => void;         // Previous step callback
  onNext: () => void;         // Next step callback
  className?: string;         // Tailwind classes
}

// Example
<WorkoutControls
  isPlaying={isPlaying}
  canGoPrev={stepIndex > 0}
  canGoNext={stepIndex < steps.length - 1}
  onPlay={play}
  onPause={pause}
  onPrev={prevStep}
  onNext={nextStep}
/>
```

**Design:** Frosted glass pill buttons (Apple style)

---

### VoicePicker

**File:** `/client/src/components/workout/VoicePicker.tsx`

Toggle between voice modes: Mute / Default / Encouraging.

```tsx
interface VoicePickerProps {
  value: 'mute' | 'default' | 'encouraging';
  onChange: (mode: 'mute' | 'default' | 'encouraging') => void;
  className?: string;
}

// Example
<VoicePicker
  value={voiceMode}
  onChange={setVoiceMode}
/>
```

**Storage:** Persists to localStorage as `voiceMode`

---

### PostWorkoutFeedback

**File:** `/client/src/components/workout/PostWorkoutFeedback.tsx`

Post-completion survey for next workout adjustment.

```tsx
interface PostWorkoutFeedbackProps {
  onSubmit: (feedback: WorkoutFeedback) => void;
  onSkip?: () => void;
}

// Example
<PostWorkoutFeedback
  onSubmit={(fb) => submitFeedback(fb)}
  onSkip={() => navigate('/programs')}
/>
```

**Questions:**
- How was the difficulty?
- Any body parts feeling sore?
- Would you repeat this workout?

---

### CompletionScreen

**File:** `/client/src/components/workout/CompletionScreen.tsx`

Workout finished screen with stats and next actions.

```tsx
interface CompletionScreenProps {
  workout: WorkoutPlan;
  stats: {
    totalDuration: number;     // Milliseconds
    caloriesBurned: number;
    exercisesCompleted: number;
  };
  onTalkToCoach?: () => void;
  onBrowsePrograms?: () => void;
  onRestart?: () => void;
}

// Example
<CompletionScreen
  workout={currentWorkout}
  stats={{
    totalDuration: 900000,
    caloriesBurned: 150,
    exercisesCompleted: 8,
  }}
  onTalkToCoach={openChat}
  onBrowsePrograms={() => navigate('/programs')}
/>
```

**Shows:**
- Completion message
- Stats (duration, calories, exercise count)
- Coach snippet (for retention)
- CTA buttons

---

## Layout Components

### DashboardLayout

**File:** `/client/src/components/DashboardLayout.tsx`

Main app container with resizable sidebar.

```tsx
interface DashboardLayoutProps {
  children: React.ReactNode;
}

// Example
<DashboardLayout>
  <Pages />
</DashboardLayout>
```

**Features:**
- Sidebar with collapsible navigation
- Resizable sidebar (stored in localStorage)
- Mobile responsive

---

### SiteHeader

**File:** `/client/src/components/SiteHeader.tsx`

Top navigation bar with logo, menu, language switcher.

```tsx
// No props
<SiteHeader />
```

**Shows:**
- PromptFit logo (clickable → home)
- Nav links: Programs, Library, Talk to Coach
- Language switcher dropdown

---

### SiteLogo

**File:** `/client/src/components/SiteLogo.tsx`

Reusable logo component.

```tsx
interface SiteLogoProps {
  size?: number;             // Logo mark size in px. Default: 44
  showWordmark?: boolean;    // Show "PromptFit" text. Default: true
  className?: string;       // Tailwind classes
}

// Example
<SiteLogo size={44} showWordmark={true} />  // Full logo
<SiteLogo size={32} showWordmark={false} /> // Icon only
```

**Used by:**
- SiteHeader
- Footer
- Navigation

---

## Page Components

### Home

**File:** `/client/src/pages/Home.tsx`

Landing page with hero, sections, and sample workout.

**Sections:**
- Hero section
- How It Works (4-step process)
- Value Pillars (3 benefits)
- Who It's For (testimonials)
- Sample Workout (try-without-chat CTA)
- FAQ
- Trust Signals

---

### Library

**File:** `/client/src/pages/Library.tsx`

Exercise database browser with filters.

**Features:**
- Search by name
- Filter by muscle group, equipment, difficulty
- Exercise cards with animations
- Detail page link

---

### Programs

**File:** `/client/src/pages/Programs.tsx`

Workout programs organized by goal.

**Features:**
- Category filter (Quick, Core, Lower, Upper, Cardio, Mobility)
- Program cards with image, description, stats
- Start workout button (creates plan, navigates to player)

---

### Detail

**File:** `/client/src/pages/Detail.tsx`

Individual exercise detail page.

**Shows:**
- Full exercise name & description
- Muscle groups targeted
- Difficulty level
- Step-by-step instructions
- Animation carousel (all frames)
- Related exercises
- Add to custom workout link

---

### Player

**File:** `/client/src/pages/Player.tsx`

Main workout player / exercise execution.

**Features:**
- Exercise animation (frame-by-frame)
- Info card (name, duration, reps)
- Progress bar (overall and current step)
- Timer (liquid fill or perimeter)
- Play/pause/skip controls
- Voice mode selector
- Completion screen at end

---

## UI Components (Radix/shadcn)

### Button

```tsx
<Button
  onClick={() => {}}
  variant="default"  // 'default' | 'secondary' | 'outline' | 'ghost' | 'link'
  size="md"         // 'sm' | 'md' | 'lg'
  disabled={false}
>
  Click Me
</Button>
```

### Card

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

### Dialog

```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
    </DialogHeader>
    Content here
  </DialogContent>
</Dialog>
```

### Sidebar

```tsx
<SidebarProvider>
  <Sidebar>
    <SidebarContent>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild>
            <a href="/path">Menu Item</a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarContent>
  </Sidebar>
  <SidebarInset>
    Main content
  </SidebarInset>
</SidebarProvider>
```

---

## Theme & Styling

### Design System (Morning Linen)

**Colors:**

```tsx
// Use in classnames
{
  background: '#F9F5EE',        // Page background
  surface: '#FDFAF5',           // Cards
  surfaceAlt: '#F3EDE3',        // Button background
  border: '#DDD0BA',            // Card borders
  borderInner: '#EDE4D4',       // Inner dividers
  espresso: '#2C2018',          // Primary text (dark)
  tanAccent: '#8B6F47',         // Links, highlights
  muted: '#B09878',             // Secondary text
  sage: '#7A9070',              // Liquid fill, accents
  warning: '#C04A35',           // Last 3s, errors
}
```

**Fonts:**
- `font-serif` → Cormorant Garamond (headings, numbers)
- `font-sans` → Outfit (UI, body text)

**Tailwind Config:** `tailwind.config.ts`

---

## Accessibility (a11y)

### Required `aria-label` Props

All interactive elements must have aria-label:

```tsx
<button aria-label={t('a11y.pauseWorkout')}>
  <Pause />
</button>

<button aria-label={t('a11y.nextExercise')}>
  <SkipForward />
</button>

<button aria-label={t('a11y.toggleNavigation')}>
  <PanelLeft />
</button>
```

**Translation Keys:** All in `common.json` → `a11y.*`

### Focus Management

- Use `focus:ring-2 focus:ring-ring` for visible focus states
- Keyboard navigation: Tab, Enter, Escape

### Image Alt Text

All images must have `alt` attribute:

```tsx
<img
  alt={exerciseName}
  src={imageUrl}
/>
```

---

## State Management

### Workout Player State

**Hook:** `useWorkoutPlayer()`

```tsx
const {
  currentStepIndex,
  isPlaying,
  currentFrameNumber,
  elapsedMs,
  totalMs,
  steps,
  currentStep,
  currentExercise,

  play,
  pause,
  nextStep,
  prevStep,
  resetWorkout,
} = useWorkoutPlayer();
```

**Manages:**
- Step progression
- Playback state
- Timer (elapsed / total)
- Frame cycling

### i18n

**Hook:** `useTranslation(namespace)`

```tsx
const { t } = useTranslation('common');     // Global
const { t: tHome } = useTranslation('home'); // Page-specific

return <h1>{t('nav.programs')}</h1>;
```

---

## Testing Components

### Vitest Unit Tests

**File:** `client/src/components/**/*.test.ts`

Example:

```tsx
import { render, screen } from '@testing-library/react';
import { WorkoutControls } from './WorkoutControls';

it('calls onPlay when play button clicked', () => {
  const onPlay = vi.fn();
  render(
    <WorkoutControls
      isPlaying={false}
      canGoPrev={true}
      canGoNext={true}
      onPlay={onPlay}
      onPause={() => {}}
      onPrev={() => {}}
      onNext={() => {}}
    />
  );

  const playButton = screen.getByRole('button', { name: /play/i });
  fireEvent.click(playButton);
  expect(onPlay).toHaveBeenCalled();
});
```

### E2E Tests (Playwright)

**File:** `/e2e/workout.spec.ts`

```tsx
test('start workout and play first exercise', async ({ page }) => {
  await page.goto('/');
  await page.click('text=Try This Workout');

  // Verify player page loaded
  await expect(page).toHaveURL(/\/play\?id=/);

  // Verify exercise rendered
  await expect(page.locator('img[alt*="Push"]')).toBeVisible();
});
```

---

