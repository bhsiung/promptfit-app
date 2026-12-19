/**
 * PromptFit — App Router
 * Pages:
 *   /            → Home     (public landing page)
 *   /library     → Library  (exercise browser)
 *   /exercise/:id → Detail  (exercise detail + SEO)
 *   /train       → Train    (workout playback + embedded coach chat)
 *   /play        → Train    (legacy alias, 301-redirected at worker level)
 *   /compile     → Compiler (JSON compiler / developer tool)
 *   /about, /privacy, /terms → static pages
 */
import { lazy, Suspense, useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc } from '@/lib/trpc';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/NotFound';
import { Route, Switch, useSearch } from 'wouter';
import ErrorBoundary from './components/ErrorBoundary';
import { ThemeProvider } from './contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// SSR routes — static imports (included in SSR bundle)
import Home from './pages/Home';
import Library from './pages/Library';
import Detail from './pages/Detail';
import About from './pages/About';
import Programs from './pages/Programs';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import McpGuide from './pages/McpGuide';

// Client-only components
const TrainChat = lazy(() => import('./components/TrainChat'));
const TrainDebrief = lazy(() => import('./components/TrainDebrief'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));

// Client-only routes — lazy loaded (excluded from SSR bundle)
const Train = lazy(() => import('./pages/Train'));
const Compiler = lazy(() => import('./pages/Compiler'));
const PlayerProto = lazy(() => import('./pages/PlayerProto'));
const HeroProto = lazy(() => import('./pages/HeroProto'));
const HowItWorksProto = lazy(() => import('./pages/HowItWorksProto'));
const WorkoutDetailProto = lazy(() => import('./pages/WorkoutDetailProto'));
const LibraryHeroProto = lazy(() => import('./pages/LibraryHeroProto'));
const SvgProto = lazy(() => import('./pages/SvgProto'));
const PlayPageDistanceProto = lazy(() => import('./pages/PlayPageDistanceProto'));
const RestProto = lazy(() => import('./pages/RestProto'));
const DoodleHeroProto = lazy(() => import('./pages/DoodleHeroProto'));
const PureTypeHeroProto = lazy(() => import('./pages/PureTypeHeroProto'));
const FontComparisonProto = lazy(() => import('./pages/FontComparisonProto'));
const SerifComparisonProto = lazy(() => import('./pages/SerifComparisonProto'));
const SystemSerifProto = lazy(() => import('./pages/SystemSerifProto'));

/** TrainRoute — three-state flow per .claude/janice/train-flow-spec.md:
 *    A. Lobby  — /train              → TrainChat (authed) / Train no-data screen (guest)
 *    B. Player — /train?id=xxx       → Train (workout player)
 *    C. Debrief — /train?id=xxx&done=1 (authed only) → TrainDebrief (full-screen chat + pinned summary)
 *  Guests with ?id= always land in B regardless of any done flag.
 *
 *  Uses wouter's useSearch so the route re-renders when only the query string
 *  changes — wouter's useLocation watches the pathname only, which would miss
 *  the B→C transition (Train.tsx appends `?done=1` without changing path). */
function TrainRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const searchStr = useSearch();
  const search = typeof window !== 'undefined' ? new URLSearchParams(searchStr) : null;
  const hasPlanData = !!search && (
    search.has('id') ||
    search.has('data') ||
    (typeof window !== 'undefined' && new URLSearchParams(window.location.hash.slice(1)).has('data'))
  );
  const isDebrief = !!search && search.get('done') === '1' && search.has('id');

  // C: authed post-workout debrief chat (full screen + pinned summary).
  if (isDebrief && isAuthenticated) {
    return <Suspense fallback={null}><TrainDebrief /></Suspense>;
  }
  // B: workout player — guest or authed with a plan id. done=1 on a guest
  //    falls through here, giving them the legacy CompletionScreen.
  if (hasPlanData) return <Train />;
  if (isLoading) return null;
  // A: authed lobby — full-screen coach chat.
  if (isAuthenticated) return <Suspense fallback={null}><TrainChat /></Suspense>;
  // A for guests: the no-data/NoDataScreen of the workout player.
  return <Train />;
}

// Shared instances — created once at module scope
const queryClient = new QueryClient();

function AppRouter() {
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
      <Route path="/train">{() => <Suspense fallback={null}><TrainRoute /></Suspense>}</Route>
      {/* Legacy /play and /workout — kept as aliases so existing ChatGPT-generated
       *  links and GPT Store action callbacks still work. Worker handles SEO-level
       *  301 redirect for bare /play to /train; these client-side routes catch
       *  anything that reaches the SPA directly (e.g. hash-based plans). */}
      <Route path="/play">{() => <Suspense fallback={null}><TrainRoute /></Suspense>}</Route>
      <Route path="/workout">{() => <Suspense fallback={null}><TrainRoute /></Suspense>}</Route>
      <Route path="/compile">{() => <Suspense fallback={null}>{hasData ? <Train /> : <Compiler />}</Suspense>}</Route>
      <Route path="/programs" component={Programs} />
      <Route path="/about" component={About} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/mcp-guide" component={McpGuide} />
      <Route path="/login">{() => <Suspense fallback={null}><Login /></Suspense>}</Route>
      <Route path="/signup">{() => <Suspense fallback={null}><Signup /></Suspense>}</Route>
      <Route path="/proto">{() => <Suspense fallback={null}><PlayerProto /></Suspense>}</Route>
      <Route path="/proto/hero">{() => <Suspense fallback={null}><HeroProto /></Suspense>}</Route>
      <Route path="/proto/how-it-works">{() => <Suspense fallback={null}><HowItWorksProto /></Suspense>}</Route>
      <Route path="/proto/demo1">{() => <Suspense fallback={null}><WorkoutDetailProto /></Suspense>}</Route>
      <Route path="/proto/demo2">{() => <Suspense fallback={null}><LibraryHeroProto /></Suspense>}</Route>
      <Route path="/proto/demo3">{() => <Suspense fallback={null}><SvgProto /></Suspense>}</Route>
      <Route path="/proto/demo4">{() => <Suspense fallback={null}><PlayPageDistanceProto /></Suspense>}</Route>
      <Route path="/proto/demo5">{() => <Suspense fallback={null}><RestProto /></Suspense>}</Route>
      <Route path="/proto/demo6">{() => <Suspense fallback={null}><DoodleHeroProto /></Suspense>}</Route>
      <Route path="/proto/demo7">{() => <Suspense fallback={null}><PureTypeHeroProto /></Suspense>}</Route>
      <Route path="/proto/demo8">{() => <Suspense fallback={null}><FontComparisonProto /></Suspense>}</Route>
      <Route path="/proto/demo9">{() => <Suspense fallback={null}><SerifComparisonProto /></Suspense>}</Route>
      <Route path="/proto/demo10">{() => <Suspense fallback={null}><SystemSerifProto /></Suspense>}</Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

/**
 * App — shared root for both SSR and client hydration.
 *
 * Both entries must render the SAME provider tree to prevent React useId
 * mismatches (Error #418). The trpcClient prop is provided by entries —
 * SSR passes a noop client, client passes the real httpBatchLink client.
 */
export default function App({ trpcClient }: { trpcClient: ReturnType<typeof trpc.createClient> }) {
  const [mounted, setMounted] = useState(false);
  const { t: tc } = useTranslation('common');
  useEffect(() => setMounted(true), []);

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <ThemeProvider defaultTheme="light">
            <AuthProvider>
              <TooltipProvider>
                <a href="#main" className="skip-link">{tc('a11y.skipToContent')}</a>
                {mounted && <Toaster />}
                <AppRouter />
              </TooltipProvider>
            </AuthProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </QueryClientProvider>
    </trpc.Provider>
  );
}
