/**
 * PromptFit — App Router
 * Pages:
 *   /            → Home     (public landing page)
 *   /library     → Library  (exercise browser)
 *   /exercise/:id → Detail  (exercise detail + SEO)
 *   /play        → Player   (workout playback)
 *   /compile     → Compiler (JSON compiler / developer tool)
 *   /about, /privacy, /terms → static pages
 */
import { lazy, Suspense, useState, useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/NotFound';
import { Route, Switch } from 'wouter';
import ErrorBoundary from './components/ErrorBoundary';
import { ThemeProvider } from './contexts/ThemeContext';

// SSR routes — static imports (included in SSR bundle)
import Home from './pages/Home';
import Library from './pages/Library';
import Detail from './pages/Detail';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';

// Client-only routes — lazy loaded (excluded from SSR bundle)
const Player = lazy(() => import('./pages/Player'));
const Compiler = lazy(() => import('./pages/Compiler'));
const PlayerProto = lazy(() => import('./pages/PlayerProto'));
const HeroProto = lazy(() => import('./pages/HeroProto'));
const HowItWorksProto = lazy(() => import('./pages/HowItWorksProto'));
const WorkoutDetailProto = lazy(() => import('./pages/WorkoutDetailProto'));
const LibraryHeroProto = lazy(() => import('./pages/LibraryHeroProto'));
const SvgProto = lazy(() => import('./pages/SvgProto'));
const PlayPageDistanceProto = lazy(() => import('./pages/PlayPageDistanceProto'));

function Router() {
  // Check if #data= hash, ?data= query, or ?id= query is present to decide which page to show at /compile
  const hasData = typeof window !== 'undefined' && (
    new URLSearchParams(window.location.hash.slice(1)).has('data') ||
    new URLSearchParams(window.location.search).has('data') ||
    new URLSearchParams(window.location.search).has('id')
  );

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/library" component={Library} />
      <Route path="/exercise/:exercise_id" component={Detail} />
      <Route path="/play">{() => <Suspense fallback={null}><Player /></Suspense>}</Route>
      <Route path="/workout">{() => <Suspense fallback={null}><Player /></Suspense>}</Route>
      <Route path="/compile">{() => <Suspense fallback={null}>{hasData ? <Player /> : <Compiler />}</Suspense>}</Route>
      <Route path="/about" component={About} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/proto">{() => <Suspense fallback={null}><PlayerProto /></Suspense>}</Route>
      <Route path="/proto/hero">{() => <Suspense fallback={null}><HeroProto /></Suspense>}</Route>
      <Route path="/proto/how-it-works">{() => <Suspense fallback={null}><HowItWorksProto /></Suspense>}</Route>
      <Route path="/proto/demo1">{() => <Suspense fallback={null}><WorkoutDetailProto /></Suspense>}</Route>
      <Route path="/proto/demo2">{() => <Suspense fallback={null}><LibraryHeroProto /></Suspense>}</Route>
      <Route path="/proto/demo3">{() => <Suspense fallback={null}><SvgProto /></Suspense>}</Route>
      <Route path="/proto/demo4">{() => <Suspense fallback={null}><PlayPageDistanceProto /></Suspense>}</Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <a href="#main" className="skip-link">Skip to main content</a>
          {mounted && <Toaster />}
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
