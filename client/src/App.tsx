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
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/NotFound';
import { Route, Switch } from 'wouter';
import ErrorBoundary from './components/ErrorBoundary';
import { ThemeProvider } from './contexts/ThemeContext';
import Home from './pages/Home';
import Compiler from './pages/Compiler';
import Player from './pages/Player';
import Library from './pages/Library';
import Detail from './pages/Detail';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import PlayerProto from './pages/PlayerProto';
import HeroProto from './pages/HeroProto';
import HowItWorksProto from './pages/HowItWorksProto';
import WorkoutDetailProto from './pages/WorkoutDetailProto';
import LibraryHeroProto from './pages/LibraryHeroProto';
import SvgProto from './pages/SvgProto';
import PlayPageDistanceProto from './pages/PlayPageDistanceProto';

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
      <Route path="/play" component={Player} />
      <Route path="/workout" component={Player} />
      <Route path="/compile" component={hasData ? Player : Compiler} />
      <Route path="/about" component={About} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/proto" component={PlayerProto} />
      <Route path="/proto/hero" component={HeroProto} />
      <Route path="/proto/how-it-works" component={HowItWorksProto} />
      <Route path="/proto/demo1" component={WorkoutDetailProto} />
      <Route path="/proto/demo2" component={LibraryHeroProto} />
      <Route path="/proto/demo3" component={SvgProto} />
      <Route path="/proto/demo4" component={PlayPageDistanceProto} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <a href="#main" className="skip-link">Skip to main content</a>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
